import { useState, useCallback } from 'react';
import HomeScreen from './components/HomeScreen.jsx';
import GameScreen from './components/GameScreen.jsx';
import WinnerScreen from './components/WinnerScreen.jsx';
import RandomPickerScreen from './components/RandomPickerScreen.jsx';
import { usePlex, addToHistory } from './hooks/usePlex.js';
import { ALL_PLAYERS, DEFAULT_PLAYER_COUNT } from './config.js';

function loadSavedPlayerCount() {
  try {
    const n = parseInt(localStorage.getItem('mp_playerCount'), 10);
    if (n >= 2 && n <= 6) return n;
  } catch {}
  return DEFAULT_PLAYER_COUNT;
}

const SCREENS = {
  HOME: 'home',
  GAME: 'game',
  WINNER: 'winner',
  RANDOM: 'random',
};

export default function App() {
  const [screen, setScreen] = useState(SCREENS.HOME);
  const [playerCount, setPlayerCount] = useState(loadSavedPlayerCount);
  const [players, setPlayers] = useState(() => ALL_PLAYERS.slice(0, loadSavedPlayerCount()));
  const [roundMovies, setRoundMovies] = useState([]);
  const [winnerMovie, setWinnerMovie] = useState(null);
  const [winnerVoters, setWinnerVoters] = useState([]);

  const { allMovies, libraries, libraryKey, setLibraryKey, loading, error, getRoundMovies } = usePlex();

  const handlePlayerCountChange = useCallback((count) => {
    setPlayerCount(count);
    localStorage.setItem('mp_playerCount', String(count));
    setPlayers((prev) => {
      const result = [];
      for (let i = 0; i < count; i++) {
        result.push(prev[i] || ALL_PLAYERS[i]);
      }
      return result;
    });
  }, []);

  const handleStart = useCallback(() => {
    const movies = getRoundMovies();
    if (movies.length === 0) return;
    setRoundMovies(movies);
    setScreen(SCREENS.GAME);
  }, [getRoundMovies]);

  const handleStartRandom = useCallback(() => {
    const movies = getRoundMovies();
    if (movies.length === 0) return;
    setRoundMovies(movies);
    setScreen(SCREENS.RANDOM);
  }, [getRoundMovies]);

  const handleWinner = useCallback((movie, voters) => {
    addToHistory(movie.ratingKey);
    setWinnerMovie(movie);
    setWinnerVoters(voters);
    setScreen(SCREENS.WINNER);
  }, []);

  const handleRandomPick = useCallback((movie) => {
    addToHistory(movie.ratingKey);
    setWinnerMovie(movie);
    setWinnerVoters([]);
    setScreen(SCREENS.WINNER);
  }, []);

  const handlePlayAgain = useCallback(() => {
    const movies = getRoundMovies();
    setRoundMovies(movies);
    setWinnerMovie(null);
    setWinnerVoters([]);
    setScreen(SCREENS.GAME);
  }, [getRoundMovies]);

  const handleHome = useCallback(() => {
    setScreen(SCREENS.HOME);
    setWinnerMovie(null);
    setWinnerVoters([]);
  }, []);

  return (
    <div className="app">
      {screen === SCREENS.HOME && (
        <HomeScreen
          players={players}
          playerCount={playerCount}
          onPlayerCountChange={handlePlayerCountChange}
          onUpdatePlayers={setPlayers}
          onStart={handleStart}
          onStartRandom={handleStartRandom}
          libraries={libraries}
          libraryKey={libraryKey}
          onSelectLibrary={setLibraryKey}
          loading={loading}
          error={error}
          movieCount={allMovies.length}
        />
      )}

      {screen === SCREENS.GAME && (
        <GameScreen
          key={Date.now()}
          players={players}
          movies={roundMovies}
          onWinner={handleWinner}
          onNoMatch={handleHome}
          onHome={handleHome}
        />
      )}

      {screen === SCREENS.RANDOM && (
        <RandomPickerScreen
          movies={roundMovies}
          onPick={handleRandomPick}
          onHome={handleHome}
        />
      )}

      {screen === SCREENS.WINNER && (
        <WinnerScreen
          movie={winnerMovie}
          voters={winnerVoters}
          onPlayAgain={handlePlayAgain}
          onHome={handleHome}
        />
      )}
    </div>
  );
}
