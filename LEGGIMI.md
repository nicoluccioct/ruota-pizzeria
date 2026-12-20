# Ruota · pizzeria a legna sotto l'Etna (sito dimostrativo)

Sito di una pizzeria **inventata** ad Adrano. Il momento dello scroll: **mentre scorri passa la serata**
(18:30 → 22:30). Ogni pizza sorge da dietro l'Etna alla sua ora (Margherita 19:00, Etna 20:00,
Bronte 21:00, Norma 22:00), gli ingredienti le volano intorno, poi attraversa il cielo e tramonta a
sinistra. Il cielo si scurisce, le finestre di Adrano si accendono, la lava brilla. Alla fine la terra
sale e si entra nel menu. Sotto: menu, impasto, ordine su WhatsApp, dove siamo e orari.

Idea partita dal video di Aman Singh (sito "HI-FIRE"): del video è ripreso solo il meccanismo
(pizza che gira su un palco bloccato), non nome, testi, foto o la trovata del vinile.

## Online

- Sito: https://nicoluccioct.github.io/ruota-pizzeria/
- Codice: https://github.com/nicoluccioct/ruota-pizzeria

Il sito è pubblicato con **GitHub Pages** (il servizio gratuito di GitHub che trasforma un repository
in un sito). Per aggiornarlo dopo una modifica, dalla cartella `pizzeria-scroll`:

```bash
git add .
git commit -m "descrivi cosa hai cambiato"
git push
```

Dopo circa un minuto il link mostra la versione nuova. Su GitHub non vanno gli originali delle immagini,
gli screenshot, il file per il cliente e `plan.md` (elenco in `.gitignore`).

## Come provarlo

Dalla cartella del progetto:

```bash
cd ~/Progetti/Strumenti-AI/"skill siti animati"/pizzeria-scroll
python3 -m http.server 8784
```

Poi apri http://localhost:8784 (serve internet per i caratteri e per Lenis).
Nell'app Claude c'è anche l'anteprima già pronta: si chiama **ruota** (`.claude/launch.json` in
`Strumenti-AI/scrolltide`).

Il doppio clic su `index.html` funziona quasi sempre, ma con il server è più sicuro.

## Il file per il cliente

`per-il-cliente/index.html` è tutto il sito in **un solo file** (2,5 MB): immagini, stile e script sono
dentro. Si manda così com'è (WhatsApp, email, chiavetta) e si apre col doppio clic. Con internet ha
caratteri e scroll morbido, senza funziona lo stesso con caratteri di sistema.

Non va modificato a mano: si rifà dal sito vero ogni volta che cambi qualcosa.

```bash
cd ~/Progetti/Strumenti-AI/"skill siti animati"/pizzeria-scroll
python3 strumenti/crea-file-cliente.py
```

## Il link per il cliente

Lo stesso file è anche una pagina di Claude: https://claude.ai/artifact/TqtHJXDYgow2eptKdniH6E
Nasce **privata** (la vedi solo tu): per mandarla al cliente aprila, premi **Condividi** in alto a destra
e crea il link pubblico. Se cambi il sito, rifai il file con lo script e chiedi a Claude di aggiornare la
pagina (slug `d960e8c1-7a88-44e8-89a8-b2191a70c727`): il link resta lo stesso.
Nella pagina i popup sono bloccati, quindi dopo "Invia" il modulo mostra un link **Apri WhatsApp**.

## Copia di sicurezza

`~/Progetti/Strumenti-AI/skill siti animati/pizzeria-scroll-copia-2026-12-20.zip` (tutto il progetto,
originali delle immagini compresi).

## Cosa cambiare (tutto in `js/config.js`)

- `whatsapp`: il numero (con 39 davanti, senza + e spazi). **Ora è di prova.**
- `indirizzo`, `telefonoVisibile`, `mappe`, `orari`, `orariRitiro`
- `palco`: le 4 pizze che sorgono (nome, ora, titolo, testo, ingredienti, prezzo, ingredienti volanti)
- `menu`: le 8 pizze del menu completo
- `datiDiProva: false` toglie tutti gli avvisi "di prova" (da fare solo con dati veri)

Colori e caratteri: in cima a `css/stile.css`, nel blocco `:root`.

## Come è fatto

| File | Cosa fa |
|---|---|
| `index.html` | struttura della pagina; il paesaggio (Etna, colline, tetti di Adrano) è disegnato in SVG qui |
| `css/stile.css` | stile, versione telefono, "riduci movimento" |
| `js/config.js` | tutti i dati |
| `js/scroll.js` | il motore: un solo ciclo per fotogramma + Lenis (scroll morbido) |
| `js/palco.js` | la scena: tempi scritti come "finestre" di scroll in cima al file |
| `js/sito.js` | menu, carrello, messaggio WhatsApp, orari, comparse, scritta finale |
| `img/pizze/`, `img/ingredienti/` | immagini generate (crediti in `CREDITI-FOTO.md`) |
| `per-il-cliente/index.html` | il file unico da mandare al cliente (creato da `strumenti/crea-file-cliente.py`) |
| `bozze/` | le tre bozze iniziali (A forno, B Etna = scelta, C tipografica) |
| `plan.md` | piano e stato delle fasi |

Per spostare un momento della scena (per esempio far sorgere prima una pizza) si cambiano i numeri
in `S = [...]` e le costanti `RISE`, `EXIT_A`, `EXIT_B`, `END` in cima a `js/palco.js`.

## Controlli fatti (20/12/2026)

```bash
node ../.claude/skills/scrolltide-ai-studio/scripts/scrollshot.mjs . shots/sito --stops 0,10,26,38,48,53,64,76,88,100 --reduced
```

Risultato: **nothing blocking** (nessun errore, nessuna immagine rotta, niente scroll di lato) su
computer, telefono e "riduci movimento". Provati a mano nel browser: aggiunta al carrello dal palco e
dal menu, contatore, avvisi del modulo (manca nome / manca indirizzo), messaggio WhatsApp composto.

## Prima di darlo a un cliente vero

- Foto vere delle sue pizze (quelle di ora sono generate) e ingredienti veri.
- Numero WhatsApp, indirizzo, orari e prezzi veri, poi `datiDiProva: false`.
- Allergeni nel menu (obbligatori per legge per i ristoranti).
- Il messaggio WhatsApp lo invia il cliente: non c'è nessun server dietro il modulo.
