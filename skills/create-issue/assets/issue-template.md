## 🎯 Obiettivo
{obiettivo}

## 📦 Contesto
- **Repo:** `{owner}/{repo}`
- **Branch:** `feature/issue-{N}-{slug}`
- **Stack:** {stack}
- **Ambiente test:** {url_test}

## 🔧 Task
{task_list}

## ✅ Acceptance Criteria
Ogni criterio è verificabile e porta un tag (`[UI]`, `[Codice]`, `[Campo]`, `[Azione]`). Al massimo 6 fra `[Codice]` e `[UI]`: oltre, la issue si divide.

{ac_list}

## 🧪 Testing
**Strumenti:** {tool_principale} · {tool_e2e}
**Ambiente:** {test_url}
**Comando:** `{run_command}`

Solo i test necessari: un AC non genera per forza un file di test.


### Test da implementare / verificare

#### Unit / Widget test
```
{unit_test_example}
```

#### Integration / E2E test (se applicabile)
```
{e2e_test_example}
```

### Checklist test pre-PR
- [ ] `{run_command}` → tutti verdi
- [ ] Nessuna regressione su test esistenti
- [ ] Coverage mantenuta (se richiesta dal progetto)

## 🚫 Out of Scope
{out_of_scope}

## 📎 Riferimenti
{riferimenti}
