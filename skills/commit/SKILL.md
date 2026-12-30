---
name: commit
description: >
  Convenzioni di commit e PR per i progetti 8020 Solutions — Conventional
  Commits, versioning semantico, dove va il "Closes #N", trailer di
  attribuzione. Trigger: qualunque commit o push in un progetto 8020.
version: 2.2.0
---

# Skill: commit

Regole di commit e PR valide per tutti i progetti 8020. Il flusso di branch
e merge (`feature/issue-N-slug` → `beta` → `main`) è in `FLUSSO.md`.

---

## Check pre-push (obbligatorio)

Su MaestroWeb `npm run prima-del-push`: tipi, test collegati ai file cambiati,
controlli fissi. Negli altri repo `npm run lint`, `npx tsc --noEmit` e i test
collegati. La suite completa la fa la CI della PR; quando `CI_TEST_COLLEGATI` sarà
accesa (MaestroWeb), di notte e su main. Le correzioni si raccolgono in un push solo.

Un test **saltato non è un verde**: di' quanti sono. Se un check è impossibile in
locale, di' quale e perché, invece di lasciarlo in silenzio alla CI.

---

## Ogni PR ha una issue collegata, anche un fix di tre righe

**Un `Closes #N` nel body della PR per ogni issue chiusa.** Se il lavoro non ha una
issue, aprila prima della PR. Il `Closes` va nel **body**, non nel messaggio di
commit: da lì si leggono le issue della promozione, le card e i punti da provare.
Su MaestroWeb la CI segnala ogni commit entrato in `beta` senza PR.

- La PR può nascere in bozza; diventa pronta quando la verifica è verde.
- Una PR di prodotto **non aggiunge righe** a `CLAUDE.md` né a un documento condiviso come
  `docs/ci.md`: le note vanno in un file per argomento o nel body della PR.
- Una PR che cambia le regole in `CLAUDE.md` ha nel body la riga
  `Modifica alle regole: <motivo>`.
- Le schermate di verifica non si committano.

---

## Conventional Commits (formato obbligatorio)

```
<type>[optional scope]: <descrizione breve>

[optional body]

[optional footer]
```

| Type | Impatto versione | Uso |
|---|---|---|
| `feat:` | MINOR (1.2.0 → 1.3.0) | nuova funzionalità user-facing |
| `fix:` | PATCH (1.2.0 → 1.2.1) | correzione bug |
| `feat!:` / `BREAKING CHANGE:` | MAJOR (1.2.0 → 2.0.0) | breaking change |
| `docs:` | PATCH | solo documentazione |
| `style:` | PATCH | formattazione, nessun cambio di logica |
| `refactor:` | PATCH | ristrutturazione senza feature/fix |
| `test:` | PATCH | aggiunta/modifica test |
| `chore:` | PATCH | build, dipendenze, config |

Scope comuni: `ui`, `api`, `auth`, `db`, `config`, `deps`.

**Esempi buoni:**
```
feat(auth): add user login with JWT
fix(db): resolve connection timeout on idle
feat!: redesign REST API endpoints
```

**Da evitare:** `"updated stuff"`, `"fix bug"`, `"wip"`, `"changes"` — non
dicono cosa né perché.

---

## Branch — mai commit diretto

Mai committare direttamente su `beta` o `main`. Verifica sempre:
```bash
git branch --show-current
```
Branch di lavoro: `feature/issue-N-slug`, `fix/nome-issue`,
`hotfix/nome-critica`.

---

## PROJECT.md

Verifica che `PROJECT.md` esista e sia aggiornato (backlog corrente).
**Su MaestroWeb la PR non alza `version` in `package.json`** (#2818): la versione
sale una sola volta, alla promozione verso `main`, calcolata dai Conventional
Commits (`npm run -s promuovi:prepara`). La CI segnala una PR
che la modifica. Se manca o è incompleto, segui la
checklist di avvio in `~/.claude/CLAUDE.md`.

---

## Esecuzione

```bash
git add <file specifici>          # mai git add -A alla cieca
git commit -m "type(scope): descrizione"
git push origin <branch>
```

Trailer di attribuzione secondo le istruzioni della sessione attiva (se
presenti).

---

## Dopo il push

La CI deploya da sola sull'ambiente di prova (branch `beta`) o in produzione
(branch `main`, solo dopo `/promuovi`). Non pushare mai codice
rotto o non testato — vedi il check pre-push sopra.
