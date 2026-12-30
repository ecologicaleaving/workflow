---
name: ciclo-prova
description: >
  Ciclo di prova (MaestroWeb): a ogni giro prende UNA card col lavoro tutto in
  beta e la CI verde, prova dal vivo su beta i punti di «Cosa provare» con
  Playwright e verifica sul codice i punti `[Codice]` con un verificatore Opus
  distinto. Poi la porta in Revisione (nessun difetto: i punti che non può
  provare restano per chi rivede), la rimanda in «Pronte» con la issue di fix
  (almeno un difetto) o la lascia dov'è con un commento (esito incompleto). Mai
  `main`, mai scritture su Supabase. In automatico gira in una sessione dedicata
  con `/loop`. Trigger: «/loop ciclo-prova», «giro di prova».
version: 2.0.0
---

# Skill: ciclo-prova

> Regole: `FLUSSO.md`, «Prova e Revisione». Dettagli del codice in MaestroWeb:
> `docs/ciclo-prova.md`, `docs/ciclo-prova-codice.md`, `docs/ciclo-prova-guardia.md`.

## Chi decide

**Le regole stanno nel codice, non qui.** Tu scrivi gli spec e racconti cosa hai
visto; tre script ricalcolano il verdetto da zero e rifiutano ciò che non torna. Se
la skill e il codice non sono d'accordo, vince il codice.

- Nessun punto KO → **Revisione**. I punti che il ciclo non può provare
  (`[Azione]`, `[Campo]`, dati assenti, ruolo senza conto) restano «da provare a
  mano» e non la bloccano (decisione di Davide, #2830).
- Almeno un KO → issue di fix e la card torna in **Pronte**.
- Un `[Codice]` non si prova nel browser: si verifica sul codice (punto 3b).

⚠️ **Beta legge il DB di produzione** e parla con inverter veri. La prova è
carico reale: una card alla volta, sessioni brevi, mai un'azione che scriva.

## Il giro

Un giro = **una** card. In `/loop` il ritmo è **ogni 60 minuti**; un giro che
dura di più tiene il lock e il successivo esce `noop`.

### 0. Può partire?

```bash
cd ~/Documents/00-Progetti/MaestroWeb
git fetch -q origin beta
git pull --ff-only origin beta      # prima di OGNI giro
npm run -s ciclo:prova -- --json --lock
```

Se il pull ha cambiato `package-lock.json`, prima di `ciclo:prova` lancia `npm run setup`.
Se il pull fallisce (ramo diverso da `beta`, storia divergente, file modificati) il giro
non parte: riporta il motivo, senza forzare nulla.

| esito | cosa fai |
|---|---|
| `Missing script` | lo script non è ancora in `beta`: fine, `noop`. Non improvvisare la selezione a mano |
| `{"ciclo":"spento"}` | fine, `noop`. Interruttore: `~/.claude/ciclo-autonomo.json` → `"prova": true`. **Lo accende solo Davide** |
| exit 2 «giro già in corso» | fine, `noop`. Il lock è di un altro giro: non toccarlo |
| `"prossima": null` | `--unlock`, fine, `noop`. Il JSON elenca le `scartate` col motivo: se ce ne sono, dillo in una riga |
| `"prossima": {...}` | vai al punto 1 con quella, **solo quella** |

Per provare **una card precisa** (di solito quella appena integrata) aggiungi `--card
S<n>`: prende solo quella, oppure esce 1 col motivo e senza tenere il lock. La radice
deve essere alla punta di `origin/beta`: indietro, la guardia di rete blocca di più e
punti già buoni diventano «da provare a mano».

Lo script è di **sola lettura**. `--lock` annota nel lock quale card stai
provando, così un secondo giro la riconosce (`giro-in-corso`).

La `prossima` porta: `cardNo`, `titolo`, `pr`, `issue`, `cosaProvare` e **`punti`**
(`n`, `testo`, `tag`, `automatizzabile`, e per i `[Codice]` `fonte: "codice"` con
`codice: {issue, ac, testoHash}`) più **`codice`**: l'elenco delle PR da verificare
sul codice (`[{pr, issue}]`). **I punti sono quelli, non li riscrivi e non ne
aggiungi**: un punto in più nell'esito rende l'esito `incompleto`. I punti
`fonte: "codice"` **non hanno uno spec**: non scrivere test per loro.

Da qui in poi, **qualunque uscita** passa dal punto 6 (lock rilasciato, riga
nel log).

```bash
npm run -s ciclo:prova -- --registra '{"card":N,"esito":"avviata"}'
```

### 1. Leggi la card prima di scrivere uno spec

Leggi la PR (`gh pr view <pr>`), la issue e il diff: capisci **dove** sta la
cosa da provare (route, schermata, ruolo che la vede). Se un punto richiede un
ruolo senza conto sul PC (`contoDisponibile: false` nel JSON della coda) **non
lo provi**: sarà `non-verificabile`. I ruoli (#2850, tabella `RUOLI_PROVA` in
`src/lib/ciclo-prova-ruoli.ts`): `azienda` (`E2E_SUPABASE_EMAIL`/`_PASSWORD`),
`superadmin` (`E2E_SUPABASE_ADMIN_*`), `proprietario` (`E2E_SUPABASE_PROP_*`);
`installatore`, `tecnico`, `azienda-base` non hanno conto (sempre non
verificabili). Per un ruolo diverso da `azienda` lo spec usa
`test.use({ ruolo: '<nome>' })` **solo a livello di file** (Playwright lo
rifiuta in un describe), mai `process.env` né `storageState`. Il punto porta
`ruolo`/`ruoloFonte` nel JSON (marcatura `[ruolo: <nome>]` oppure inferenza).
Limite: la guardia di rete lascia passare solo le **letture** (comprese le RPC e le
Edge Function che il codice ha provato di sola lettura); una richiesta bloccata rende
il punto non verificabile. Per il superadmin non c'è screenshot, solo l'esito
testuale. Non cercare credenziali, non leggere `.env.local`, non copiare un valore.

### 2. Scrivi gli spec — fuori dal repo

La cartella degli spec e degli artefatti sta **fuori dal repo** (il codice la
rifiuta se è dentro): usa lo scratchpad della sessione o `os.tmpdir()`, es.
`<tmp>/ciclo-prova/S<n>/`. Un file `.spec.ts` (o più) con **un test per punto**,
e il **titolo del test inizia con `P<n>`** (`test('P1 — il bottone X è visibile', …)`)
così il punto si ricava dal report.

Regole degli spec, tutte verificate dal codice:

- `test` e `expect` si importano **dalla fixture della prova**
  (`e2e/prova-dal-vivo/fixture`, percorso assoluto del checkout), **mai** da
  `@playwright/test`: la fixture interrompe ogni richiesta di scrittura verso
  Supabase;
- niente `unroute`, `newContext`, `APIRequest`, `request.post|put|patch|delete`:
  aggirano la guardia e lo spec viene rifiutato;
- **nessuna credenziale nello spec, nel nome di un file, in un commento**: il
  login lo fa la fixture, in memoria, coi conti dell'ambiente. Non digiti mai una
  password;
- niente trace, niente video (spenti dalla config); screenshot solo sui
  fallimenti, e restano fuori dal repo;
- un punto **osservabile** si prova asserendo ciò che l'utente vede
  (`expect(locator).toBeVisible()`, testo, stato), non l'implementazione;
- un punto che per essere provato **scriverebbe** (salvare, inviare un comando,
  cambiare una modalità) non si prova: la guardia blocca la richiesta e il
  punto diventa `non-verificabile` — **non** `ko`. Un difetto che non esiste
  non si «ripara».

### 3. Esegui

```bash
npm run -s ciclo:prova -- --esegui <cartella> --card S<n>
```

Lo script rilegge la guardia sugli spec, lancia Playwright (un worker, nessun
retry) contro beta, oscura ogni valore segreto nell'output e scrive
**`<cartella>/esito-bozza.json`**: una bozza ricavata dal report con il formato

```json
{ "card": 123, "base": "https://…", "punti": [
  { "n": 1, "stato": "ok|ko|non-verificabile", "osservato": "testo", "test": "titolo del test" }
] }
```

**La bozza la puoi solo declassare** (un `ok` → `non-verificabile`/`ko`,
con la ragione in `osservato`), mai promuovere: i tre scrittori ricalcolano il
verdetto e un `ok` senza `test` o su un punto `[Campo]`/`[Azione]` viene
respinto o declassato dal codice.

Prima di classificare un `ko`, **distingui un difetto da una prova malfatta**:
selettore sbagliato, pagina non caricata, utente rimbalzato (`redirect`),
dati assenti nel sito di prova. Una prova che non dà risultato **non è** un
difetto dell'app: se il fallimento viene da te, correggi lo spec e riesegui
(al massimo **2 riesecuzioni**); se non riesci a osservare il punto, resta
`non-verificabile`.

Se un riesame manuale ti convince che un `ko` è un falso positivo, **non** lo
trasformi in `ok` a mano: correggi lo spec e riesegui.

### 3b. Verifica i punti `[Codice]`

Per **ogni PR** nell'elenco `codice` della coda (se è vuoto, salta il passo).
Le regole stanno nel codice (`docs/ciclo-prova-codice.md` di MaestroWeb): tu
orchestri.

```bash
npm run -s prova:codice -- --prompt --pr <n> --cartella <cartella>
# → <cartella>/prompt-verificatore-<n>.md
```

Se il verdetto dato sulla PR (`verdetto:salva`) vale ancora per tutti gli AC, lo
script lo riusa: non scrive nessun prompt, e `--verifica` si lancia senza
`--verdetto`. Altrimenti:

1. **Un agente Opus distinto** da chi ha scritto il codice e da te esegue il
   prompt così com'è: giudica ogni AC `[Codice]` sul **diff reale** della PR
   integrata e salva il suo JSON in `<cartella>/verdetto.json`. Il testo della PR è
   già nel prompt, come dichiarazioni da riscontrare. Il verificatore non
   scrive su GitHub, non fa commit né push, non installa dipendenze (solo
   `worktree:link`, e il worktree si toglie con `worktree:remove`).
2. I **controlli li esegue il ciclo**, non l'agente, sul commit di merge in
   beta (tsc, lint, vitest sui file toccati, `deno test` se il diff tocca
   `supabase/functions/`):

```bash
npm run -s prova:codice -- --verifica --pr <n> --verdetto <cartella>/verdetto.json --cartella <cartella>
# → <cartella>/prova-codice-<n>.json
```

Dura **5-15 minuti** e tsc può superare i due minuti: lancialo **senza**
`timeout` davanti (un `timeout 115` lo uccide con uscita 143 e la prova non si
scrive) e, se la tua shell ha un limite, in background. Un solo lavoro pesante
alla volta oltre al browser.

Poi, **dopo** il passo 3 (e a prescindere da quanti punti ha il browser):

```bash
npm run -s ciclo:prova -- --componi <cartella> --card S<n>
# → <cartella>/esito.json (punti del browser + prove del codice)
```

Un `[Codice]` è `ok` solo con verdetto `pass` su QUELL'AC, CI di beta verde sul
commit di merge e controlli verdi; un `fail` o un controllo rosso lo rende `ko`
(la card rientra come per un ko del browser); tutto il resto è «da provare a
mano» o `incompleto`. **Se il verificatore non risponde o il verdetto è illeggibile
non inventare un `pass`**: la prova resta incompleta (punto 4).

### 4. Scegli lo scrittore (uno solo, sempre prima `--dry-run`)

Il verdetto lo calcola il codice; ti serve solo per sapere quale comando
lanciare. Sempre `--dry-run` per primo. Con la prova del codice incompleta il
verdetto è **incompleto** anche se il browser ha trovato un ko: la card non si
sposta (decisione di Davide del 16/10/2026).

| verdetto | comando | cosa fa |
|---|---|---|
| **ok** (nessun `ko`, ogni punto atteso ha la sua voce; i `non-verificabile` non bloccano) | `npm run -s card:in-revisione -- --card S<n> --esito <cartella>/esito.json [--dry-run]` | la card va in **Revisione**, commento «Claudio · ciclo» a tre gruppi: verificato dal browser, verificato sul codice (verdetto, commit di merge, controlli), da provare a mano (solo `[Campo]`, `[Azione]` e punti non verificabili, col motivo) |
| **ko** (almeno un punto `ko`) | vedi punto 5 | issue di fix + rientro |
| **incompleto** (punti senza voce nell'esito, o voci in più: esito da rifare) | `npm run -s card:prova-incompleta -- --card S<n> --esito <cartella>/esito.json [--dry-run]` | la card **resta dov'è**; un commento con il marcatore «Prova dal vivo del ciclo» elenca i punti non provati |

Se scegli il comando sbagliato il codice rifiuta (con `ok` rimanda a
`card:in-revisione`, con `ko` a `card:rientro-prova`): **non forzare**, non
esiste `--force`.

Dopo `card:in-revisione`: `npm run -s deps:schede` (fa comparire l'avviso «questa dipende da un'altra non ancora in produzione»).

**Poi, ogni volta, traduci (dalla 1.4.0, decisione di Davide del 03/11/2026).**
Il commento di `card:in-revisione` è per noi: sigle AC, nomi di file, motivi
della guardia di rete. Chi rivede, Ascanio o Davide, non riesce a leggerlo (i
«Cosa provare» di S297 erano illeggibili). Subito dopo, sulla stessa card,
scrivi un secondo commento con
`npm run -s triage:commenta -- --task <uuid> --come ciclo` e il testo da stdin.
Il commento:

- apre con la riga «Cosa provare, in parole semplici»;
- dice **chi** prova (Ascanio, Davide, chi rivede), con **quale conto** e
  **dove** (menu, pagina), e le avvertenze («su beta si scrive sui dati veri:
  usa un impianto di prova»);
- elenca, numerati, i soli punti rimasti da provare a mano: cosa fare e cosa
  si deve vedere, con le parole dell'app (nomi dei tasti e delle sezioni);
- non contiene sigle AC né P1, P2, nomi di file, tabelle, Edge Function,
  «guardia di rete» o «slug»;
- riassume in una riga ciò che il ciclo ha già verificato («Già verificato dal
  ciclo sul codice: N controlli ok», con due parole su cosa);
- se un punto «a mano» è in realtà un lavoro nostro già fatto (un test, uno
  script lanciato), lo dice invece di chiederlo; se un punto è superato da una
  decisione successiva, lo riscrive com'è oggi;
- se non resta nulla da provare, lo scrive: «Niente da provare a mano, si può
  approvare».

Non inventare: quello che non sai (il testo esatto di un avviso, un dato) non
lo descrivi. Lo stesso vale per una card che porti in Revisione a mano.

### 5. Esito KO: issue di fix, poi rientro

La regola 3 vale anche qui: **nessun fix senza issue**. Per ogni difetto
trovato:

1. **Riproducilo davvero** (secondo giro dello stesso spec, o a mano) e scrivi
   cosa hai visto, con la route e il ruolo.
2. Crea la issue di fix su `ecologicaleaving/maestroweb` col template
   `create-issue`/`ascanio`: **prima riga `Scheda S<n>`**, titolo del
   difetto, **Acceptance Criteria verificabili** (input → comportamento
   atteso), il riferimento alla PR che l'ha introdotto, e lo spec che lo
   riproduce. Un difetto = una issue; se i difetti sono più d'uno sulla stessa
   card, una issue sola con un AC per difetto.
3. AC chiari e nessuna scelta aperta: label `ready`. Se invece serve una decisione
   di Davide: `needs-decision`, senza `ready`.

```bash
npm run -s card:rientro-prova -- --card S<n> --issue-fix <N> --esito <cartella>/esito.json --dry-run
npm run -s card:rientro-prova -- --card S<n> --issue-fix <N> --esito <cartella>/esito.json
```

Dove va la card lo decide il **codice**: torna in **Pronte**; con `needs-decision`
sulla fix o su una issue collegata va nei **To Do** di Davide, che va avvisato in
chat (punto 7). Il comando collega la fix alla card, la aggancia come sotto-issue e
scrive un commento firmato «Claudio · ciclo».

### 6. Fine del giro (sempre, anche dopo uno stop)

```bash
npm run -s ciclo:prova -- --registra '{"card":N,"esito":"revisione|rientro|incompleta|errore"}'
npm run -s ciclo:prova -- --unlock
```

`--registra` accetta **solo** `{card, esito}`: niente testo libero. Il
dettaglio sta nei commenti della card, non nel log.

### 7. Cosa dici in chat

Solo se è successo qualcosa: la card, l'esito, e le cose che aspettano
qualcuno (una card finita nei To Do di Davide, una issue `needs-decision`, un
punto che nessuno sa ancora come provare). `noop: false` in quel caso.

**Un giro che non produce un esito della card (`errore`) non si ritenta da
solo**: lascia il commento che spiega perché e passa al giro dopo. Il
ripetersi della stessa card in errore lo vede `npm run -s ciclo:log`.

## Perché non rifà la stessa card (AC7)

Una card già provata e non ancora in Revisione **non rientra in coda** finché non
c'è una **novità**: un commento nuovo di una persona (o un nuovo «Cosa provare»),
oppure una PR mergiata in beta che chiude una sua issue. I commenti di prova del
ciclo non contano. Se le PR di beta non si leggono (errore o 300 PR), la card
già provata resta fuori. Quindi non c'è modo che il ciclo ripeta all'infinito
una prova inconcludente: aspetta una persona o un nuovo commit.

## Divieti (non derogabili)

- **Mai** `main`: né merge, né push, né PR con `--base main`.
- **Mai** spostare una card in Fatte; mai scrivere «Revisione» con altro che
  `card:in-revisione`.
- **Mai** un punto `[Campo]` o `[Azione]` come `ok`: richiedono un impianto vero
  o una persona (e il codice lo declassa comunque).
- **Mai** un `[Codice]` come `ok` senza il verdetto di un verificatore distinto e la
  prova del codice completa: niente `pass` inventati, niente verdetti scritti a
  mano o dal developer.
- **Mai** impostare `CICLO_PROVA_MODO` (nemmeno `CICLO_PROVA_MODO=… npm run`, né in
  uno spec, né in `.env.local`): la modalità supervisionata della guardia di rete
  (MaestroWeb #2866) la accende solo una persona, nell'ambiente della sessione.
  Il ciclo gira sempre in modalità autonoma.
- **Mai** una scrittura verso Supabase dalla prova, né una richiesta diretta
  che aggiri la fixture. Beta è il DB di produzione.
- **Mai** una credenziale negli argomenti, negli spec, nei commenti, nei log o
  in uno screenshot dentro il repo. Non leggere `.env.local`, non stampare le
  variabili d'ambiente, non chiedere i valori.
- **Mai** modificare codice del repo, aprire PR, migration, workflow GitHub, VPS.
  Le uniche scritture consentite sono: gli spec nella cartella di prova (fuori
  dal repo), i tre script `card:*`, `ciclo:prova --registra|--lock|--unlock|--componi`,
  `prova:codice --prompt|--verifica` (scrivono solo nella cartella di prova), la
  issue di fix.
- **Mai** più di una card per giro, mai due giri insieme (il lock).
- Se qualcosa non torna (`gh` non autenticato, DB irraggiungibile, beta non
  risponde, la card cambia sezione mentre provi, un'asserzione che non sai
  spiegare): **fermati**, `--registra` con `errore`, rilascia il lock, scrivi il
  motivo nel commento della card e in chat. Non riprovare in loop.

## Limiti

- Un solo PC con l'interruttore acceso: il lock è un file locale.
- Installatore, tecnico e azienda base non hanno un conto di prova (#2850): i
  punti che li richiedono restano `non-verificabili`, da provare a mano in
  Revisione. Un conto proprietario che non ha accettato l'accordo utente resta
  fermo sull'`AgreementGate` (accettare è una scrittura bloccata):
  non-verificabile.
- L'interruttore lo accende solo **Davide**.
