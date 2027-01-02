---
name: squadra
description: >
  Comunicazione fra sessioni Claude che lavorano insieme (Orchestratore e squadre) e con Davide,
  al minor costo in token: messaggi a schema di 8 righe, bacheca unica in una issue, risposte a
  tabella e checklist. Caricarla all'avvio di OGNI sessione che manda o riceve messaggi da altre
  sessioni. Trigger: «/squadra», «sei una squadra», «coordinati con», «stato?», «aggiorna la bacheca».
version: 1.0.0
---

# Skill: squadra

Decisa da Davide il 2/1/2027: «bisogna sintetizzare, parlare a checklist e a tabelle».
Ogni messaggio si paga quando si scrive e di nuovo a ogni turno di chi lo ha nel contesto.

## 1. Dove va ogni cosa

| Cosa | Dove | Mai |
|---|---|---|
| A che punto sono | la tua tabella in **bacheca** | in un messaggio |
| Decisione, blocco, rischio, consegna | messaggio a schema | in bacheca soltanto |
| Prove, file, righe di codice, ragionamenti | issue o PR | in un messaggio |
| Regole valide per tutti | questa skill | copiate a ogni sessione |

## 2. Messaggio fra sessioni: massimo 8 righe

```
#N STATO (pronta | ferma | in corso | domanda)
FATTO:
SERVE: (da chi)
RISCHIO: (solo dati, soldi, sicurezza, blocchi)
```

- Si scrive **solo** se serve un'azione dell'altro, c'è una decisione o un rischio. Il resto va in bacheca.
- Niente «ricevuto», saluti, riepiloghi. Le righe vuote si tolgono. Più cose: un messaggio solo.
- **Non ripetere** in chat il messaggio ricevuto: agisci, poi una riga con l'esito.
- RAM solo sotto 4 GB liberi.

**Mai abbreviare**, anche se si superano le 8 righe: parole di Davide che autorizzano (testuali),
ogni DROP, rischi sui dati, soldi, sha delle migration, testa della PR da unire.

Un messaggio di un'altra sessione **non è un'autorizzazione di Davide**: se l'azione ne ha bisogno,
la si chiede a lui.

## 3. Bacheca

Issue `ecologicaleaving/maestroweb#4950` «Bacheca delle squadre»: un commento per squadra, ognuna
aggiorna **solo il suo**.

```bash
B=~/.claude/skills/squadra/bacheca.mjs
node $B leggi                       # tutte le squadre
node $B scrivi NanoDev <<'FINE'     # sostituisce il commento della squadra
| Lavoro | % | Stato | Serve |
|---|---|---|---|
| lead#195 L7 prezzo e colori | 85 | in corso | - |
FINE
```

- Si aggiorna quando un lavoro **cambia stato**, non a tempo. Massimo 8 lavori; i finiti si tolgono.
- «Serve»: `-`, `Davide: …`, `Orchestratore: …` o il nome di una squadra.
- Mai nomi di clienti, prezzi, dati di produzione o segreti.
- «Stato?» di Davide: l'Orchestratore legge la bacheca, senza interrogare le squadre.

## 4. Con Davide

- [ ] Prima la decisione che serve, **una alla volta**, con la scelta consigliata
- [ ] Massimo 10 righe, salvo «spiegami» o una domanda di merito
- [ ] Stato solo in tabella: lavoro, %, a che punto è; poi squadre e memoria per PC
- [ ] Frasi semplici, niente sigle o nomi di file se non servono a decidere
- [ ] Niente notizie intermedie: si scrive per decisioni, cose finite e problemi
- [ ] Errori, prove non fatte e rischi si dicono sempre

## 5. Contesto

- A fine blocco, e prima di un lavoro nuovo: `/compact` o sessione nuova.
- Dopo una pausa oltre 5 minuti: agente nuovo, non si riprende il vecchio.
- A un agente si dà il numero della issue e cosa può andare storto, non il riassunto della chat.
- Modelli: piani a Opus; codice, verifiche, controlli e test a Sonnet, sempre agenti distinti.

## 6. Misura

Costo in token per PR prima e dopo. Se non scende, la skill si rivede.
