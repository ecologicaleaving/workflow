---
name: ciclo-epica
description: >
  Ciclo epica (MaestroWeb, decisione di Davide del 19/12/2026): con Davide
  presente prende un'epica, riparte dal suo stato attuale e la porta fino a
  beta su UN solo ramo. Per ogni parte pianifica (Fable 5.2), implementa
  (Sonnet 5.5) e verifica gli AC (Opus 5.5) con i soli test collegati; prova le
  migration con «Migrations da zero» sul ramo; apre UNA PR alla fine, oppure
  prima di una parte che dichiara «Prova sul campo prima di proseguire». Poi
  migration con l'ok di Davide, merge col lucchetto tenuto per tutta la CI,
  card in Test. Mai `main`. Trigger: «/ciclo-epica #N», «ciclo epica»,
  «porta a termine l'epica #N».
version: 1.0.0
---

# Skill: ciclo-epica

> Nata dalla prova su Deye (#4293, 18-19/12/2026): tre parti su un ramo solo,
> una CI invece di cinque. La prova ha mostrato tre buchi, chiusi qui: le
> migration si scoprivano rotte solo all'applicazione (ora «Migrations da zero»
> gira sul ramo), il ramo invecchiava (ora si riallinea a ogni parte), e non
> sapeva riprendere (ora parte da una ricognizione).

## Chi lo avvia

Solo Davide, presente. Le migration vogliono il suo ok, quindi il ciclo non è
autonomo. Tetto dei dev-loop: conta come un dev-loop vivo (massimo 3).

## Prima del lancio (Claudio, a mano)

1. `npm run issue:precheck N` su ogni parte ancora da fare: una rossa si
   corregge prima, il ciclo si fermerebbe lì.
2. La card dell'epica in Lavorazione: `npm run -s card:in-lavorazione -- --card S<n> --issue <prima parte>`.
3. Timestamp delle migration: se le issue non li fissano, assegnali tu nella
   nota (mai lo stesso di un'altra PR aperta).
4. La riga `Prova sul campo prima di proseguire` va nel corpo della parte
   DOPO la quale serve la prova (decisione A di Davide): lì il ciclo apre la PR
   e si ferma. Senza la riga, una PR sola alla fine.

## Il lancio

```
Workflow({
  scriptPath: '~/.claude/workflows/maestro/ciclo-epica.js',
  args: { repo: 'ecologicaleaving/maestroweb', epica: N,
          branch: 'feature/epica-N-<slug>',          // facoltativo
          sessione: '<link della sessione>',
          nota: '<radice da non toccare, dove sta la documentazione del vendor, timestamp, divieti>' }
})
```

Lo stesso comando serve per **riprendere**: la ricognizione legge le parti
agganciate (API `sub_issues`), le mette in ordine di «Dipende da» e le divide
in `in_beta` (PR mergiata verso beta che la chiude), `sul_ramo` (commit `(#N)`
sul ramo: si rigiudica prima di riscriverla) e `da_fare`.

## Cosa fa per ogni parte

- Si ferma prima di una parte senza `ready`, con `needs-decision` o con una
  dipendenza non fatta.
- Piano, codice, verifica; al massimo 4 tentativi, poi l'epica si ferma lì.
- Test **solo quelli che servono**: tsc, lint e test collegati a ogni parte;
  la suite completa una volta sola, nel passo della PR.
- Se la parte aggiunge una migration: `gh workflow run migrations-da-zero.yml
  --ref <ramo>` (serve #4326 in `main`; finché manca, l'esito è
  `non_lanciabile` e la migration la prova la CI della PR, nominata in
  `migrazioniNonProvate`). Rossa = torna allo sviluppatore col messaggio.

## Cosa restituisce, e cosa fai tu dopo

`{completata, fermata, motivo, parti, migrazioniNonProvate, pr}`.
`fermata`: `null` (finita), `prova-sul-campo`, `parte-non-pronta`,
`dipendenza`, `piano-bloccato`, `parte-rossa`, `ricognizione`, `errore`.

Con una PR aperta:
1. Leggi le migration nel corpo e **chiedi l'ok a Davide**, una domanda sola,
   con nome e cosa fa ciascuna.
2. Applicale in ordine (prima leggi le funzioni vive che ridefiniscono e
   confrontale), rileggi lo stato dopo ognuna; `gen:types` in un commit a
   parte sul ramo; `audit:rls` e gli audit che la PR nomina.
3. `merge:lucchetto prendi`, `pr:sovrapposizione`, se serve `gh pr
   update-branch`, e **tieni il lucchetto per tutta la CI**: con una PR grande
   ogni merge altrui la rimette indietro di un'ora (Deye, 19/12).
4. CI verde → `gh pr merge --merge` → `rilascia` → CI di beta verde →
   `card:in-test` (prima `--dry-run`; card a binari: `ciclo:card-prossima-sezione`).
5. `prova-sul-campo`: dopo il merge fai la prova con Davide, poi rilancia il
   ciclo: riparte dalla parte successiva.

Senza PR (`parte-rossa`, `piano-bloccato`, ...): riporta a Davide il motivo e
cosa serve per ripartire. Il lavoro resta sul ramo.

## Divieti

- Mai `main`, mai merge senza CI verde, mai migration senza l'ok di Davide.
- Mai un secondo ramo o una seconda PR per la stessa epica.
- Mai chiudere l'epica con `Closes`: solo le parti.
