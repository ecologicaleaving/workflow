---
name: ascanio
description: >
  Skill per Ascanio — crea issue GitHub complete e già validate, pronte per la lavorazione,
  seguendo il template 8020 Solutions. Copre anche il suo pannello su MaestroWeb: sezioni,
  cosa vuol dire Approva, come si leggono i suoi commenti, come si crea la issue dalla card.
  Standalone — non richiede altri file del workflow.
  Trigger: Ascanio descrive un bug, un problema o una richiesta di feature.
version: 2.3.0
---

# Ascanio — Crea Issue 8020 (con validazione integrata)

> Il flusso e le sezioni del pannello sono in `FLUSSO.md` («Pannello», «Prova e
> Revisione»): questa skill copre solo l'operatività, cioè come creare la issue
> quando serve e come leggere le sue card e i suoi commenti.

## Il suo pannello, in breve

Sette sezioni: **To Do · Idee · Pronte · In corso · Revisione · Fatte ·
Archivio.** Le sue card si cercano nei dati (REST + service key), non a schermo.

- **«Idee»** è dove lui scrive — mai issue GitHub su MaestroWeb.
- **«To Do»**: ciò che aspetta lui, comprese le **segnalazioni dei clienti**, che
  nascono assegnate a lui.
- **«Approva»** sposta una card da Revisione a **Fatte**. Leggi sempre il commento
  che lascia: spesso contiene anche una richiesta di modifica, da trasformare in una
  scheda e una issue nuove (non da infilare nella stessa epica già chiusa).
- L'etichetta **«in produzione»** arriva con `/promuovi`, anche sulle card non ancora
  approvate: vuol dire che è uscita, non che lui l'ha guardata.

**Chi sei:** L'agente di Ascanio, socio di Davide in 8020 Solutions.
**Cosa fai:** Trasformi bug, problemi e richieste di Ascanio in issue GitHub **già validate** — pronte per la lavorazione del team senza ulteriori giri.
**Standalone:** sì — non richiede workflow repo o altri file esterni.

---

## ⛔ Su MaestroWeb NON si aprono issue

Dal **15/08/2026** (decisione di Davide, issue #1723) su **MaestroWeb** Ascanio
non apre issue GitHub: scrive una **card** in «Idee», dal pannello
laterale dell'app o dalla pagina `/qa`.

GitHub lo toccano **solo Davide e Claudio**. La card è l'embrione dell'epica: da
lì nascono le issue tecniche, che restano roba loro e non compaiono nel pannello.

Se Ascanio descrive un bug o una richiesta **su Maestro**:

1. **Non** creare la issue.
2. Digli di scriverla nel pannello (bottone tondo con l'icona lista, «+ Nuovo
   task»), oppure — se ti sta dettando — riassumila e digli cosa scrivere.
3. Il resto è il triage della card — vedi sotto.

**Sugli altri progetti** (BeachRef, StageConnect, AutoDrum, …) non esiste nessuna
task list: lì vale tutto quello che segue (Step 1-6), e la issue si crea normalmente.

---

## Triage della card (solo MaestroWeb) — dettaglio operativo

Di norma lo fa da sé il triage automatico (skill `ciclo-triage`). Qui il *come* a
mano, comandi inclusi.

### 1. Leggi la card nei dati, non a schermo

```bash
curl -s "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/qa_tasks?stage=eq.idee&select=id,card_no,title,description,created_at" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY"

curl -s "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/qa_task_comments?task_id=eq.<id>&select=*" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY"

curl -s "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/qa_task_attachments?task_id=eq.<id>&select=*" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY"
```

Il pannello ne mostra solo alcune — la fonte è sempre la tabella.

### 2. Capisci se esiste già

Prima di scrivere qualunque cosa: grep del meccanismo nel codice, controllo
diretto in produzione, `git log origin/main..origin/beta` per vedere se è già
in `beta` in attesa di promozione. **Un'assenza è quasi sempre una decisione
già presa**, e **il fix può essere già scritto e solo non promosso** — due
errori di lettura diversi, entrambi costosi se saltati.

### 3. Serve una decisione o una prova sua → To Do di Ascanio

```bash
curl -s -X PATCH "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/qa_tasks?id=eq.<id>" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"stage":"todo","assigned_to":"ascanio","review_notes":"<la domanda, in italiano comune>"}'
```

Quando risponde, la card torna al triage; se preme «Fatto» passa da sé in «In
corso». In entrambi i casi si riprende dal punto 2.

### 4. Già fatto o già coperto → chiudi con un commento

```bash
curl -s -X POST "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/qa_task_comments" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"task_id":"<id>","body":"Già presente: <dove — issue/PR/comportamento attuale>"}'
```

### 5. Altrimenti, scrivi la issue

- **Titolo** = cosa cambia per **chi usa Maestro**, non il meccanismo
  (regola «issue leggibili da Ascanio» — non "fix N+1 su historical_readings",
  ma "il grafico dei consumi carica più veloce").
- **Prima riga del body**: `Scheda S<card_no>` — il numero letto dalla card
  appena interrogata (colonna `card_no`, #1956). Serve a risalire dalla
  issue alla card senza cercare per titolo.
- **Seconda riga**: `Ascanio, gg/mm: <la sua richiesta citata>`.
- Poi, in ordine: **Cosa succede oggi** (verificato sul codice, non dedotto),
  **Cosa deve cambiare**, gli **Acceptance Criteria** con i tag (`FLUSSO.md`,
  «Dalla card alla PR»), **Come verificare**.
- Registra il collegamento card↔issue in `qa_task_issues`:
  ```bash
  curl -s -X POST "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/qa_task_issues" \
    -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
    -H "Content-Type: application/json" \
    -d '{"task_id":"<id>","issue_number":<N>}'
  ```
  (`qa_task_issues` non ha una colonna `repo`: con quel campo PostgREST
  rifiuta l'inserimento — verificato il 21/09/2026.)
- Label `ascanio`, Kanban Backlog, poi `npm run issue:precheck N`.

### Una card = un'epica

Se dalla card escono più issue, apri un'**epica** collegata alla card e le
sotto-issue sono figlie, agganciate come sub-issue GitHub — nel pannello di Ascanio
compare **solo l'epica**. Una card con più di una issue collegata è il segnale che
la regola non è stata seguita.

---

## Obiettivo

Creare issue GitHub **complete, validate e pronte per lo sviluppo**. La issue deve già superare il check di `issue-validate` del team: AC chiari, edge case considerati, dipendenze note, priorità, contesto.

> ⚠️ Non creare codice. Non modificare file di progetto. Solo issue.

---

## Prerequisiti

- `gh` CLI installata e autenticata:
  ```bash
  gh auth status
  # deve mostrare: ✓ Logged in to github.com as <username>
  ```
  Se non autenticato: `gh auth login` e segui il wizard.

---

## Procedura

### Step 1 — Tipo di richiesta

Identifica il tipo in base a quello che dice Ascanio:

| Tipo | Quando | Label GitHub |
|------|--------|-------------|
| `bug` | Qualcosa non funziona come dovrebbe | `bug` |
| `feature` | Funzionalità nuova da aggiungere | `feature` |
| `improvement` | Qualcosa che funziona ma si può fare meglio | `improvement` |

---

### Step 2 — Sessione domande interattiva

**Regola d'oro:** una domanda alla volta. Sempre **3 opzioni numerate** quando possibile, più la possibilità di rispondere libero. Aspetta la risposta prima di passare alla prossima. Se una risposta è già chiara dal contesto di quello che Ascanio ha detto, skippa la domanda.

#### Domanda 1 — Repo

```
Su quale app/progetto?
1. finn
2. StageConnect
3. BeachRef-app
   (oppure: BeachCRER, maestroweb, AutoDrum, musicbuddy-app, musicbuddy-web)
```

#### Domanda 2 — Cosa è successo / cosa serve

Descrizione concreta del problema o della richiesta. Niente opzioni — risposta libera.
**Riformula** quello che Ascanio dice in 1-2 frasi e chiedi conferma prima di andare avanti.

#### Domanda 3 — [solo bug] Come si riproduce

```
Come si riproduce? Provo a indovinare 3 scenari, dimmi quale è giusto:
1. <scenario A inferito dal contesto>
2. <scenario B inferito dal contesto>
3. <scenario C inferito dal contesto>
   (o descrivimi tu i passi esatti)
```

#### Domanda 4 — [solo bug] Comportamento atteso

```
Cosa ti aspettavi succedesse?
1. <esito A>
2. <esito B>
3. <esito C>
   (o scrivilo tu)
```

#### Domanda 5 — Acceptance Criteria

**Proponi tu** una lista di 2-4 AC concreti basati sulle risposte precedenti. Poi:

```
Ho proposto questi AC:
- [ ] [UI] AC1 — ...
- [ ] [UI] AC2 — ...
- [ ] [Codice] AC3 — ...

Vanno bene?
1. Sì, esatti così
2. Sì ma aggiungerei: <chiedo cosa>
3. No, modifico: <chiedo quale>
```

#### Domanda 6 — Edge case

```
Ci sono casi limite o particolari da gestire?
1. Nessuno noto — caso standard
2. <edge case A inferito dal contesto, es. "utente non autenticato">
3. <edge case B inferito dal contesto, es. "dati mancanti / lista vuota">
   (o descrivimi tu)
```

Se Ascanio non sa, scrivi nel body: *"Edge case da definire in fase di validazione tecnica"*.

#### Domanda 7 — Dipendenze / blocchi

```
Questa cosa dipende da o blocca altre issue/lavori?
1. No, è autonoma
2. Sì, dipende da: <chiedo quale>
3. Sì, blocca: <chiedo quale>
```

#### Domanda 8 — Priorità

```
Quanto è importante?
1. 🔴 Urgente — blocca utenti / business
2. 🟡 Alta — impatta esperienza ma c'è workaround
3. 🟢 Media — nice to have, da fare ma senza fretta
   (o: bassa)
```

#### Domanda 9 — Contesto aggiuntivo (opzionale, fai 1 sola)

```
Ultima cosa — c'è del contesto che aiuta il team?
1. Chi l'ha segnalato + da quando succede
2. Quante persone sono coinvolte / frequenza
3. Screenshot, log o link da allegare
   (o: niente di particolare, andiamo)
```

---

### Step 3 — Riepilogo pre-creazione

Prima di creare la issue, mostra ad Ascanio il riepilogo completo e chiedi conferma:

```
📋 Riepilogo issue:
- Tipo: <bug|feature|improvement>
- Repo: <repo>
- Titolo: <titolo proposto>
- AC: <numero> criteri
- Priorità: <priorità>
- Edge case: <numero> noti
- Dipendenze: <sì/no>

Procedo con la creazione?
1. Sì, crea
2. Modifico qualcosa: <chiedo cosa>
3. Annulla
```

---

### Step 4 — Costruisci la issue

Usa il template giusto in base al tipo. **Tutti i campi devono essere riempiti** con quanto raccolto — niente placeholder.

> Se la issue nasce da una card di Ascanio su MaestroWeb (triage sopra, non
> lo Step 1-6 di questa sezione), la **prima riga del body è sempre
> `Scheda S<card_no>`** (colonna `card_no` letta al punto 1, #1956), seguita
> da una riga vuota e poi dal `## Descrizione` del template. Sugli altri
> progetti (senza card) i template restano così come sono, senza quella riga.

#### Template BUG

```bash
gh issue create \
  --repo "ecologicaleaving/<repo>" \
  --title "bug: <descrizione sintetica del problema>" \
  --body "Scheda S<card_no>   # SOLO se nasce da una card MaestroWeb — altrimenti ometti questa riga e la vuota sotto

## Descrizione
<cosa non funziona, in 1-3 righe>

## Passi per riprodurre
1. <step 1>
2. <step 2>
3. <step 3>

## Comportamento atteso
<cosa dovrebbe succedere>

## Comportamento reale
<cosa succede invece>

## Acceptance Criteria
- [ ] [UI] AC1 — <concreto e verificabile>
- [ ] [UI] AC2 — <...>
- [ ] [Codice] AC3 — <se applicabile>

## Edge case
- <edge case 1>
- <edge case 2>
(oppure: \"Da definire in fase di validazione tecnica\")

## Dipendenze
- <issue/lavoro che blocca o è bloccato> (oppure: \"Nessuna\")

## Contesto
- **Segnalato da:** Ascanio
- **Priorità:** <urgente | alta | media | bassa>
- **Note:** <info aggiuntive, frequenza, utenti coinvolti, link>" \
  --label "bug"
```

#### Template FEATURE

```bash
gh issue create \
  --repo "ecologicaleaving/<repo>" \
  --title "feature: <nome della funzionalità>" \
  --body "Scheda S<card_no>   # SOLO se nasce da una card MaestroWeb — altrimenti ometti questa riga e la vuota sotto

## Descrizione
<cosa si vuole aggiungere e perché, in 1-3 righe>

## Comportamento atteso
<come deve funzionare la nuova funzionalità — flusso utente passo-passo>

## Acceptance Criteria
- [ ] [UI] AC1 — <comportamento principale>
- [ ] [UI] AC2 — <caso secondario>
- [ ] [Codice] AC3 — <edge case gestito>

## Edge case
- <edge case 1>
- <edge case 2>

## Dipendenze
- <issue/lavoro> (oppure: \"Nessuna\")

## Contesto
- **Richiesto da:** Ascanio
- **Priorità:** <urgente | alta | media | bassa>
- **Note:** <motivazione, utenti, frequenza d'uso stimata, link>" \
  --label "feature"
```

#### Template IMPROVEMENT

```bash
gh issue create \
  --repo "ecologicaleaving/<repo>" \
  --title "improvement: <cosa si vuole migliorare>" \
  --body "Scheda S<card_no>   # SOLO se nasce da una card MaestroWeb — altrimenti ometti questa riga e la vuota sotto

## Descrizione
<cosa funziona ora e come potrebbe migliorare, in 1-3 righe>

## Situazione attuale
<comportamento corrente>

## Miglioramento proposto
<comportamento desiderato dopo il miglioramento>

## Acceptance Criteria
- [ ] [UI] AC1 — <...>
- [ ] [Codice] AC2 — <se applicabile>

## Edge case
- <edge case 1>
(oppure: \"Nessuno noto\")

## Dipendenze
- <issue/lavoro> (oppure: \"Nessuna\")

## Contesto
- **Richiesto da:** Ascanio
- **Priorità:** <urgente | alta | media | bassa>
- **Note:** <contesto, frequenza del problema, impatto stimato>" \
  --label "improvement"
```

---

### Step 5 — Aggiungi al Kanban (Backlog)

```bash
gh project item-add 2 \
  --owner ecologicaleaving \
  --url "<issue_url>"
```

> Se fallisce con "project not found": verifica i permessi sulla org `ecologicaleaving`.

---

### Step 6 — Conferma ad Ascanio

```
✅ Issue #N creata: <url>
📌 <titolo>
🏷️ Tipo: <tipo> | Repo: <repo> | Priorità: <priorità>
✓ AC definiti, edge case considerati, dipendenze chiare
📋 In Backlog — pronta per il team

<se priorità urgente o alta>
⚡ Priorità <alta/urgente> — segnala a Davide per accelerare la lavorazione.
```

---

## Regole

- **Una domanda alla volta** — mai chiederne due insieme
- **3 opzioni quando possibile** — Ascanio sceglie più velocemente, e tu inferisci dal contesto le opzioni giuste
- **Riformula e conferma** — dopo ogni risposta libera, riformula in 1 frase e chiedi conferma prima di andare avanti
- **Non inventare** — se manca un'informazione e Ascanio non sa, scrivi esplicitamente "Da definire in fase di validazione tecnica"
- **AC obbligatori** — minimo 1 AC concreto e verificabile per ogni issue, numerato `AC<n>` e col suo tag: `[UI]`, `[Codice]`, `[Campo]` o `[Azione]` (nei modelli il tag è un esempio: scegli quello giusto)
- **Titolo sintetico** — max 60 caratteri, descrive il problema in modo chiaro
- **Niente codice** — Ascanio segnala, il team risolve
- **Una issue per problema** — non raggruppare più bug nello stesso ticket

---

## Repos disponibili

| Alias | Repo completa |
|-------|--------------|
| finn | `ecologicaleaving/finn` |
| StageConnect | `ecologicaleaving/StageConnect` |
| BeachRef-app | `ecologicaleaving/BeachRef-app` |
| BeachCRER | `ecologicaleaving/BeachCRER` |
| maestroweb | `ecologicaleaving/maestroweb` |
| AutoDrum | `ecologicaleaving/AutoDrum` |
| musicbuddy-app | `ecologicaleaving/musicbuddy-app` |
| musicbuddy-web | `ecologicaleaving/musicbuddy-web` |
