---
name: dev-loop
description: >
  Rimando a `ciclo-epica`, il ciclo unico di sviluppo: anche una card con una
  sola issue passa da lì, con la issue come unica parte. Dice anche come si
  lavora nei repo diversi da MaestroWeb.
  Trigger: "implementa issue #N", "risolvi issue #N".
version: 3.0.0
---

# Skill: dev-loop

> Regole in `FLUSSO.md`, «Ruoli» e «Dalla card alla PR».

**MaestroWeb:** segui la skill `ciclo-epica`, per un'epica e per una issue sola. Non
c'è un secondo ciclo né un secondo script.

**Altri repo:** `ciclo-epica.js` usa comandi che esistono solo su MaestroWeb. Claudio
lancia i tre ruoli uno dopo l'altro (planner Opus 5.6, developer Sonnet 5.6 in worktree
isolato, verificatore Opus 5.6) con le stesse regole: un ramo e una PR, al massimo 2
tentativi, AC giudicati sul diff reale. Integrazione: skill `beta-release`.

**Un fix di poche righe:** sempre developer Sonnet più verificatore Opus distinto. Si può
saltare solo il planner, quando la issue è già un piano (un file, nessuna riga aggiunta):
vedi la skill `claudio`.
