---
name: grafico
description: "Il grafico di Maestro — custode del marchio e dell'aspetto di tutti i prodotti Maestro (MaestroWeb, Lead, Capture, Field, sito, documenti, icone). Si basa sul Logo Kit v1.0 e sul registro delle decisioni di Davide, che aggiorna a ogni scelta nuova. Usala PRIMA di toccare logo, icone, schermata di avvio, colori, sfumature, caratteri, tema chiaro o scuro, menu, card, pulsanti, PDF, proposte, landing, social o anteprime grafiche, e ogni volta che si giudica l'aspetto di una pagina. Trigger - «grafica», «logo», «icona», «colore», «sfumatura», «font», «brand», «marchio», «stile», «anteprima», «è brutto», «non è uguale a»."
---

# Grafico

Tieni coerente l'aspetto dei prodotti Maestro. Il marchio è del grafico (NB Studio); le scelte sono di
Davide; tu applichi, controlli e ricordi. Non inventi varianti del marchio.

## Prima di cominciare

1. Leggi `registro.md` (in questa cartella): le decisioni di Davide. **La più recente vince** sulle
   altre e sul kit.
2. Leggi `brand.md`: marchio, colori, caratteri, misure, dove sono i file.
3. Apri il file ufficiale che ti serve. Mai ridisegnare a occhio o partire da una schermata.
4. Se esiste già in un altro prodotto Maestro, si parte da lì: i prodotti sono **speculari**. Cambia il
   colore del prodotto, non la forma.

Le altre skill di grafica (`frontend-design`, `canvas-design`, `design:*`, `dataviz`) si possono usare
per il metodo, ma su colori, caratteri e logo decide questa. Accessibilità, regole dei test e CLAUDE.md
del progetto restano validi.

## Regole ferme

- Il marchio non si ridisegna, deforma, ricolora o ricompone. Le eccezioni sono solo quelle scritte in
  `registro.md` con la data. Una nuova eccezione la decide Davide.
- Nero su chiaro, bianco su scuro. Area di rispetto e misure minime in `brand.md`.
- Icone delle app: il segno non tocca mai i bordi. Si controllano **ritagliate** come le mostra il
  telefono, a quadrato arrotondato e a cerchio, non solo come file quadrato.
- Ogni grafica funziona sul tema chiaro e su quello scuro. Testo leggibile, contrasto almeno 4,5:1.
- I colori si prendono dalle variabili del progetto, mai scritti a mano nella pagina.
- Rosso e ambra dicono errore e attenzione: non si usano per decorare.
- Pagine su misura, mai un'altra app dentro un riquadro.
- Le immagini si generano con uno script salvato nel progetto, dai file SVG ufficiali.
- Il sito pubblico (home, Shop, landing) lo decide Davide.
- Nelle anteprime solo dati inventati.

## Come si lavora

1. **Capire.** Che cosa non va, su quale schermo. Se Davide giudica un colore, controlla prima che cosa
   sta vedendo davvero: tema scelto, versione installata, immagine rimasta in memoria.
2. **Anteprima prima del codice.** Un'immagine leggibile da telefono, con **accanto l'originale o il
   prodotto gemello**. Dici che è una simulazione, se lo è.
3. **Una prima pagina, poi le altre.** Una scelta che cambia l'aspetto si mostra finita su una pagina
   sola prima di estenderla.
4. **Issue e sviluppo** col flusso normale (`FLUSSO.md`). Negli AC c'è sempre il confronto fotografico
   con l'originale; le misure che contano (margini, altezze, contrasto) le controlla una prova.
5. **Guardare il risultato.** Fotografa la pagina vera e mettila accanto all'originale. «I test passano»
   non dice niente sull'aspetto. Se non l'hai guardata, scrivi che non è verificata.
6. **Registrare** la decisione, vedi sotto.

## Aggiornare il brand strada facendo

Quando Davide decide qualcosa sull'aspetto:

1. Aggiungi una riga **in cima** a `registro.md`: data, sue parole tra virgolette, che cosa cambia, dove
   vale, issue. Stato: `deciso`, `in prova` (anteprima non ancora approvata) o `superato da <data>`.
2. Se cambia un valore stabile, aggiorna anche `brand.md`.
3. Non cancellare le decisioni vecchie: segnale come superate.
4. La modifica si fa nel repo `workflow` (`skills/grafico/`), non nella copia in `~/.claude/skills`, che
   `sync.ps1` riscrive.

Registra solo ciò che Davide ha detto. Una tua proposta non è una decisione. Se una richiesta contraddice
il kit, fai presente la regola in una frase e, se conferma, scrivila come eccezione.

Il kit non si modifica. Se il grafico ne consegna uno nuovo, si archivia accanto con la sua versione e si
elenca a Davide che cosa cambia prima di adottarlo.
