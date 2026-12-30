---
name: dev-loop
description: >
  Implementa UNA issue con tre agenti distinti: planner Opus 5.6, developer
  Sonnet 5.6 in worktree isolato, verificatore Opus 5.6. Pianifica, implementa,
  verifica ogni Acceptance Criterion sul diff reale; al massimo 2 tentativi, poi
  decide Claudio. Per le card con una sola issue e per i repo diversi da
  MaestroWeb; un'epica di MaestroWeb si lavora con `ciclo-epica`.
  Trigger: "implementa issue #N", "risolvi issue #N".
version: 3.0.0
---

# Skill: dev-loop

> Le regole sono in `FLUSSO.md`: «Ruoli» e «Dalla card alla PR». Qui c'è solo il
> come di una issue sola.

| Il lavoro è | Si usa |
|---|---|
| un'epica di MaestroWeb, con le parti agganciate | `ciclo-epica` |
| una card con una sola issue, o un altro repo | questa skill |
| un fix di poche righe | un solo developer in worktree, con PR verso `beta` (skill `claudio`) |

## Prima di partire

1. **Precheck:** `npm run issue:precheck N` (MW); exit 1 = non si parte. Dove lo
   script non c'è, controlla a mano: è già in `main` o in `beta`? Gli AC sono
   verificabili? Le dipendenze sono in `beta`? Due trappole da sciogliere leggendo
   il codice: un revert nella storia può essere stato reintrodotto; un modulo
   testato può non essere mai chiamato dal percorso vero.
2. **Più di 6 AC** fra `[Codice]` e `[UI]`: la issue si divide prima.
3. **Card presa in carico, subito** (MW):
   `npm run -s card:in-lavorazione -- --card S<n> --issue N`. Uscita 0 = presa
   adesso; 3 = già presa, controlla chi ci lavora; 1 = ci si ferma.

## Il lancio

Con lo strumento `Workflow`, non con un `Agent` solo. Su MaestroWeb lo script è
`~/.claude/workflows/maestro/loop-supervisionato.js` (repo `claude-config-maestro`):

```
Workflow({ scriptPath: '<USERPROFILE>\\.claude\\workflows\\maestro\\loop-supervisionato.js',
           args: { repo: 'ecologicaleaving/maestroweb', issueNumber: N,
                   branch: 'feature/issue-N-<slug>', nota: '<istruzioni e divieti>' } })
```

Negli altri repo i tre ruoli si lanciano uno dopo l'altro con le stesse regole.
Lancia il Workflow in un turno che parla di quella issue: ogni agente riceve anche
il messaggio che l'ha fatto partire, e può rispondere a quello invece di lavorare.

## I tre ruoli

**Planner.** Non scrive codice. Per un bug verifica prima sul codice che la causa
scritta nella issue regga: se non regge restituisce `blocked: true` con la causa
corretta, e la issue torna a `issue-validate`. Altrimenti: file da toccare,
approccio, edge case, migration. Indica un test solo dove serve.

**Developer.** Allinea il worktree prima di toccare un file:

```bash
git fetch origin && git checkout -B <ramo> origin/beta      # se il ramo è nuovo
git rev-list --count $(git merge-base HEAD origin/beta)..origin/beta   # deve dare 0
```

«Pulito» non vuol dire «aggiornato»: un worktree vecchio di 150 commit stava per
reintrodurre un bug già chiuso (#1984). Dal secondo tentativo riparte da
`origin/<ramo>` e ci porta dentro `origin/beta` con un merge. Prima del push
`npm run prima-del-push` (MW) o i controlli della skill `commit`. Migration ed Edge
Function si scrivono, non si applicano né si deployano.

**Verificatore.** Giudica ogni AC `[UI]` e `[Codice]` sul **diff reale**, con
file e riga; non si fida del messaggio di commit. Marca `[Campo]` e `[Azione]` come
in attesa: non bloccano la PR, e nessun agente li dichiara fatti. Riporta il numero
della PR e il commit giudicato.

Planner e verificatore possono lanciare ricognitori di sola lettura entro i limiti
di `FLUSSO.md` (`docs/sottoagenti-e-registro.md` di MaestroWeb).

## Un ramo, una PR (#2398)

Il nome del ramo lo fissa chi lancia. Se il push fallisce il developer **si ferma e
lo dice**: mai un ramo `-v2`, mai una seconda PR. Prima di aprirne una, `gh pr list
--head <ramo>`. Se fra un tentativo e l'altro cambia il numero della PR, il giro si
è sdoppiato: ci si ferma. Chi integra usa il numero scritto nel verdetto.

## Quando ci si ferma

- Due tentativi senza tutti gli AC verdi: il caso passa a Claudio. Di solito è l'AC
  a essere ambiguo, non il codice.
- Planner `blocked`, o una decisione di prodotto non scritta.
- **Un agente che cade non è un AC rosso.** Un errore dell'API torna `null`, una
  risposta fuori schema solleva un'eccezione: si ritenta quel passo. Se muore il
  Workflow il lavoro è salvo: `Workflow({ scriptPath, resumeFromRunId })`.

## Dopo il verdetto verde

1. Salva il verdetto, **subito** (MW):
   `npm run -s verdetto:salva -- --pr <n> --verdetto <file.json>`. Il file è il
   verdetto del verificatore con `headSha`, il commit giudicato; il ciclo di prova
   lo riusa (`docs/ciclo-prova-codice.md`).
2. Migration, merge, prova dal vivo e Revisione: skill `beta-release`.
