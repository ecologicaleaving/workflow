# FLUSSO — 80/20 Solutions

Unica fonte del flusso di lavoro, per tutti i progetti 8020. Deciso da Davide il 29/12/2026. Se una skill dice altro, vince questo file. Dove c'è **(MW)** la regola o il comando esiste solo su MaestroWeb. Alcune regole non sono ancora attive: vedi [Non ancora in vigore](#non-ancora-in-vigore).

**In una riga:** card → issue con AC verificabili → un ramo e una PR per card → CI verde → `beta` → prova dal vivo → Revisione → `/promuovi` di Davide → tutta beta in produzione → smoke.

## Ruoli

| Chi | Cosa fa |
|---|---|
| **Davide** | Decide, dà l'ok alle migration, lancia `/promuovi`. Secret e VPS sono suoi |
| **Ascanio** | Scrive le card, prova sul campo, approva dal pannello |
| **Claudio** | Orchestra: coordina gli agenti, integra, sposta le card. Non implementa |
| **planner** | Opus 5.6: scrive le issue e il piano |
| **developer** | Sonnet 5.6, in un worktree isolato: implementa |
| **verificatore** | Opus 5.6: giudica ogni AC sul diff reale, non sul racconto del developer |

Planner, developer e verificatore sono sempre tre agenti distinti. Planner e verificatore possono lanciare ricognitori di **sola lettura**: al massimo 3 ciascuno, un solo livello, mai suite di test. Il developer no.

Restano automatici il triage delle card e il ciclo di prova (MW).

## Più macchine e più squadre

Le squadre possono essere più d'una, anche su macchine diverse. Il dettaglio è in [`STANDARD-SQUADRE.md`](STANDARD-SQUADRE.md).

**«Dobbiamo automatizzare il più possibile senza rischiare»** (Davide, 30/12/2026). Le squadre lavorano anche senza Davide presente, dalla issue con `ready` fino al merge in `beta` a CI verde. Si fermano e aspettano lui, senza eccezioni, per: migration, secret, VPS, scritture sui dati di produzione, pubblicazioni di Lead, scelte di prodotto o di aspetto, un cancello che chiede «lo decide una persona», `/promuovi`, e prima del merge in `beta` di una PR che tocca una Edge Function «hardware» nel manifesto o il codice che importa (MW). Le altre Edge Function entrano a CI verde. Nel dubbio se una cosa è rischiosa, è rischiosa: ci si ferma su quella e si prosegue col resto.

- **Una sessione fa da Orchestratore e non implementa.** Manda i lanci, sposta le card e porta a Davide le domande, una alla volta. Le sessioni le apre Davide.
- **Ogni macchina ha un clone pulito dedicato.** Le squadre non leggono `.env.local`. Le prove dal vivo le fa una sessione dedicata, riallineata a `origin/beta` prima di ogni giro.
- **Per squadra:** una card o un'epica, un ramo, una PR che copre tutte le issue della card.
- **Documenti comuni:** una PR di prodotto non aggiunge righe a `CLAUDE.md` né ai documenti condivisi, e non committa schermate.
- **Orari delle migration:** li assegna l'Orchestratore, da un registro unico. Chi scrive in produzione glielo dichiara.
- **Risorse:** il tetto di memoria per macchina lo decide Davide. Sotto 6 GB liberi non si lancia, sotto 4 si avvisa. Al massimo due lavori pesanti insieme per macchina.

## Dalla card alla PR

1. **Issue.** Una card = una issue, oppure un'epica con le sue parti agganciate come sub-issue. Nessun fix senza issue.
2. **AC.** Ogni AC è atomico, con un input concreto e un esito osservabile, caso limite compreso, e porta un tag: `[UI]` (si vede a schermo), `[Codice]` (si legge nel codice), `[Campo]` (serve un impianto vero), `[Azione]` (la fa una persona). `[Campo]` e `[Azione]` non bloccano la PR.
3. **Parti piccole.** Al massimo 6 AC fra `[Codice]` e `[UI]` per parte; oltre, si divide prima di partire.
4. **Partenza.** `npm run issue:precheck N` verde (MW), card presa in carico.
5. **Un ramo e una PR per card**, verso `beta`. Ogni parte: piano, codice, verifica con i soli test collegati, al massimo 2 tentativi; poi ci si ferma e il caso passa a Claudio. Una PR intermedia si apre solo se una parte dichiara «Prova sul campo prima di proseguire».
6. **Prima di ogni push:** `npm run prima-del-push` (MW). Le correzioni si raccolgono in un push solo.
7. **PR.** `Closes #N` nel corpo per ogni issue chiusa. Può nascere in bozza; diventa pronta quando la verifica è verde.

**Solo i test necessari.** Un AC non genera per forza un file di test, e un AC `[UI]` non chiede per forza il test del componente. Un test che legge il testo dei sorgenti si scrive solo per un vincolo non derogabile.

**Regole del progetto.** `CLAUDE.md` sta sotto i 15 KB; le note di una PR vanno in un file per argomento o nel corpo della PR. Una PR che tocca `CLAUDE.md` ha nel corpo la riga `Modifica alle regole: <motivo>`.

**Lavoro non finito.** Arriva in produzione con il resto, quindi si spegne con l'interruttore unico, `src/lib/funzioni-in-prova.ts` (MW), o si toglie da beta prima della promozione.

## CI e merge in beta

**Ogni verifica si fa una volta.** La CI non rifà su `beta` i test di un albero già provato sulla PR. Il ciclo di prova riusa il verdetto del verificatore (`npm run -s verdetto:salva`, MW) se il commit giudicato è contenuto nel merge e il testo dell'AC non è cambiato.

**Cosa gira (MW).** Sulla PR: test collegati ai file cambiati, controlli fissi, ed E2E in partenza subito, in due pezzi con `E2E_PEZZI=2`. La suite completa dei test unitari, in 4 pezzi paralleli, gira di notte su `beta` e sempre su `main`.

**Merge**, solo a CI verde e sempre con `--merge`, mai `--squash`. Su MaestroWeb passa dal lucchetto, che si tiene solo per il tempo dell'integrazione:

```bash
npm run -s merge:lucchetto -- prendi --pr <n>
npm run -s pr:sovrapposizione -- <n>
gh pr merge <n> --merge
npm run -s merge:lucchetto -- rilascia --pr <n>
```

Se `pr:sovrapposizione` esce con 0 si integra senza riallineare il ramo. Con 1 si rilascia il lucchetto, si riallinea (o si cambia l'orario della migration doppia) e si aspetta di nuovo la CI. Con 2 si rilascia e ci si ferma.

**Beta rossa: nessuno fa merge.** La squadra dell'ultimo merge ha 30 minuti per riparare, con una PR che porta la riga `Ripara beta: #<n>`. Oltre, il suo merge si annulla con un revert e la card torna «In corso». Se è rossa la suite notturna, la riga è `Ripara beta: suite completa`.

## Migration

- File nuovi, additivi e rieseguibili, con l'orario assegnato dall'Orchestratore. «Migrations da zero» dev'essere verde.
- **Un solo ok di Davide per tutte le migration di una card:** un messaggio con cosa fa ognuna.
- Con l'ok, Claudio le applica in ordine, rilegge il risultato e lancia `npm run gen:types`; i tipi vanno nello stesso push.
- **DROP, rinomine, cron e secret:** uno per volta, e li fa Davide.
- `beta` usa il database di produzione (MW): le migration si applicano prima della prova dal vivo.

## Prova e Revisione

Dopo il merge il lavoro si prova dal vivo su `beta`, con dati veri. Un difetto riporta la card al lavoro.

Se non ci sono difetti la card va in **Revisione**, con un commento «Cosa provare, in parole semplici»: chi prova, dove, cosa fa e cosa deve vedere, senza sigle né nomi di file. I punti che il ciclo non può provare restano segnati per chi rivede. Mai in Revisione senza averla provata.

La Revisione è il controllo di chi prova, non un cancello per ogni issue.

## Promozione

`/promuovi` porta in produzione **tutta beta, sempre**. È l'unica parola di Davide: in `beta` si entra a CI verde senza chiedere, salvo le fermate di «Più macchine e più squadre», e `/approva` è ritirata.

1. PR da `beta` verso `main` con issue, migration, secret nuovi (solo i nomi), funzioni ancora spente e come tornare indietro.
2. CI verde, merge `--merge`, deploy, smoke test.
3. **Rilascio urgente:** unica eccezione, solo su ordine esplicito di Davide. La sola correzione parte da un ramo da `main`, con issue, PR verso `main`, CI verde e smoke, e rientra subito in `beta`.
4. Le card approvate stanno in «Fatte» e prendono l'etichetta «in produzione». Quelle non ancora approvate restano dove sono, con la stessa etichetta: si vede cosa è uscito senza essere stato guardato.

## Pannello (MW)

Sette sezioni: **To Do · Idee · Pronte · In corso · Revisione · Fatte · Archivio**. Le stesse valgono per le card di Maestro Lead.

- **To Do:** aspetta una persona precisa. Qui nascono anche le segnalazioni dei clienti, assegnate ad Ascanio.
- **Idee:** non ancora guardate dal triage.
- **Pronte:** una coda sola, nell'ordine deciso da Davide.
- **In corso:** a che punto è lo dice un'etichetta letta da GitHub (PR aperta, in beta, provata).
- **Archivio:** parcheggiate e obsolete, con il motivo.

## Cosa non cambia

Verificatore distinto dal developer; «Migrations da zero»; prova dal vivo su `beta`; smoke dopo ogni deploy; `/promuovi` unico cancello verso `main`; merge sempre `--merge`; nessun fix senza issue (`Closes #N`); secret e VPS di Davide. Una sessione si apre con la skill `claudio` e si chiude con `chiusura-sessione`.

## Non ancora in vigore

Stato al 29/12/2026, tutto su MaestroWeb. Finché una riga è qui, vale la regola vecchia.

| Regola nuova | Fino ad allora | Issue |
|---|---|---|
| Una sola «Pronte» | «Pronte auto» e «Pronte supervisionate» | #4643 |
| Coda unica, via il ciclo autonomo | il codice c'è ancora; la coda si legge dal pannello | #4644 |
| Ricognitori di sola lettura | definiti, da provare e collegare agli script | #4645 |
| Solo test collegati sulla PR | suite completa; si accende con `CI_TEST_COLLEGATI=acceso` dopo un `/promuovi`, che attiva anche il giro notturno | #4661 |
| Script per orario, riepilogo e applicazione delle migration | a mano, un file per volta con `run-migration.yml` | #4646 |
| Comando per promuovere tutta beta; card in «Fatte» da sole | promozione completa preparata a mano, card spostate con `approva:card-in-produzione` | #4647 |
| Via promozione selettiva, `qa-tech-approved` e verdetto su file | `approva-promote` sceglie le issue per etichetta | #4648 |
| Chiusura delle issue già in produzione, via le etichette ritirate | restano aperte | #4649 |
| Stato «In corso» letto da GitHub | In Lavorazione, Da concludere e In Test, spostate con gli script `card:*` | #4650 |
| Pannello a sette sezioni | tredici sezioni; approvata = «Approvate», in produzione = «BackLog» | #4651, #4652 |
| Sette sezioni anche per Lead | tredici sezioni | #4653 |
