---
name: beta-release
description: >
  Integrazione in beta: merge delle PR verdi (col lucchetto su MaestroWeb),
  migration, prova dal vivo, card in Revisione. Copre anche il rilascio urgente
  su ordine esplicito di Davide. La promozione di tutta beta è la skill
  `promuovi`. Trigger: /beta-release [repo].
version: 3.0.0
---

# Skill: beta-release

> Le regole sono in `FLUSSO.md`: «CI e merge in beta», «Migration», «Prova e
> Revisione», «Promozione». Qui c'è solo il come. Dove c'è **(MW)** il comando
> esiste solo su MaestroWeb.

`/beta-release` si ferma a beta provata. La produzione si tocca solo se Davide
scrive `/promuovi`: skill `promuovi`.

## 1. Merge in beta

Solo a CI verde, senza chiedere, salvo le fermate di «Più macchine e più squadre»
(`FLUSSO.md`); sempre `--merge`. Su MaestroWeb si segue la
sequenza di `FLUSSO.md` (`merge:lucchetto`, `pr:sovrapposizione`, merge,
`rilascia`); dettagli ed exit code in `docs/ci.md`. Negli altri repo:

```bash
gh pr checks <PR> --repo ecologicaleaving/<repo> --watch
gh pr merge <PR> --repo ecologicaleaving/<repo> --merge
```

- **Lucchetto occupato** (exit 3): `prendi --pr <n> --attendi <minuti>`.
- **Nessun file in comune** con ciò che è entrato dopo (`pr:sovrapposizione` esce 0): si
  integra senza riallineare.
- **File in comune** (esce 1): `gh pr update-branch <PR>`, si rilascia subito il
  lucchetto, si aspetta la CI nuova. A CI verde si riprende il lucchetto e si ripete il
  controllo. Mai tenere il lucchetto durante la CI. Se invece il motivo è l'orario doppio
  di una migration, l'orario nuovo lo assegna l'Orchestratore.
- **Giri di CI superati:** se un push più nuovo ha già fatto partire un altro giro sulla
  stessa PR, quello vecchio si annulla (`gh run cancel <id>`) per liberare i runner.
- **Conflitto fra due PR:** lo risolve il developer che ha scritto il ramo, con
  `git merge origin/beta`, tenendo il lavoro di entrambe. Mai alla cieca.
- **Beta rossa:** nessuno integra, tranne la riparazione. `merge:lucchetto --
  stato` (MW) dice da quanto è rossa e che riga scrivere nel corpo della PR; tempi
  e revert in `FLUSSO.md`.
- I test non si rilanciano a mano su beta: la CI li ha già fatti.

## 2. Migration (prima della prova dal vivo)

Un solo ok di Davide per tutte quelle della card. DROP, rinomine, cron e secret
uno per volta, e li fa lui. `migration:applica` lo lancia l'Orchestratore o la sessione
che ha le credenziali, mai una squadra. Su MaestroWeb, dal worktree del ramo:

```bash
npm run -s migration:riepilogo -- --ramo <ramo>      # il messaggio per Davide
npm run -s migration:applica -- --ramo <ramo> --ok "<dove e quando ha detto sì>" --dry-run
npm run -s migration:applica -- --ramo <ramo> --ok "<dove e quando ha detto sì>"
```

Giro completo, ripresa e cosa rileggere a mano: `docs/migration.md` di MaestroWeb.
Nel corpo della PR resta la sezione `## Migration già applicate`: serve alla
promozione.

## 3. Prova dal vivo e Revisione

1. A CI di beta verde controlla che il sito di prova risponda. MaestroWeb:
   `https://test.maestro-energy.it`, che usa i **dati di produzione** e comanda
   inverter veri.
2. `npm run -s card:note -- --pr <n> --dry-run`, poi senza `--dry-run` (MW): scrive
   «Cosa provare» sulla card, che resta in «In corso». Va lanciato dalla radice
   allineata a beta.
3. Prova: un giro della skill `ciclo-prova` (MW), altrimenti a mano, con login e
   dati veri, sul comportamento descritto dagli AC. Non a occhio sul diff.
4. Nessun difetto → la card va in **Revisione** col commento «Cosa provare, in
   parole semplici» (regole nella skill `ciclo-prova`), poi `npm run -s
   deps:schede` (MW). Un difetto → issue di fix e la card torna al lavoro.
5. Issue senza card: il rischio da controllare sta nel «Cosa provare» della PR.

Si fa subito dopo il merge, non «al prossimo giro». Alla fine avvisa Davide una
volta sola: indirizzo, issue incluse, cosa resta da provare a mano.

## 4. Produzione

`/promuovi` di Davide → skill `promuovi`. Porta in produzione tutta beta.

## 5. Rilascio urgente

Unica eccezione a «tutta beta», **solo su ordine esplicito di Davide**: la sola
correzione, con la sua issue.

1. Ramo da `origin/main`. Se la correzione è già in beta, `git cherry-pick -x
   <commit>`: senza `-x` la promozione dopo non la riconosce.
2. `npm run versione:rilascio` (MW).
3. PR verso `main`, CI verde, `--merge`, smoke.
4. Se è nata su `main`, rientra subito in `beta` con una PR.

## Divieti

- Mai `main` senza `/promuovi` (o l'ordine di rilascio urgente); mai `--squash`.
- Mai «Revisione» senza aver provato.
