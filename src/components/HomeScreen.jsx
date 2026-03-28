import { useState, useEffect } from 'react';
import EmojiPicker from './EmojiPicker.jsx';
import { MIN_PLAYERS, MAX_PLAYERS } from '../config.js';

function loadPlayers() {
  try {
    const saved = JSON.parse(localStorage.getItem('mp_players'));
    if (saved && saved.length >= MIN_PLAYERS) return saved;
  } catch {}
  return null;
}

function savePlayers(players) {
  localStorage.setItem('mp_players', JSON.stringify(players));
}

export default function HomeScreen({
  players, playerCount, onPlayerCountChange, onUpdatePlayers,
  onStart, onStartRandom, libraries, libraryKey, onSelectLibrary,
  loading, error, movieCount,
}) {
  const [editing, setEditing] = useState(false);
  const [showLibraries, setShowLibraries] = useState(!libraryKey);
  const [names, setNames] = useState(players.map((p) => p.name));
  const [emojis, setEmojis] = useState(players.map((p) => p.emoji));
  const [emojiPickerFor, setEmojiPickerFor] = useState(null);

  useEffect(() => {
    const saved = loadPlayers();
    if (saved) {
      const sliced = saved.slice(0, playerCount);
      if (sliced.length === playerCount) {
        onUpdatePlayers(sliced);
        setNames(sliced.map((p) => p.name));
        setEmojis(sliced.map((p) => p.emoji));
      }
    }
  }, []);

  useEffect(() => {
    setNames(players.map((p) => p.name));
    setEmojis(players.map((p) => p.emoji));
  }, [playerCount]);

  const handleSave = () => {
    const updated = players.map((p, i) => ({
      ...p,
      name: names[i] || p.name,
      emoji: emojis[i] || p.emoji,
    }));
    savePlayers(updated);
    onUpdatePlayers(updated);
    setEditing(false);
  };

  const handleEmojiSelect = (emoji) => {
    if (emojiPickerFor !== null) {
      const newEmojis = [...emojis];
      newEmojis[emojiPickerFor] = emoji;
      setEmojis(newEmojis);
    }
    setEmojiPickerFor(null);
  };

  const movieLibraries = libraries.filter((l) => l.type === 'movie');
  const currentLibrary = libraries.find((l) => l.key === libraryKey);
  const canPlay = libraryKey && movieCount > 0 && !loading;

  return (
    <div className="home-screen">
      <div className="home-screen__header">
        <h1 className="home-screen__title">Movie Picker</h1>
        <div className="home-screen__subtitle">Scegliete un film insieme!</div>
      </div>

      {error && (
        <div className="home-screen__error">
          Errore connessione Plex: {error}
        </div>
      )}

      {showLibraries ? (
        <div className="home-screen__libraries">
          <div className="home-screen__label">Scegli la libreria:</div>
          <div className="home-screen__lib-list">
            {movieLibraries.map((lib) => (
              <button
                key={lib.key}
                className={`home-screen__lib-btn ${lib.key === libraryKey ? 'home-screen__lib-btn--active' : ''}`}
                onClick={() => {
                  onSelectLibrary(lib.key);
                  setShowLibraries(false);
                }}
              >
                {lib.title}
              </button>
            ))}
          </div>
        </div>
      ) : (
        currentLibrary && (
          <button className="home-screen__library-badge" onClick={() => setShowLibraries(true)}>
            {currentLibrary.title} ▾
          </button>
        )
      )}

      {/* Player count selector */}
      <div className="home-screen__count-selector">
        <button
          className="home-screen__count-btn"
          onClick={() => onPlayerCountChange(Math.max(MIN_PLAYERS, playerCount - 1))}
          disabled={playerCount <= MIN_PLAYERS}
        >
          −
        </button>
        <span className="home-screen__count-label">{playerCount} giocatori</span>
        <button
          className="home-screen__count-btn"
          onClick={() => onPlayerCountChange(Math.min(MAX_PLAYERS, playerCount + 1))}
          disabled={playerCount >= MAX_PLAYERS}
        >
          +
        </button>
      </div>

      <div className="home-screen__players">
        {players.map((p, i) => (
          <div key={p.id} className="home-screen__player" style={{ '--player-color': p.color }}>
            {editing ? (
              <button
                className="home-screen__emoji-btn"
                onClick={() => setEmojiPickerFor(emojiPickerFor === i ? null : i)}
              >
                {emojis[i]}
              </button>
            ) : (
              <span className="home-screen__player-emoji">{p.emoji}</span>
            )}
            {editing ? (
              <input
                className="home-screen__player-input"
                value={names[i]}
                onChange={(e) => {
                  const n = [...names];
                  n[i] = e.target.value;
                  setNames(n);
                }}
                maxLength={12}
              />
            ) : (
              <span className="home-screen__player-name">{p.name}</span>
            )}
          </div>
        ))}
        <button
          className="home-screen__edit-btn"
          onClick={editing ? handleSave : () => setEditing(true)}
        >
          {editing ? 'Salva' : 'Cambia nomi'}
        </button>
      </div>

      {emojiPickerFor !== null && (
        <EmojiPicker
          onSelect={handleEmojiSelect}
          onClose={() => setEmojiPickerFor(null)}
          playerColor={players[emojiPickerFor]?.color}
        />
      )}

      {loading ? (
        <div className="home-screen__loading">
          <div className="home-screen__spinner" />
          <div>Caricamento film...</div>
        </div>
      ) : (
        <>
          {movieCount > 0 && (
            <div className="home-screen__count">{movieCount} film pronti!</div>
          )}
          <div className="home-screen__actions">
            <button
              className="home-screen__play-btn"
              onClick={onStart}
              disabled={!canPlay}
            >
              Gioca!
            </button>
            <button
              className="home-screen__random-btn"
              onClick={onStartRandom}
              disabled={!canPlay}
            >
              🎰 Scegli per me
            </button>
          </div>
        </>
      )}
    </div>
  );
}
