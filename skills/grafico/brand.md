# Brand Maestro

Fonte: Logo Kit v1.0 (NB Studio, dicembre 2026), archiviato in MaestroWeb in
`docs/branding/logo-kit-v1.0/`. Il suo `README.md` elenca i file e la loro origine; la guida è
`05_Quick_Guide/ME_LogoVisualEssentials_v1.0.pdf`. I valori del codice qui sotto sono stati letti su
`beta` il 27/12/2026: prima di usarli rileggi il file indicato.

## Marchio

- **Pittogramma:** la mano del direttore che regge la bacchetta. La mano è il centro del segno.
- **Logo intero:** pittogramma, «maestro» e sotto «energy».
- Misure minime: logo 120 px di larghezza (25 mm in stampa); pittogramma 24 px di altezza.
- Area di rispetto: 2X su ogni lato, con X = larghezza della «r» di «maestro». Proporzioni 20,33 X × 5,38 X.
- Il lettering del marchio non si ricompone con un font.

| Serve | File nel kit |
|---|---|
| Logo su chiaro / su scuro | `03_Digital/SVG/ME_Logo_Black_RGB.svg` / `ME_Logo_White_RGB.svg` |
| Pittogramma su chiaro / su scuro | `03_Digital/SVG/ME_Symbol_Black_RGB.svg` / `ME_Symbol_White_RGB.svg` |
| Icona app | `04_App_Icon/ME_AppIcon_Green.svg` |
| Favicon | `03_Digital/Web/ME_Favicon_Green.svg` |
| Sfumatura | `03_Digital/Gradient/ME_Gradient_Green_RGB.svg` |
| Stampa | `02_Print/` (CMYK) |

## Icona app

- Segno bianco su fondo sfumato, più chiaro in alto e più scuro in basso: `#16301F` → `#011606`.
- Angoli al 24,7% del lato.
- Maskable (Android): fondo pieno fino ai bordi, segno dentro un cerchio di raggio 40% del lato.
- iPhone: fondo pieno senza trasparenza, gli angoli li arrotonda il telefono.
- In MaestroWeb si rigenera con `npm run gen:logo`; cambiando un'immagine si alza `BRAND_ASSET_VERSION`.

## Colori del marchio

| Nome | HEX |
|---|---|
| Smeraldo | `#006E3A` |
| Verde vivo | `#00DE00` |
| Lime | `#92F400` |
| Grafite | `#16221D` |
| Nero / Bianco | `#000000` / `#FFFFFF` |

Sfumatura: `#A9F73D` → `#00DE00` (43,5%) → `#498379`. Valgono HEX e RGB; in stampa verde vivo e lime
escono dalla quadricromia e vogliono una prova colore.

## Prodotti

| Prodotto | Colore guida | Dove sono i valori |
|---|---|---|
| MaestroWeb | verde del marchio | `src/app/globals.css`, `src/lib/theme-colors.ts` |
| Lead | blu, segno `#1262FF` | portale: `public/desktop/desktop.css`; app: `public/mobile180.css` |

- **MaestroWeb:** principale verde scuro vicino allo smeraldo sul chiaro (`#007A39`), verde vivo sullo scuro. Solo tema chiaro o scuro coi
  colori di Maestro, senza altre tinte da scegliere.
- **Lead:** principale `#0955EB` sul chiaro, `#83BAFF` sullo scuro.
- **Proposte ai clienti:** portano il marchio dell'azienda che vende (per esempio Bic Green). Il marchio
  Maestro non lo sostituisce. I colori sono uguali per tutte, blu di Lead; Bic Green tiene i suoi.
- Capture e Field: valori non ancora raccolti. Leggerli dal loro codice, non dedurli.

## Caratteri

| Uso | Carattere |
|---|---|
| Titoli nei prodotti | Archivo |
| Testo nei prodotti | Instrument Sans |
| Comunicazione (presentazioni, social, stampa) | General Sans, da Fontshare, licenza ITF Free Font EULA |

I caratteri si servono dal progetto, mai da un servizio esterno. Raggio degli angoli: 0,75 rem.

## Menu laterale (portali con mouse)

Riferimento: `src/components/layout/app-shell.tsx` di MaestroWeb. Chiuso: 64 px, solo pittogramma 48×32.
Aperto: 256 px, logo intero alto 32 px. Lo scambio non sposta le voci. Senza mouse il logo è largo 200 px.
