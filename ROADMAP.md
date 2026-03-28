# Movie Picker — Roadmap

## v1.1 — UX Poster & Leggibilità

- [ ] **Poster rotante per chi siede di fronte**: il poster al centro ruota lentamente (es. oscillazione 0° → 180° → 0°) oppure si mostra in due orientamenti alternati, così chi vede lo schermo capovolto riesce comunque a riconoscere la locandina
- [ ] **Titolo film duplicato e ruotato**: mostrare il titolo del film sia in basso (orientamento normale) che in alto ruotato 180°, leggibile da entrambi i lati del tavolo
- [ ] **Zoom poster su tap**: tocco rapido sul poster per ingrandirlo a schermo intero per qualche secondo (senza interrompere il gioco)

## v1.2 — Numero Giocatori Variabile (2–6)

- [ ] **Selettore giocatori nella home**: slider o bottoni +/− per scegliere quanti giocatori (minimo 2, massimo 6)
- [ ] **Layout dinamico dei bottoni**: disposizione automatica attorno allo schermo in base al numero di giocatori
  - 2 giocatori: uno in alto, uno in basso
  - 3 giocatori: uno in alto, due in basso (attuale)
  - 4 giocatori: due in alto (ruotati), due in basso
  - 5 giocatori: due in alto (ruotati), uno a sinistra (ruotato 90°), due in basso
  - 6 giocatori: tre in alto (ruotati), tre in basso
- [ ] **Soglia di voto dinamica**: maggioranza semplice (2/3, 2/4, 3/5, 3/6...) o configurabile
- [ ] **Colori extra**: aggiungere palette colori per giocatori 4–6 (es. Arancione #FF9F43, Viola #A55EEA, Azzurro #54A0FF)
- [ ] **Salvataggio preset giocatori**: memorizzare configurazioni diverse (es. "Solo le bimbe", "Tutta la famiglia", "Con i cugini")

## v1.3 — Modalità Singolo Giocatore (Random Picker)

- [ ] **Modalità "Scegli per me"**: un singolo utente avvia una roulette di poster che scorrono velocemente e rallentano fino a fermarsi su un film casuale
- [ ] **Animazione slot machine**: i poster scorrono verticalmente come una slot, con effetto di decelerazione e bounce finale
- [ ] **Filtri pre-roulette**: prima di girare, poter filtrare per genere, durata, anno, o "solo non visti"
- [ ] **Bottone "Gira di nuovo"**: se il film non piace, rigirare (con penalità comica tipo "Sei sicuro? 🤨" dopo 3 rigiri)

## v1.4 — Filtri & Categorie

- [ ] **Filtro pre-partita**: prima di iniziare il gioco, scegliere categoria
  - Solo cartoni animati
  - Solo film corti (< 90 min)
  - Solo aggiunti di recente (ultimo mese)
  - Solo non ancora visti (basato su storico localStorage)
- [ ] **Selezione multi-libreria**: poter pescare film da più librerie contemporaneamente
- [ ] **Tag personalizzati**: possibilità di taggare film come "preferiti", "già visto", "troppo pauroso"

## v1.5 — Audio & Feedback

- [ ] **Effetti sonori**: suono quando si preme il bottone, tick del timer, fanfara di vittoria, suono countdown
- [ ] **Toggle mute**: bottone per silenziare/attivare suoni
- [ ] **Vibrazione**: feedback aptico quando il dito viene rilevato e quando si vota (su dispositivi che lo supportano)
- [ ] **Musica di sottofondo**: musichetta leggera durante il gioco, configurabile on/off

## v1.6 — Storico & Statistiche

- [ ] **Storico film scelti**: pagina con lista dei film votati in passato, con data e chi ha votato
- [ ] **Statistiche giocatrici**: chi vota di più, chi è più d'accordo con chi, film preferiti per giocatrice
- [ ] **"Mai più questo"**: possibilità di bloccare un film dallo storico per non riproporlo mai
- [ ] **Modalità rivincita**: se una figlia protesta, rigiocare con gli stessi film escluso il vincitore

## v1.7 — Animazioni & Polish

- [ ] **Animazione roulette pre-partita**: prima che inizi il gioco, poster che scorrono velocemente come una slot machine per creare hype
- [ ] **Particelle e effetti**: particelle luminose attorno al poster durante il gioco, scie colorate quando si vota
- [ ] **Temi visivi**: possibilità di scegliere tema (Spazio, Principesse, Giungla, Oceano)
- [ ] **Animazione poster migliorata**: transizione 3D flip tra un poster e il successivo

## v1.8 — Funzionalità Avanzate

- [ ] **Deep link Plex migliorato**: rilevare automaticamente il `machineIdentifier` del server per generare deep link funzionanti al 100%
- [ ] **Avvio diretto da Plex**: bottone "Avvia riproduzione" che fa partire il film su un client Plex specifico (TV del salotto)
- [ ] **QR code post-vittoria**: mostrare un QR code con il link al film per chi vuole aprirlo sul proprio dispositivo
- [ ] **Sincronizzazione multi-dispositivo**: usare WebSocket o BroadcastChannel per giocare su più telefoni contemporaneamente (un telefono per giocatore)
- [ ] **Supporto tablet/landscape**: layout orizzontale per tablet appoggiato sul tavolo
