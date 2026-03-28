# 🎬 Movie Picker — Plex Family Game App

## Panoramica

App web per 3 bambine (4, 9 e 11 anni) che scelgono insieme un film/cartone da guardare. I titoli e i poster vengono pescati dalla libreria Plex di famiglia. Il telefono viene messo piatto sul tavolo e le 3 figlie interagiscono toccando lo schermo contemporaneamente.

**Usa la skill `frontend-design` per il design dell'interfaccia.** L'estetica deve essere playful/toy-like con atmosfera magica e cinematografica — NON generica. Il target sono bambine (la più piccola ha 4 anni: tutto deve essere ultra-intuitivo, visivo, con zero testo superfluo), quindi colori vivaci, animazioni divertenti, effetti "wow" (confetti, glow, particelle).

---

## Architettura

### Stack

- **Single-page React app** (Vite + React)
- **Nessun backend** — tutto client-side
- **Plex API** chiamata direttamente via token per titoli + poster
- **Hosting**: servita in LAN dal server Unraid "wakanda" (Docker container con nginx o serve statico)
- **Target device**: smartphone (portrait), appoggiato piatto su un tavolo, visto da 3 angolazioni diverse

### Struttura file suggerita

```
movie-picker/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── config.js              # Plex token, IP, libreria
│   ├── api/
│   │   └── plex.js            # Fetch film da Plex API
│   ├── components/
│   │   ├── HomeScreen.jsx     # Menu iniziale
│   │   ├── GameScreen.jsx     # Il gioco principale
│   │   ├── WinnerScreen.jsx   # Schermata vittoria
│   │   ├── Poster.jsx         # Componente poster film
│   │   ├── PlayerButton.jsx   # Bottone voto giocatrice
│   │   ├── TimerRing.jsx      # Timer visivo circolare
│   │   └── Confetti.jsx       # Effetto confetti vittoria
│   ├── hooks/
│   │   └── usePlex.js         # Hook per fetch + cache film
│   └── styles/
│       └── globals.css
└── Dockerfile                 # Per deploy su Unraid
```

---

## Connessione Plex

### API Plex da usare

```
GET http://{PLEX_IP}:32400/library/sections
Headers: X-Plex-Token: {TOKEN}
```

→ Per ottenere la lista delle librerie e il loro `key` (ID numerico).

```
GET http://{PLEX_IP}:32400/library/sections/{LIBRARY_KEY}/all
Headers: X-Plex-Token: {TOKEN}
```

→ Per ottenere tutti i film/cartoni della libreria selezionata.

### Dati da estrarre per ogni titolo

- `title` — titolo del film
- `year` — anno
- `thumb` — path relativo del poster (es. `/library/metadata/12345/thumb/1234567890`)
- `rating` — voto (opzionale, per filtri futuri)
- `duration` — durata in ms (opzionale, per filtri futuri)
- `addedAt` — data aggiunta (opzionale, per ordinamento)

### URL poster completo

```
http://{PLEX_IP}:32400{thumb}?X-Plex-Token={TOKEN}
```

### Configurazione

Creare un file `config.js` con:

```js
export const PLEX_CONFIG = {
  ip: '192.168.1.XXX',    // IP del server Plex (Unraid)
  port: 32400,
  token: 'XXXXXXXXXXXX',  // Token Plex
  libraryKey: '1',         // ID della libreria "Cartoni" / "Film Bambine"
};
```

### Gestione 500+ titoli

La libreria ha più di 500 film. L'app deve:

1. Fetchare tutti i titoli all'avvio e metterli in cache (state React)
2. Ad ogni partita, fare uno **shuffle random** e prenderne un subset (es. 30-50 titoli) per non rendere il gioco infinito
3. Tenere traccia in `localStorage` dei film già scelti nelle partite precedenti per deprioritizzarli (non escluderli, ma metterli in fondo)

---

## Game Design — Modalità "Tavolo"

### Concept

Il telefono è appoggiato piatto al centro del tavolo. 3 bambine siedono attorno. Ogni figlia ha la sua zona-tap sullo schermo, orientata verso di lei.

### Layout di gioco (portrait)

```
┌──────────────────────┐
│   [BTN Figlia 1]     │  ← ruotato 180° (leggibile da chi siede di fronte)
│      (rosa)          │
│                      │
│                      │
│    ┌────────────┐    │
│    │            │    │
│    │   POSTER   │    │
│    │   GRANDE   │    │
│    │            │    │
│    └────────────┘    │
│                      │
│                      │
│ [BTN 2]    [BTN 3]  │  ← in basso, ai lati, leggibili normalmente
│ (verde)    (giallo)  │
└──────────────────────┘
```

### Meccanica di gioco — "Tieni e Rilascia"

La meccanica principale è **hold-and-release**: le 3 figlie tengono il dito premuto sul proprio bottone per tutta la durata del gioco. Quando vedono un film che gli piace, **rilasciano il dito** per votarlo. Questo le tiene fisicamente coinvolte in ogni istante e rende il rilascio un gesto decisionale.

#### Flusso di gioco

1. **Schermata "Pronte?"**: 3 zone colorate con istruzioni "Metti il dito qui". Il gioco NON parte finché tutti e 3 i bottoni non sono premuti contemporaneamente.
2. **Countdown**: quando 3 dita sono rilevate → countdown visivo 3... 2... 1... VIA! (con animazione grande al centro)
3. **Gioco attivo**: i film appaiono uno alla volta al centro con poster grande
4. **Timer**: ogni film resta visibile per ~4-5 secondi, con timer visivo (ring SVG attorno al poster che si scarica)
5. **Voto = rilascio del dito**: quando una figlia vede un film che vuole, **toglie il dito** dal suo bottone
6. **Vincita**: se **2 su 3** rilasciano durante lo stesso film → il film VINCE
7. **Voto singolo (1 su 3)**: non basta. Il bottone mostra un feedback "💛 solo tu!" e la figlia deve **rimettere il dito** per continuare a giocare. I poster continuano a scorrere.
8. **Film ignorato**: se nessuna rilascia, il film scorre via e arriva il prossimo
9. **Tutti i film finiti senza vincitore**: schermata "Nessun accordo! 😅" con "Riprova"
10. **Vittoria**: schermata esplosiva con confetti, poster grande, titolo e pulsante "Guarda su Plex"

#### Stati dei bottoni

Ogni bottone ha 4 stati visivi distinti:

| Stato                   | Aspetto                                       | Significato                       |
| ----------------------- | --------------------------------------------- | --------------------------------- |
| **Vuoto**               | Outline tratteggiato, emoji + "Metti il dito" | In attesa del dito                |
| **Premuto (holding)**   | Pieno, glow pulsante, leggero "respiro"       | Dito premuto, pronta a giocare    |
| **Rilasciato (votato)** | Flash luminoso + "✓ SÌ!"                      | Ha votato questo film             |
| **Da riposizionare**    | Lampeggio gentile + "Rimetti il dito"         | Ha votato da sola, deve ripremere |

#### Gestione multi-touch critica

- Usare **Pointer Events API** (`onPointerDown`, `onPointerUp`, `onPointerLeave`, `onPointerCancel`)
- Ogni bottone traccia il suo `pointerId` specifico per gestire 3 dita indipendenti
- `touch-action: none` su ogni bottone per prevenire scroll/zoom del browser
- Gestire `pointerleave` e `pointercancel` come rilascio (il dito è scivolato via)
- **NON usare `onClick`** — non supporta multi-touch affidabilmente
- Testare che il browser non interpreti 3 tocchi come gesture di zoom

#### Timing e velocità progressiva

| Film # | Durata visibile | Nota                                                 |
| ------ | --------------- | ---------------------------------------------------- |
| 1-8    | 5 secondi       | Riscaldamento, la bimba di 4 anni ha tempo di capire |
| 9-20   | 4 secondi       | Ritmo normale                                        |
| 21+    | 3 secondi       | Tensione! Bisogna essere veloci                      |

#### Edge case importanti

- **Una figlia toglie il dito per sbaglio**: mostrarle "Rimetti il dito!" con animazione. Se non lo rimette entro 3 secondi durante un film, contare come "non vota" per quel film (non come voto)
- **Due figlie tolgono il dito in momenti diversi durante lo stesso film**: entrambi i rilasci contano, anche se non simultanei. Finché il poster è visibile, qualsiasi rilascio = voto
- **La bimba di 4 anni non capisce**: il bottone deve essere GRANDE, con feedback visivo immediato e chiaro. L'emoji e il colore sono i segnali principali — poco testo
- **Dito sudato / schermo non responsivo**: il glow pulsante del bottone "holding" conferma alla bambina che il suo tocco è registrato

### Pulsante "Guarda su Plex"

Deep link per aprire il film direttamente in Plex:

```
plex://play?metadataKey=/library/metadata/{RATING_KEY}&server={SERVER_MACHINE_ID}
```

Oppure via web:

```
http://{PLEX_IP}:32400/web/index.html#!/server/{SERVER_MACHINE_ID}/details?key=/library/metadata/{RATING_KEY}
```

### Dettagli UX importanti

- **Bottone Figlia 1 in alto RUOTATO 180°**: chi siede dall'altra parte del tavolo lo legge dritto. Il testo, l'emoji e il feedback sono tutti upside-down dal punto di vista di chi tiene il telefono in mano, ma dritti per chi siede di fronte
- **I poster Plex sono immagini verticali** (aspect ratio ~2:3) → leggibili da qualsiasi angolazione perché sono immagini, non testo
- **Feedback continuo**: il glow pulsante sui bottoni "holding" tiene il gioco visivamente vivo anche tra un film e l'altro
- **Accessibilità per la bimba di 4 anni**: bottoni molto grandi, zero testo essenziale (solo emoji + colore), feedback tattile immediato. Il suo bottone può essere quello in basso (più comodo da raggiungere per mani piccole)
- **Previeni zoom/scroll accidentale**: CSS `touch-action: none; user-select: none; -webkit-user-select: none;` su tutto il body e sui bottoni. `overscroll-behavior: none` sul container

### Personalizzazione giocatrici

Nella schermata iniziale o in un pannello settings:

- Possibilità di cambiare i nomi delle 3 figlie (salvati in `localStorage`)
- Possibilità di cambiare emoji associata
- Colori fissi: Rosa (#FF6B8A), Verde (#4ECDC4), Giallo (#FFD93D)

---

## Design & Estetica

**LEGGI E SEGUI la skill `frontend-design`.**

### Direzione estetica

- **Tone**: playful, magico, cinematografico — come un'app per bambini fatta da un designer serio
- **Theme**: accenti neon/candy vivaci
- **Tipografia**: font rotondi e giocosi (Fredoka, Nunito, Baloo 2 o simili da Google Fonts). NO font generici (Inter, Roboto, Arial)
- **Animazioni**: 
  - Poster che entra: scale-up con bounce (cubic-bezier overshoot)
  - Poster che esce: scale-down + fade + slide-down
  - Voto: bottone che pulsa + glow + emoji che fa "pop"
  - Vittoria: confetti che piovono, poster che pulsa, testo dorato con text-shadow glow
  - Timer: ring SVG che si scarica progressivamente con gradiente colorato
- **Backgrounds**: gradiente radiale scuro con texture sottile (grain o pattern geometrico leggero)
- **Poster**: bordo arrotondato, ombra drammatica (box-shadow colorata basata sul colore dominante del poster se possibile, altrimenti bianca/soft)

### Cosa NON fare

- Niente UI generica/corporate
- Niente bianco su bianco
- Niente font noiosi
- Niente animazioni piatte — ogni transizione deve avere personalità

---

## Funzionalità Extra (Fase 2)

Queste NON sono prioritarie ma vanno previste nell'architettura:

1. **Storico film scelti**: salvare in `localStorage` i film già votati con data, per non proporli sempre
2. **Filtro pre-partita**: prima di iniziare, poter scegliere "Solo cartoni animati", "Solo film corti (< 90min)", "Solo aggiunti di recente"
3. **Modalità rivincita**: se una figlia protesta, pulsante per rigiocare con gli stessi film escluso il vincitore
4. **Suoni**: suono tap, suono vittoria, countdown tick (opzionale, con mute toggle)
5. **Selezione libreria**: all'avvio, se ci sono più librerie Plex, mostrare un selettore
6. **Animazione "roulette" pre-partita**: prima che inizi il gioco, un'animazione veloce di poster che scorrono come una slot machine per creare hype

---

## Deploy su Unraid

### Dockerfile

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

### Docker Compose (per Unraid)

```yaml
version: '3'
services:
  movie-picker:
    build: .
    ports:
      - "8085:80"
    restart: unless-stopped
```

Accessibile poi da qualsiasi device in LAN su `http://wakanda:8085`

---

## Checklist di validazione

Prima di considerare l'app completa, verificare:

- [ ] I poster si caricano da Plex senza errori CORS (potrebbe servire un proxy o configurazione Plex)
- [ ] Multi-touch funziona: 3 dita premute contemporaneamente sui 3 bottoni
- [ ] Il "hold" registra correttamente 3 pointer indipendenti (testare con 3 dita vere, non con DevTools)
- [ ] Il rilascio del dito viene rilevato come voto e non come gesture del browser (no zoom, no scroll)
- [ ] `touch-action: none` e `overscroll-behavior: none` attivi — nessun comportamento browser indesiderato
- [ ] Lo stato "rimetti il dito" funziona: dopo un voto singolo, la figlia può ripremere e continuare
- [ ] Il gioco NON parte finché tutte e 3 le dita non sono premute
- [ ] Il bottone in alto è effettivamente leggibile capovolto (ruotato 180°)
- [ ] Con 500+ film il fetch iniziale non blocca la UI (loading state)
- [ ] localStorage persiste nomi giocatrici e storico
- [ ] L'animazione di vittoria è "wow" — confetti, glow, suono
- [ ] Funziona su Chrome Android e Safari iOS
- [ ] Il gioco è giocabile in massimo 2-3 minuti (30-50 film per round)
- [ ] Deep link Plex apre effettivamente il film
- [ ] La bimba di 4 anni riesce a giocare senza aiuto (bottoni abbastanza grandi, feedback chiaro)

---

## Note CORS Plex

Le chiamate dirette dal browser a Plex possono avere problemi CORS. Soluzioni possibili in ordine di preferenza:

1. **Plex spesso accetta richieste con token** — testare prima
2. **Nginx reverse proxy su Unraid** che fa da passthrough aggiungendo gli header CORS
3. **Piccolo server Express** che proxya le chiamate Plex (ultimo resort, complica lo stack)

Testare subito all'inizio del progetto — è un potenziale blocker.
