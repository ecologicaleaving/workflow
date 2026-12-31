# Changelog

## ciclo-triage 2.7.0 (2026-12-31)

Triage di due progetti (MaestroWeb #4713/#4714): card `S<n>` e, dal VPS, card `L<n>` di Maestro Lead. Le issue si scrivono solo con `triage:issue` (`gh issue create/comment/edit` tolti), label da elenco chiuso; su una issue collegata dal triage solo `segnala`, e nessuna sotto-issue. Giro locale: identificativi del giro in ogni chiamata, e niente `npm run` per i testi su più righe su Windows. Versione minima richiesta dal lavoratore: 2.7.0 (`TRIAGE_SKILL_VERSIONE_MINIMA`): la skill va sul VPS INSIEME al merge in `beta` di maestroweb#4770, a servizio fermo.

## chiusura-sessione 2.1.0 e claudio 2.2.0 (2026-12-09)

Diario delle sessioni per progetto, decisione di Davide: repo privato `ecologicaleaving/diario`, un file per progetto (nome del repo in minuscolo). La `chiusura-sessione` scrive una voce per ogni progetto toccato (Fatto, Decisioni, Da dove ripartire, Attenzione), direttamente su `master`, senza issue né PR. L'avvio della sessione (skill `claudio`, FLUSSO.md, CLAUDE.md globale) fa `git pull` del diario e ne legge la prima voce. La retrospettiva resta in `RETROSPETTIVA.md` per il *come* lavoriamo.

## ciclo-triage 2.5.0 (2026-11-20)

Comandi ammessi dal lavoratore dopo MaestroWeb #3566 (PR #3586): niente `--body-file`/`-F` su `gh issue create|comment|edit` (solo `--body '...'`), `issue:precheck` solo come `-- <N>`, `triage:<nome>` solo nome esatto o con `-- <argomenti>`; evitare la sequenza ` -F` nei testi. Versione minima richiesta dal lavoratore: 2.5.0 (`TRIAGE_SKILL_VERSIONE_MINIMA`): la skill va sul VPS PRIMA o insieme al merge in `beta` di maestroweb#3586.

## ciclo-triage 2.4.0 (2026-10-15)

`triage:aggancia` (MaestroWeb #2872): chi crea le sotto-issue le aggancia all'epica, con guardie (epica della card, figlia nata nella presa corrente). Versione minima richiesta dal lavoratore: 2.4.0 (`TRIAGE_SKILL_VERSIONE_MINIMA`): la skill va sul VPS PRIMA del merge in `beta` di #2868 e #2874.

## ciclo-triage 2.3.0 (2026-10-15)

Card a due binari (MaestroWeb #2860, parte D #2864): ogni parte (sotto-issue) con label `ciclo:auto`/`ciclo:super` e riga di dipendenza; la sezione di partenza si sceglie sulle parti (`triage:binari`, `triage:sposta`). Versione minima richiesta dal lavoratore: 2.3.0 (`TRIAGE_SKILL_VERSIONE_MINIMA`): la skill va sul VPS PRIMA del merge in `beta`.

## aggiorna-pc 1.0.1 (2026-10-15)

Passo 2: `git pull --ff-only` prima di `sync.ps1` e gestione dei codici di uscita del nuovo sync a tre vie (5: `-SoloDalRepo`; 6 e 3: ci si ferma). Dopo il sync che cancellò 11 file il 15/10.

## aggiorna-pc 1.0.0 (2026-10-15)

Skill nuova (MaestroWeb #2858): «aggiorna il PC» allinea repo `workflow`, `claude-config-maestro` e radice MaestroWeb su `beta`, a ciclo spento. Fail-closed, solo `--ff-only`, mai `npm ci`, nessun interruttore toccato.

## ciclo-sviluppo 1.10.0 (2026-10-14)

Punto 0: controllo di allineamento prima del giro (MaestroWeb #2848), esito `{"errore":"allineamento: ..."}` e fetch di `origin master` del repo workflow. Il ciclo si ferma e non sincronizza da solo.

## v2.0.0 (2026-09-04)

Workflow ricostruito dai sette punti del flusso reale deciso da Davide.
`FLUSSO.md` sostituisce `WORKFLOW.md`/`8020-workflow` come fonte di verità.
Nove skill sopravvivono (`claudio`, `issue-validate`, `create-issue`,
`ascanio`, `dev-loop`, `commit`, `beta-release`, `approva`, `triage`) più due
tool (`beachcrer-sync-group`, `pdf-to-md`). Ventitré skill del vecchio
workflow ritirate — vedi `RETIRED.txt`. Il resto del vecchio workflow è in
`archive/`, storia preservata via `git mv`.
