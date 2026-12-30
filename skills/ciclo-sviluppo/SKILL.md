---
name: ciclo-sviluppo
description: >
  Ciclo autonomo, pezzo 2 (MaestroWeb #2281/#2304): a ogni giro prende LA PRIMA
  issue `ready` della coda e la porta fino a `beta` col flusso normale —
  precheck, dev-loop (Opus pianifica e verifica, un secondo Opus scrive), PR verso beta,
  CI verde con E2E, merge. Una issue alla volta, mai `main`, mai applicare migration,
  mai integrare una PR «prepara» (migration, Edge Function non hardware: si ferma
  prima del merge e passa la card a «Da concludere»), mai Revisione. Si usa in una sessione Claude Code dedicata con `/loop`, distinta
  da quella del triage. Trigger: «/loop ciclo-sviluppo», «giro di sviluppo».
version: 1.12.0
---

# Skill: ciclo-sviluppo

> Riferimenti: `FLUSSO.md` punti 2-4, skill `dev-loop` (il *come* della singola
> issue), skill `commit`, MaestroWeb #2281 (disegno e decisioni di Davide del
> 21/09/2026), #2304 (lo strumento `ciclo:sviluppo`), skill `ciclo-triage`
> (pezzo 1, la sessione gemella), #2754 (prende solo da «Pronte auto»; le
> «Pronte supervisionate» sono della skill `loop-supervisionato`).

## Perché esiste

Il triage (pezzo 1) trasforma le idee in issue `ready`. Senza questo pezzo le
issue restano in coda finché una sessione con Davide presente non le prende una
per una. Qui la coda si svuota da sola **fino a `beta`**, e si ferma lì: la
prova dal vivo, la Revisione di Ascanio e la produzione restano umane.

**Davide ha deciso (21-22/09/2026):** a step; solo su questa macchina; una
sessione per il triage e una per lo sviluppo; la coda sono **tutte** le issue
`ready` aperte, con o senza scheda; si accende **dopo** una settimana di solo
triage (AC9 di #2281).

## Il giro

Un giro = **una** issue. In `/loop` il ritmo è **ogni 60 minuti**; un giro che
dura di più tiene il lock, e il giro successivo esce `noop`.

### 0. Può partire?

```bash
cd ~/Documents/00-Progetti/MaestroWeb
git fetch -q origin beta
git -C ../workflow fetch -q origin master
npm run -s ciclo:sviluppo -- --json --lock
```

| esito | cosa fai |
|---|---|
| lo script non esiste (`Missing script`) | #2304 non è ancora in `beta`: fine, `noop`. Non improvvisare la selezione a mano |
| `{"errore":"allineamento: radice indietro ..."}`, exit 1 | `npm run -s ciclo:allinea-radice -- --json` (MaestroWeb #4024): porta la radice su `origin/beta` con un solo `git merge --ff-only`, e SOLO se è soltanto indietro, pulita, sul ramo `beta`, col `package-lock.json` invariato, `workflow` e skill allineati e nessun giro vivo (le condizioni le controlla il comando, non tu). Exit 0 → ripeti il punto 0 **una sola volta**. Exit 1 → fine, `noop`, nessun `--unlock`; riporta a Davide il motivo così com'è. Il comando va lanciato PRIMA di `--lock`, mai a giro avviato |
| ogni altro `{"errore":"allineamento: ..."}`, exit 1 | fine, `noop`, **nessun `--unlock`** (il lock non è stato preso). Riporta a Davide l'errore così com'è. **Non sincronizzare mai da solo**: né `git pull`, né `sync.ps1`, né `ciclo:allinea-radice` fuori dalla riga sopra (decisione di Davide, 14/10/2026, #2848; eccezione del 08/12/2026, #4024) |
| `{"ciclo":"spento"}` | fine, `noop`. Interruttore: `~/.claude/ciclo-autonomo.json` → `"sviluppo": true` |
| exit 2 «giro già in corso» | fine, `noop`. Il lock è di un altro giro: non toccarlo |
| `"prossima": null` | `--unlock`, fine, `noop` |
| `"prossima": {numero, ...}` | vai al punto 1 con quella, **solo quella** |

Prima di tutto il resto, `ciclo:sviluppo` controlla, in sola lettura, che questo PC sia allineato (#2848): HEAD della radice contro `origin/beta`, il repo `workflow` contro `origin/master`, e la `version` delle skill installate `ciclo-sviluppo` e `dev-loop` contro quella nel repo `workflow`. Fail-closed: se qualcosa non è allineato o non si legge, il giro non parte. L'esito dello stesso controllo è nella sezione «== sviluppo, allineamento ==» di `npm run -s ciclo:log`.

Non c'è più un tetto giornaliero (decisione di Davide del 23/09/2026, #2325): il
ciclo non esce mai con `{"ciclo":"tetto"}`. `npm run -s ciclo:log` mostra
quanti giri di sviluppo sono partiti oggi e con quale esito — è il modo per
accorgersi di un ciclo che gira a vuoto, non più un freno automatico.

Da qui in poi, **qualunque uscita** passa dal punto 5 (lock rilasciato, riga
nel log).

### 1. Precheck, presa della card, perimetro

```bash
npm run -s ciclo:sviluppo -- --registra '{"issue":N,"esito":"avviata"}'
npm run issue:precheck N
```

**Se la issue ha una card collegata, la card è in «Pronte auto»
(`pronte_auto`) — e prenderla significa spostarla (#2335, #2754):**

```bash
npm run -s ciclo:card-presa -- --task <uuid della card>
```

Sposta da **Pronte auto a In Lavorazione** e lascia un commento firmato dal
ciclo. Il filtro è nel comando (`stage=eq.pronte_auto`): se la card non era in
Pronte auto non sposta niente, e zero righe toccate vuol dire che qualcun altro
l'ha già presa — in quel caso **lascia stare quella issue** e chiudi il giro,
non forzare.

**Il ciclo autonomo prende SOLO da «Pronte auto» (#2754, Davide 10/10/2026).**
«Pronte» è divisa in due: `pronte_auto` (questo ciclo) e `pronte_sup` (il loop
supervisionato, con Davide presente: migration, Edge Function, cron, vendor).
La coda (`ciclo-sviluppo-coda.ts`) lo fa rispettare da sé, fail-closed:

- una issue con una card **aperta** in `pronte_sup` **non entra mai** in coda,
  nemmeno se ha anche una card in `pronte_auto` (vince la supervisione);
- una card ancora nella vecchia `pronte` («Pronte (da riclassificare)») tiene
  fuori la sua issue finché una persona non la sposta in una delle due;
- `coda_pos` conta solo in `pronte_auto` (le due code sono distinte);
- le issue `ready` **senza nessuna card** restano prendibili come prima
  (decidono la label `ready` e il perimetro).

Il motivo di ogni scarto lo stampa `ciclo:sviluppo` («scheda S<n> in «Pronte
supervisionate»: la lavora il loop supervisionato»). **Non** spostare tu una
card da `pronte_sup` a `pronte_auto` per farla entrare: la sezione la sceglie
il triage, o una persona.

**Card a binari (#2860, #2863).** Se la card è divisa in parti (sotto-issue con
label `ciclo:auto` / `ciclo:super`), la coda lavora **per parte**: `prossima` è
una parte `ciclo:auto` libera (dipendenze in `beta`, dentro il perimetro) di una
card in `pronte_auto`, e porta `prossima.card.taskId`. Si usa **quello** per
`ciclo:card-presa -- --task <prossima.card.taskId>` (invariato). Zero righe
toccate = un altro PC ha già preso la card: lascia la parte e chiudi il giro. Le
parti `ciclo:super`, quelle che aspettano una parte super, quelle fuori
perimetro e le card con binari illeggibili non entrano mai in coda: il motivo lo
stampa `ciclo:sviluppo` (sezioni «parti in attesa di una parte supervisionata»,
«parti ciclo:auto scartate dal perimetro», «altre parti non prendibili»). Le card
senza label `ciclo:*` funzionano come prima.

Con un checkout **precedente** a #2754 il filtro di `ciclo:card-presa` è ancora
`stage=eq.pronte`: il comando decide da sé, non correggerlo a mano.

Dopo il merge la card passa in **In Test** (`card:in-test`, #2772): mergiata in `beta`, manca la
prova dal vivo. In Revisione la porta una persona che l'ha provata (#1723).

- precheck con exit 1 → non lanciare il loop. Commento sulla issue con il
  segnale del precheck, label `ready` **tolta**, esito `ferma`.
- La issue è già stata filtrata dal perimetro (#2304 AC4), ma se leggendola
  ti accorgi che tocca secret, cron da accendere, automation engine, vendor,
  deploy, VPS, Edge Function «hardware» o non dichiarate nel manifesto: **ferma**, label `needs-decision`, `ready`
  tolta, esito `fuori-perimetro`. Le **migration additive**, le Edge Function
  «non hardware» e gli schedule scritti in `supabase/ops/` (classe «prepara», #2821)
  si lavorano: il ciclo le scrive ma non le applica e non mergia (punto 3).
  La lista è uno sbarramento minimo, non ti esonera dal leggere.

### 2. Il dev-loop

Segui la skill `dev-loop` **così com'è**: Workflow con planner Opus,
developer Opus (dal 24/09/2026; prima Sonnet) in worktree isolato allineato a `origin/beta`, verificatore
Opus, al massimo 4 tentativi.

- **Il Workflow si lancia solo in un turno aperto dal prompt del loop**
  («esegui la skill ciclo-sviluppo»), mai in risposta a un altro messaggio.
  Il Workflow inoltra a ogni subagente il messaggio utente che l'ha fatto
  partire, con la regola «in conflitto vince la richiesta»: il 22/09/2026
  (#2277) il messaggio era una domanda di Davide sul triage, e i quattro
  developer Sonnet hanno **risposto alla domanda invece di implementare** —
  nessun branch, giro perso. Planner e verificatore Opus l'avevano ignorata.
  Se il giro nasce da una conversazione, fermati e chiedi a Davide di
  lanciarlo col prompt del loop.
- Planner `blocked: true` (root cause diversa da quella degli AC) → esito
  `ferma`, commento sulla issue col motivo, `ready` tolta. Non si riscrivono
  gli AC da soli: tornano al triage o a Davide.
- Se il **piano** prevede file nel perimetro escluso → ferma prima del
  developer, come al punto 1.
- 4 tentativi senza verde → PR lasciata **aperta** in draft, commento con gli
  AC rossi, esito `ferma`.

### 3. Il merge in `beta` — solo se tutto questo è vero

1. tutti gli AC `[Codice]`/`[UI]` **pass** dal verificatore (i `[Campo]` e
   `[Azione]` restano aperti, non bloccano);
2. `npm run -s ciclo:sviluppo -- --verifica-pr <PR> --json` → exit 0 (il diff
   vero è tutto di classe «libero»). **Exit 3** = classe «prepara»: vedi il ramo
   «prepara» qui sotto, non si mergia. **Exit 1** = escluso o migration rifiutata
   dal controllo statico: esito `ferma`/`fuori-perimetro`;
3. la PR punta a `beta` e il body ha `Closes #N` (skill `commit`);
4. **l'allineamento si verifica PRIMA di aspettare la CI, non dopo.** Un
   dev-loop dura decine di minuti e `beta` intanto si muove: se aspetti la CI
   e solo alla fine scopri che il branch è indietro, quella CI è da buttare —
   sedici minuti di E2E per niente (successo tre volte il 23/09/2026).
   Quindi, appena la PR è aperta:

   ```bash
   git fetch -q origin
   git rev-list --count $(git merge-base origin/beta origin/<branch>)..origin/beta   # 0 = allineato
   gh pr update-branch <PR>    # solo se il numero sopra non è 0
   ```

   Riallineare **fa ripartire la CI**: è il motivo per cui si fa prima. Non
   costa nulla in più — quel commit di allineamento servirebbe comunque;
5. `gh pr checks <PR> --watch` **tutto verde, E2E compresi**. Un rosso che
   sembra flaky **non** si ritenta a mano e non si mergia sopra: esito
   `ferma` col nome del job.
6. **Prima del merge, l'allineamento si ricontrolla**: fra la CI verde e il
   merge può essere entrato altro. Se è indietro, si torna al punto 4 — è il
   prezzo di lavorare in parallelo, e la catena del punto 5b lo rende raro
   perché i giri del ciclo sono in fila, non simultanei.

Allora: `gh pr merge <PR> --merge` (mai `--squash`, mai `--admin`), esito
`mergiata`.

#### Il ramo «prepara» (`--verifica-pr` esce 3, #2821)

La PR contiene migration additive, Edge Function «non hardware» o schedule
scritti: il lavoro è fatto ma **non lo integri tu**. Il merge in `beta` lo facciamo
noi dal PC di Davide, dopo aver letto il diff: la migration si applica PRIMA del
merge (beta legge il database di produzione) e le Edge Function, al merge,
vengono deployate subito come `-beta`.

Fai comunque i passi 3-5 (`Closes #N`, allineamento, CI verde con E2E), poi **non**
mergiare e non applicare nulla:

- con la card collegata: `npm run -s ciclo:card-da-concludere -- --task <uuid> --pr <PR> --dry-run`,
  poi lo stesso senza `--dry-run`. Porta la card in **Da concludere**, assegnata a
  Davide, con il commento «Cosa fare» (migration da applicare prima, funzioni che
  verranno deployate, schedule che restano spenti, NOMI dei secret nuovi). Se
  rifiuta, **non forzare**: il motivo va nel resoconto;
- senza card: la PR resta aperta e va nel resoconto a Davide;
- esito: `--registra '{"issue":N,"esito":"da-concludere","pr":P}'`.

### 4. Dopo il merge

- **Firma del ciclo (#2332).** Tutto ciò che il ciclo scrive su una card si
  firma **`Claudio · ciclo`**, non `Claudio`: chi legge la board deve
  distinguere cosa ha fatto una macchina senza supervisione da cosa ha seguito
  una persona. La stringa **non si ridigita mai**: si importa da
  `CLAUDIO_FIRMA_CICLO` (`src/lib/qa-tasks.ts`), che è l'unica fonte delle
  firme — il carattere in mezzo è un trattino tipografico e una codifica
  sbagliata lo corromperebbe in silenzio.

  ⛔ **Quella firma non si cambia da soli.** `isClaudio`
  (`src/lib/qa-idee-triage.ts`) riconosce l'autore dei commenti di Claudio
  interrogando quell'elenco, e su quel riconoscimento poggia la regola del
  triage «se l'ultimo commento è di Claudio, la card non torna nel giro»
  (#2293). Una firma nuova non prevista dall'elenco farebbe ricomparire quelle
  card fra le «da triagiare» a ogni giro, per sempre. Chi cambia la firma
  cambia prima l'elenco, e il test di regressione che lo protegge.

- **Etichetta la issue su GitHub**, così il filtro esiste anche lì:

  ```bash
  npm run -s ciclo:etichetta -- --issue N
  ```

- **Parte di una card a binari** (la issue ha la label `ciclo:auto`/`ciclo:super`, #2863):
  **solo a merge fatto e CI del push su `beta` verde** (`gh run watch` sul run di
  `deploy-test.yml`), `npm run -s ciclo:card-prossima-sezione -- --task <uuid> --dry-run`,
  poi lo stesso senza `--dry-run`, **al posto di** `card:in-test` (lo scrittore copre
  anche il passaggio a In Test). Se rifiuta (CI non ancora verde, nessuna sezione
  possibile) **non forzare**: la card resta in Lavorazione e il motivo va nel
  resoconto. Prima della CI verde la parte risulta ancora «in corso» e la risposta
  sarebbe «nessuna».
- Card collegata senza binari (`qa_task_issues`): `npm run -s card:in-test -- --pr <PR> --dry-run`, poi senza
  `--dry-run`. Porta la card da **In Lavorazione** a **In Test** solo se la PR è mergiata in
  `beta` e la CI del merge è verde, e ci scrive il commento «Cosa provare». Se rifiuta (CI non
  ancora verde, card in un'altra sezione) **non forzare**: la card resta dov'è e il motivo va nel
  resoconto. **Mai** in Revisione: la prova dal vivo è del pezzo 3, che è umano (#2772).
- Nessuna card: niente da spostare.
- `npm run -s deps:schede` se hai commentato una card.

### 5. Fine del giro (sempre, anche dopo uno stop)

```bash
npm run -s ciclo:sviluppo -- --registra '{"issue":N,"esito":"...","pr":P,"motivo":"..."}'
npm run -s ciclo:sviluppo -- --unlock
```

In chat, **solo se è successo qualcosa**: la issue, l'esito, la PR, e le cose
che aspettano Davide (migration, `needs-decision`, rossi). `noop: false` in
quel caso.

### 5b. Il giro dopo parte al merge, non al minuto tondo

**Dopo un merge riuscito**, rilasciato il lock si ricomincia **subito** dal
punto 0 con la issue successiva, finché la coda non è vuota. Il `/loop` a ora
fissa resta come rete di sicurezza — serve a far ripartire il ciclo quando la
catena si è interrotta, non è il ritmo normale (decisione di Davide,
23/09/2026).

**Si incatena SOLO dopo `mergiata`.** Un giro che esce `ferma` o
`fuori-perimetro`, o una coda che risponde `null`, **chiude la catena** e
aspetta il giro a ora fissa. Se qualcosa non va — un rosso che torna, un
planner che si blocca, una issue scritta male — ripartire subito vuol dire
ripetere lo stesso errore più in fretta, e senza che nessuno lo guardi.

L'esito `da-concludere` **non** chiude la catena: la PR è pronta e aspetta noi, la
coda non riprende quella issue (la sua card è in «Da concludere») e il giro dopo
può partire.

## Divieti (non derogabili)

- **Mai** `main`: né merge, né push, né PR con `--base main`. La produzione
  passa da `/promuovi` di Davide e da nessun'altra strada.
- **Mai** lanciare workflow GitHub (`run-migration.yml`, `deploy*.yml`, `gh
  workflow run`), applicare migration, toccare secret, VPS, Edge Function in
  produzione.
- **Mai** più di una issue per giro, mai due giri insieme (il lock).
- **Mai** spostare una card in Revisione né in BackLog; mai mettere
  `qa-approved`.
- **Mai** integrare una PR la cui `--verifica-pr` esce 3, e mai applicare una
  migration, nemmeno «additiva e innocua». Una card si porta in «Da concludere»
  solo con `ciclo:card-da-concludere`: mai a mano, mai con un altro comando.
- **Mai** installare dipendenze nella radice del repo: i worktree si collegano
  allo store con `npm run worktree:link` e si rimuovono con `npm run
  worktree:remove` (CLAUDE.md di MaestroWeb).
- Se qualcosa non torna (`gh` non autenticato, DB irraggiungibile, worktree
  rotto, CI che non parte): **fermati**, rilascia il lock, scrivi il motivo nel
  log e in chat. Non riprovare in loop.
