# Standard macchine e squadre

Dettaglio della sezione «Più macchine e più squadre» di [`FLUSSO.md`](FLUSSO.md). Deciso da Davide il 30/12/2026. Se i due file dicono cose diverse, vince `FLUSSO.md`. Dove c'è **(MW)** la regola vale solo su MaestroWeb.

## Ruoli

- **Una sessione fa da Orchestratore e non implementa.** Controlla il precheck, il limite di 6 AC per parte e le dipendenze. Sposta le card e manda i lanci alle squadre.
- **Le domande per Davide passano dall'Orchestratore**, una alla volta. È lui che riporta la risposta alla squadra.
- **In ogni squadra tre agenti distinti:** planner Opus 5.6, developer Sonnet 5.6, verificatore Opus 5.6.

## Cosa si fa senza Davide presente

«Dobbiamo automatizzare il più possibile senza rischiare» (Davide, 30/12/2026).

**Le squadre lavorano da sole su:** issue con `ready`, piano, codice, verifica, PR e merge in `beta` a CI verde.

**Si fermano e aspettano Davide, senza eccezioni, per:**

- migration;
- secret;
- VPS;
- scritture sui dati di produzione;
- pubblicazioni di Lead;
- scelte di prodotto o di aspetto;
- un cancello che chiede «lo decide una persona»;
- `/promuovi`;
- merge in `beta` di una PR che tocca una Edge Function «hardware», o il codice che queste importano (MW).

**Edge Function (MW, decisione di Davide del 30/12/2026).** Su `beta` girano col codice nuovo sugli inverter veri. Quali sono «hardware» lo dice il manifesto, `src/lib/manifesto-funzioni.ts`, non il giudizio della squadra. Una funzione che nel manifesto non c'è vale «hardware». Le altre entrano a CI verde.

**Nel dubbio se una cosa è rischiosa, è rischiosa.** Ci si ferma su quella e si prosegue col resto.

Le sessioni le apre Davide.

## Come entra una macchina

1. Un clone pulito, dedicato alle squadre. Mai la cartella di lavoro di una persona.
2. Le skill arrivano dal repo `workflow`, gli script dal repo di configurazione.
3. La sessione si apre **dentro il clone** e deve essere raggiungibile dall'Orchestratore.
4. `gh` è autenticato.
5. Il primo comando è solo `pwd` e `git rev-parse --show-toplevel`: conferma di essere nel posto giusto.

**Credenziali.** Le squadre non leggono `.env.local`: le schermate si fanno con dati finti.

**Prove dal vivo.** Le fa una sessione dedicata, nella cartella che ha le credenziali. Quella cartella si riallinea a `origin/beta` subito prima di ogni giro.

## Il lavoro di una squadra

- Una card o un'epica, un ramo, una PR.
- Prima di aprire la PR si controlla che copra **tutte** le issue collegate alla card.
- `Closes #N` solo per ciò che la PR contiene davvero.

## Merge

- Il lucchetto (MW) si prende solo a CI verde e si tiene pochi minuti.
- **Nessun file in comune** con ciò che è entrato dopo: si integra senza riallineare.
- **File in comune:** `update-branch`, si rilascia il lucchetto, si aspetta la CI nuova.
- **Beta rossa:** nessuno integra. La riparazione segue `FLUSSO.md`, «CI e merge in beta».
- Un giro di CI già superato da uno più nuovo si annulla, per liberare i runner.

## Documenti comuni

- Una PR di prodotto non aggiunge righe a `CLAUDE.md` né a un documento condiviso come `docs/ci.md`. Le note vanno in un file per argomento o nel corpo della PR.
- Le schermate di verifica non si committano.

## Migration e scritture in produzione

- Gli orari delle migration li assegna l'Orchestratore, da un registro unico fra tutti i progetti che scrivono sullo stesso database.
- Un ok di Davide per card.
- Ogni sessione che scrive in produzione lo dichiara all'Orchestratore.

## Risorse

- **Tetto di memoria.** Lo decide Davide per ogni macchina e si divide fra le sessioni. Esempio del 30/12/2026: 16 GB su una macchina da 32, divisi 7, 6 e 3.
- **Sotto 6 GB liberi** non si lancia niente di nuovo. **Sotto 4 GB** si avvisa.
- **Al massimo due lavori pesanti insieme per macchina:** build, tipi, test larghi, Playwright. Il turno si segna in un file.
- **In fondo a ogni messaggio:** memoria libera della macchina e memoria usata dalla propria sessione.

## Controlli prima del push

- Niente controllo completo se la CI gira la suite. Bastano tipi, lint, test collegati e i test che leggono l'intero repo, compreso `manifesto-funzioni.test.ts` (MW).
- **Un rosso di soli tempi scaduti, a macchina carica, non è un ko.** Si rilancia quel file da solo e si scrive che è successo.

## Test

- Solo i necessari.
- Una prova che si salta quando non fa in tempo è un falso verde.

## Alla domanda «stato?»

L'Orchestratore risponde con:

1. una riga per epica, con la percentuale;
2. l'elenco delle squadre, con macchina e lavoro in corso;
3. la memoria di ogni dispositivo;
4. cosa aspetta Davide.

## Numeri misurati il 30/12/2026

Sono un esempio di quel giorno, non un limite.

| Cosa | Misura |
|---|---|
| Memoria di una squadra | 1,5-3 GB, solo durante build e tipi |
| Ciclo su una issue sola | 20-80 minuti, 5-6 agenti |
| Epica da sei parti | 3 ore e 34 minuti, 23 agenti |
| Cosa rallenta davvero | il processore e i due runner E2E, non la memoria |
