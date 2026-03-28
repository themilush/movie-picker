import { useState, useEffect, useCallback } from 'react';
import { fetchLibraries, fetchMovies } from '../api/plex.js';
import { PLEX_CONFIG, GAME_CONFIG } from '../config.js';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem('mp_history') || '[]');
  } catch {
    return [];
  }
}

export function addToHistory(ratingKey) {
  const history = getHistory();
  history.push({ ratingKey, date: Date.now() });
  localStorage.setItem('mp_history', JSON.stringify(history));
}

export function usePlex() {
  const [allMovies, setAllMovies] = useState([]);
  const [libraries, setLibraries] = useState([]);
  const [libraryKey, setLibraryKey] = useState(PLEX_CONFIG.libraryKey);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLibraries()
      .then((libs) => {
        setLibraries(libs);
        const movieLibs = libs.filter((l) => l.type === 'movie');
        if (!libraryKey && movieLibs.length === 1) {
          setLibraryKey(movieLibs[0].key);
        }
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!libraryKey) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchMovies(libraryKey)
      .then((movies) => {
        setAllMovies(movies);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [libraryKey]);

  const getRoundMovies = useCallback(() => {
    const history = getHistory();
    const seenKeys = new Set(history.map((h) => h.ratingKey));

    const unseen = [];
    const seen = [];
    allMovies.forEach((m) => {
      if (seenKeys.has(m.ratingKey)) {
        seen.push(m);
      } else {
        unseen.push(m);
      }
    });

    const pool = [...shuffle(unseen), ...shuffle(seen)];
    return pool.slice(0, GAME_CONFIG.moviesPerRound);
  }, [allMovies]);

  return { allMovies, libraries, libraryKey, setLibraryKey, loading, error, getRoundMovies };
}
