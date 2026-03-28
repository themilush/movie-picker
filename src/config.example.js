export const PLEX_CONFIG = {
  ip: '192.168.1.XXX',    // IP del server Plex
  port: 32400,
  token: 'YOUR_PLEX_TOKEN', // Token Plex
  libraryKey: '1',          // ID della libreria film
};

export const ALL_PLAYERS = [
  { id: 1, name: 'Giocatore 1', emoji: '🦄', color: '#FF6B8A' },
  { id: 2, name: 'Giocatore 2', emoji: '🐸', color: '#4ECDC4' },
  { id: 3, name: 'Giocatore 3', emoji: '🌟', color: '#FFD93D' },
  { id: 4, name: 'Giocatore 4', emoji: '🦋', color: '#FF9F43' },
  { id: 5, name: 'Giocatore 5', emoji: '🐱', color: '#A55EEA' },
  { id: 6, name: 'Giocatore 6', emoji: '🌈', color: '#54A0FF' },
];

export const DEFAULT_PLAYER_COUNT = 3;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;

export function getVotesNeeded(playerCount) {
  // 2→2, 3→2, 4→3, 5→3, 6→4 (maggioranza reale)
  return Math.floor(playerCount / 2) + 1;
}

export const GAME_CONFIG = {
  moviesPerRound: 40,
  timings: [
    { upTo: 8, duration: 5000 },
    { upTo: 20, duration: 4000 },
    { upTo: Infinity, duration: 3000 },
  ],
  repositionTimeout: 3000,
};
