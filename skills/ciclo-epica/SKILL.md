---
name: ciclo-epica
description: >
  Ciclo epica (MaestroWeb, decisione di Davide del 19/12/2026): anche senza
  Davide presente prende un'epica (o una card con una sola issue, che conta come unica
  parte), riparte dal suo stato attuale e la porta fino a
  beta su UN solo ramo. Per ogni parte pianifica (Opus 5.6), implementa
  (Sonnet 5.6) e verifica gli AC (Opus 5.6) con i soli test collegati; prova le
  migration con «Migrations da zero» sul ramo; apre UNA PR alla fine, oppure
  prima di una parte che dichiara «Prova sul campo prima di proseguire». Poi
  migration con l'ok di Davide, merge col lucchetto, «Cosa provare» sulla card.
  Mai `main`. Trigger: «/ciclo-epica #N», «ciclo epica», «porta a termine
  l'epica #N».
version: 1.1.0
---

# Skill: ciclo-epica

> È il ciclo unico di sviluppo (`FLUSSO.md`, «Ruoli» e «Dalla card alla PR»):
> un'epica con le parti agganciate, oppure una issue sola, che è la sua unica parte.
>
> Nata dalla prova su Deye (#4293, 18-19/12/2026): tre parti su un ramo solo,
> una CI invece di cinque. La prova ha mostrato tre buchi, chiusi qui: le
> migration si scoprivano rotte solo all'applicazione (ora «Migrations da zero»
> gira sul ramo), il ramo invecchiava (ora si riallinea a ogni parte), e non
> sapeva riprendere (ora parte da una ricognizione).

## Chi lo avvia

Una squadra, su lancio dell'Orchestratore, anche senza Davide presente. Le sessioni le
apre lui. Il ciclo si ferma e aspetta il suo ok, senza eccezioni, per:

- migration, secret, VPS, scritture sui dati di produzione;
- pubblicazioni di Lead, scelte di prodotto o di aspetto;
- un cancello che chiede «lo decide una persona», `/promuovi`;
- il merge in `beta` di una PR che tocca una Edge Function «hardware» nel manifesto
  (`src/lib/manifesto-funzioni.ts`) o il codice che queste importano. Le altre entrano a
  CI verde. Lo dice il manifesto, non la squadra.

Nel dubbio una cosa è rischiosa: ci si ferma su quella e si prosegue col resto. Le
domande per Davide passano dall'Orchestratore. Quante squadre girano insieme lo decide l'orchestratore in base alla memoria
libera della macchina e ai runner di CI; vedi `FLUSSO.md`.

## Quale card

Se Davide non dice quale: `npm run -s coda:pronte` (sola lettura) dà la coda di
«Pronte» nel suo ordine, con la prima issue lavorabile e il motivo di ogni scarto.
Exit 1 = coda non leggibile: ci si ferma, non si sceglie a mano.

## Prima del lancio (Claudio, a mano)

1. `npm run issue:precheck N` su ogni parte ancora da fare: una rossa si
   corregge prima, il ciclo si fermerebbe lì. Due trappole da sciogliere leggendo il
   codice: un revert nella storia può essere stato reintrodotto; un modulo testato può
   non essere mai chiamato dal percorso vero.
2. La card dell'epica in «In corso»: `npm run -s card:in-lavorazione -- --card S<n> --issue <prima parte>`
   (uscita 3 = già presa: controlla chi ci lavora).
3. L'orario delle migration lo assegna l'Orchestratore, dal registro unico: scrivilo
   nella nota. Il file si crea con `npm run -s migration:nuova -- <nome>`; lo strumento
   propone un orario suo, quindi se è diverso si rinomina il file con quello assegnato.
4. La riga `Prova sul campo prima di proseguire` va nel corpo della parte
   DOPO la quale serve la prova (decisione A di Davide): lì il ciclo apre la PR
   e si ferma. Senza la riga, una PR sola alla fine.
5. **Parti piccole** (decisione di Davide del 28/12/2026): al massimo 6 AC [UI] e
   [Codice] per parte. Oltre, si divide la issue prima di partire; il ciclo si ferma
   con `parte-troppo-grande` (`partiGrandi: true` solo se dividere non ha senso).
6. **Tutte le issue della card.** Elenca le issue collegate alla card e controlla che il
   giro le copra tutte. Si ricontrolla prima di aprire la PR: `Closes` solo per ciò che
   la PR contiene davvero.
7. **Macchina e credenziali** (`STANDARD-SQUADRE.md`): la squadra non legge `.env.local`,
   le schermate si fanno con dati finti. Al massimo due lavori pesanti insieme per
   macchina (build, tipi, test larghi, Playwright), col file di turno.

## Il lancio

```
Workflow({
  scriptPath: '~/.claude/workflows/maestro/ciclo-epica.js',
  args: { repo: 'ecologicaleaving/maestroweb', epica: N,   // l'epica, o la issue sola
          branch: 'feature/epica-N-<slug>',          // facoltativo
          sessione: '<link della sessione>',
          giaVerificate: [N, ...],                    // solo in ripresa: parti già verdi o chiuse a mano
          solo: [N, ...],                             // facoltativo: le altre parti dell'epica restano fuori dal giro
          nota: '<radice da non toccare, dove sta la documentazione del vendor, migration:nuova, divieti>' }
})
```

Lo stesso comando serve per **riprendere**: la ricognizione legge le parti
agganciate (API `sub_issues`), le mette in ordine di «Dipende da» e le divide
in `in_beta` (PR mergiata verso beta che la chiude), `sul_ramo` (commit `(#N)`
sul ramo: si rigiudica prima di riscriverla) e `da_fare`.

## Cosa fa per ogni parte

- Si ferma prima di una parte senza `ready`, con `needs-decision` o con una
  dipendenza non fatta.
- Piano, codice, verifica; al massimo **2 tentativi**, poi l'epica si ferma lì e il
  difetto rimasto lo corregge la sessione della squadra (vedi sotto).
- **Il primo giro giudica tutto, il secondo solo ciò che serve**: gli AC rossi e quelli
  toccati dalla correzione. Gli altri tengono il giudizio di prima. Un AC rosso non
  rigiudicato resta rosso: lo calcola lo script, non il modello.
- **Ogni controllo una volta sola**: tsc, lint e test collegati li lancia chi scrive e ne
  riporta i numeri; chi verifica legge il codice e prova solo ciò che lo insospettisce.
  La suite completa la fa la CI della PR; quando `CI_TEST_COLLEGATI` sarà accesa, di
  notte e su main. Prima della PR girano i soli test che leggono l'intero repo
  (censimenti, perimetro, fonti dei valori, `manifesto-funzioni.test.ts`).
- **Schermate una volta sola**, a fine epica, prima della PR.
- Se la parte aggiunge una migration: `gh workflow run migrations-da-zero.yml
  --ref <ramo>` (serve #4326 in `main`; finché manca, l'esito è
  `non_lanciabile` e la migration la prova la CI della PR, nominata in
  `migrazioniNonProvate`). Rossa = torna allo sviluppatore col messaggio.

## Cosa restituisce, e cosa fai tu dopo

`{completata, fermata, motivo, parti, migrazioniNonProvate, pr}`.
`fermata`: `null` (finita), `prova-sul-campo`, `parte-non-pronta`,
`dipendenza`, `parte-troppo-grande`, `schermate`, `piano-bloccato`, `parte-rossa`, `ricognizione`, `errore`.

Con una PR aperta:
1. **Migration:** `npm run -s migration:riepilogo -- --ramo <ramo>` stampa il
   messaggio per Davide. **Un solo ok** copre la card; le voci «ok a parte» ne
   vogliono uno ciascuna e le applica lui. Prima leggi le funzioni vive che
   ridefiniscono e confrontale.
2. Dopo l'ok, l'Orchestratore o la sessione che ha le credenziali lancia
   `npm run -s migration:applica -- --ramo <ramo> --ok "<dove e quando ha detto sì>"`.
   Mai una squadra. Il comando le applica in ordine e rigenera i tipi, che vanno nello stesso push. Poi
   `audit:rls` e gli audit che la PR nomina.
3. Verdetto del verificatore sulla PR, se ne hai il file: una volta per parte,
   `npm run -s verdetto:salva -- --pr <n> --verdetto <file.json> --issue <parte>`.
4. CI verde, merge, prova dal vivo e Revisione: skill `beta-release`. Il
   lucchetto si tiene solo per l'integrazione, mai durante la CI. Se `card:note`
   risponde che la card è collegata solo all'epica, vale la regola nei
   Divieti; se non si applica, riporta il messaggio all'Orchestratore.
5. `prova-sul-campo`: dopo il merge fai la prova con Davide, poi rilancia il
   ciclo: riparte dalla parte successiva.

`parte-rossa` e `schermate`: l'Orchestratore decide se e cosa correggere. Corregge la
sessione della squadra, sul ramo: un developer Sonnet sistema i difetti elencati in
`motivo`, un verificatore Opus distinto li giudica. Poi la squadra rilancia con
`giaVerificate` e l'elenco delle parti già buone, così non si rigiudicano. Non si rilancia il giro sperando che passi.

**Un agente che cade non è un AC rosso.** Se muore il Workflow il lavoro è salvo sul
ramo: si riprende con `Workflow({ scriptPath, resumeFromRunId })` o rilanciando.

Senza PR per altri motivi (`piano-bloccato`, ...): riporta a Davide il motivo e
cosa serve per ripartire. Il lavoro resta sul ramo.

## Perché è fatto così

Su #4389 (27-28/12/2026) il ciclo di prima ha impiegato oltre 10 ore: 4 ore e mezza di
verifiche, di cui 2 ore e 50 a rigiudicare tutto da capo, e oltre 2 ore di attese. Il
rischio accettato: un difetto introdotto da una correzione in un AC già verde può
emergere solo nella CI della PR o nella prova su beta.

## Divieti

- Mai `main`, mai merge senza CI verde, mai migration senza l'ok di Davide,
  mai merge di una Edge Function «hardware» senza il suo ok.
- Mai un secondo ramo o una seconda PR per la stessa epica.
- Mai `Closes` dell'epica, salvo nella PR che contiene l'ultima parte, e solo se tutte le
  altre parti sono già in beta o chiuse da questa stessa PR.
