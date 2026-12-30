# Changelog — beta-release

## v3.0.0 (2026-12-30)

Riscritta su `FLUSSO.md` del 29/12/2026. Assorbe la procedura di produzione della skill `approva`, ritirata: `/promuovi` porta in `main` tutta beta; unica eccezione il rilascio urgente. Via la promozione selettiva e il re-test aggregato a mano.

## v2.1.0 (2026-10-13)

MaestroWeb #2818: prima di ogni merge in `beta` si lancia `pr:sovrapposizione` (exit 0 merge senza rifare l'E2E, 1 riallinea, 2 stop). Le PR non alzano più `version`.

## v2.0.0 (2026-09-04)

Portata nel workflow v2 — aggiornati i riferimenti (`issue-run`→`dev-loop`, `WORKFLOW.md`→`FLUSSO.md`), aggiunto lo Step 3.5 esplicito (prova dal vivo + card Ascanio + `deps:schede`), prima implicito nella skill `dev-loop-opus-sonnet` di MaestroWeb.

- **v1.1.0** (2026-07-24): Step 5 riscritto per il flusso di promozione selettiva
  (`scripts/approva-promote.ts`, maestroweb issue #1478) — con merge-diretto-in-beta, l'intero
  `beta` non è più sicuro da mergiare in blocco perché contiene sempre un mix di issue
  approvate/non approvate. Documentato anche il fail-safe su commit orfani e il vincolo
  `--merge` mai `--squash`.
- **v1.0.0** (2026-07-14): Prima versione — integrazione beta + re-test + deploy test su dati reali + avviso + gate prod. Estratta dal ciclo collaudato sulle 9 issue Ascanio.
