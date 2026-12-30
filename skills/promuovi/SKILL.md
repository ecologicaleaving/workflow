---
name: promuovi
description: >
  Procedura di /promuovi, l'unica parola con cui Davide porta in produzione:
  tutta beta verso main con una PR, CI verde, merge, deploy, smoke, card «in
  produzione». Mai una parte di beta, mai senza che Davide l'abbia scritto.
  Trigger: Davide scrive /promuovi.
version: 1.0.0
---

# Skill: promuovi

> Le regole sono in `FLUSSO.md`, «Promozione». Qui c'è solo il come. Il rilascio
> urgente di una sola correzione è un'altra cosa: skill `beta-release`, punto 5.

Parte solo se **Davide** scrive `/promuovi`, e vale per **tutta beta**. Non si
scelgono le issue: il lavoro non finito si spegne con l'interruttore o si toglie da
beta **prima**. Con beta rossa non si promuove.

## MaestroWeb

Dettaglio, casi che fermano il comando, recuperi e ritorno indietro:
`docs/promozione-in-produzione.md`.

1. Radice allineata a beta, poi `npm run -s promuovi:prepara -- --dry-run`. Leggi il
   corpo stampato: issue, migration, secret nuovi (solo i nomi), funzioni ancora
   spente, versione. Se esce con 1 ci si ferma e si riporta il motivo.
2. `npm run -s promuovi:prepara`: apre la PR verso `main`, non la integra.
3. CI verde. Registra le migration «già applicate, da registrare» e guarda quelle
   «da controllare a mano».
4. `gh pr merge <PR> --merge`, poi deploy e smoke fino alla fine.
5. Le card prendono da sole l'etichetta «in produzione». Leggi il riepilogo del giro:
   ogni card approvata rimasta indietro ha un motivo scritto.

## Altri repo

```bash
gh pr create --base main --head beta --title "release: …" --body-file <file>
gh pr checks <PR> --watch && gh pr merge <PR> --merge
./tests/curl-tests.sh      # se manca, si crea da templates/curl-tests.sh
```

Il corpo elenca issue (`Closes #N`), migration, secret nuovi (solo i nomi), funzioni
spente e come tornare indietro. Se il repo non ha `beta`, la PR va dal ramo di lavoro
a `main`, sempre dopo `/promuovi`.

## Per tutti

- Deploy fallito: `gh run view <id> --log-failed`, correzione e nuovo giro, al massimo
  3 volte; poi si avvisa Davide.
- Alla fine controlla che le issue siano chiuse, sposta il Kanban GitHub su **Done** e
  conferma a Davide cosa è online.
- Env, secret e riavvii li elenca Claudio, li fa Davide. Mai `--squash`.
