import { useState, useRef, useCallback, useEffect } from 'react';
import PlayerButton, { STATES } from './PlayerButton.jsx';
import Poster from './Poster.jsx';
import TimerRing from './TimerRing.jsx';
import { GAME_CONFIG, getVotesNeeded } from '../config.js';

const PHASES = {
  READY: 'ready',
  COUNTDOWN: 'countdown',
  PLAYING: 'playing',
  NO_MATCH: 'no_match',
};

function getMovieDuration(index) {
  for (const t of GAME_CONFIG.timings) {
    if (index < t.upTo) return t.duration;
  }
  return 3000;
}

/**
 * Layout dinamico: divide i giocatori in "top" (ruotati 180°) e "bottom".
 * 2 → 1 top, 1 bottom
 * 3 → 1 top, 2 bottom
 * 4 → 2 top, 2 bottom
 * 5 → 2 top, 3 bottom
 * 6 → 3 top, 3 bottom
 */
function splitPlayers(players) {
  const n = players.length;
  const topCount = Math.floor(n / 2);
  return {
    top: players.slice(0, topCount),
    bottom: players.slice(topCount),
  };
}

export default function GameScreen({ players, movies, onWinner, onNoMatch, onHome }) {
  const [phase, setPhase] = useState(PHASES.READY);
  const [countdown, setCountdown] = useState(3);
  const [movieIndex, setMovieIndex] = useState(0);
  const [posterPhase, setPosterPhase] = useState('enter');
  const [playerStates, setPlayerStates] = useState(() =>
    Object.fromEntries(players.map((p) => [p.id, STATES.EMPTY]))
  );
  const [votesThisMovie, setVotesThisMovie] = useState(new Set());

  const repositionTimers = useRef({});
  const timerKey = useRef(0);
  const votesNeeded = getVotesNeeded(players.length);

  const currentMovie = movies[movieIndex];
  const duration = getMovieDuration(movieIndex);

  const { top, bottom } = splitPlayers(players);

  // --- READY phase: wait for all fingers ---
  const holdingCount = Object.values(playerStates).filter((s) => s === STATES.HOLDING).length;

  useEffect(() => {
    if (phase === PHASES.READY && holdingCount === players.length) {
      setPhase(PHASES.COUNTDOWN);
      setCountdown(3);
    }
  }, [phase, holdingCount, players.length]);

  // --- COUNTDOWN ---
  useEffect(() => {
    if (phase !== PHASES.COUNTDOWN) return;
    if (countdown <= 0) {
      setPhase(PHASES.PLAYING);
      setPosterPhase('enter');
      timerKey.current += 1;
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  // --- Check votes ---
  useEffect(() => {
    if (phase !== PHASES.PLAYING) return;
    if (votesThisMovie.size >= votesNeeded) {
      const voterPlayers = players.filter((p) => votesThisMovie.has(p.id));
      onWinner(currentMovie, voterPlayers);
    }
  }, [votesThisMovie, phase, votesNeeded]);

  // --- Handle vote below threshold: reposition ---
  const startRepositionTimer = useCallback((playerId) => {
    clearTimeout(repositionTimers.current[playerId]);
    repositionTimers.current[playerId] = setTimeout(() => {
      setPlayerStates((prev) => {
        if (prev[playerId] === STATES.REPOSITION) {
          return { ...prev, [playerId]: STATES.EMPTY };
        }
        return prev;
      });
    }, GAME_CONFIG.repositionTimeout);
  }, []);

  // --- Next movie ---
  const advanceMovie = useCallback(() => {
    const nextIndex = movieIndex + 1;
    if (nextIndex >= movies.length) {
      setPhase(PHASES.NO_MATCH);
      return;
    }

    setPosterPhase('exit');
    setTimeout(() => {
      setMovieIndex(nextIndex);
      setVotesThisMovie(new Set());
      setPosterPhase('enter');
      timerKey.current += 1;

      setPlayerStates((prev) => {
        const next = { ...prev };
        for (const id of Object.keys(next)) {
          if (next[id] === STATES.VOTED || next[id] === STATES.REPOSITION) {
            next[id] = STATES.EMPTY;
          }
        }
        return next;
      });
    }, 400);
  }, [movieIndex, movies.length]);

  // --- Pointer handlers ---
  const handleHold = useCallback((playerId) => {
    setPlayerStates((prev) => ({ ...prev, [playerId]: STATES.HOLDING }));
    clearTimeout(repositionTimers.current[playerId]);
  }, []);

  const handleRelease = useCallback((playerId) => {
    setPlayerStates((prev) => {
      if (phase === PHASES.READY || phase === PHASES.COUNTDOWN) {
        return { ...prev, [playerId]: STATES.EMPTY };
      }

      if (phase === PHASES.PLAYING && prev[playerId] === STATES.HOLDING) {
        setVotesThisMovie((votes) => {
          const newVotes = new Set(votes);
          newVotes.add(playerId);

          setTimeout(() => {
            setVotesThisMovie((currentVotes) => {
              if (currentVotes.size < votesNeeded && currentVotes.has(playerId)) {
                setPlayerStates((ps) => {
                  if (ps[playerId] === STATES.VOTED) {
                    startRepositionTimer(playerId);
                    return { ...ps, [playerId]: STATES.REPOSITION };
                  }
                  return ps;
                });
              }
              return currentVotes;
            });
          }, 500);

          return newVotes;
        });
        return { ...prev, [playerId]: STATES.VOTED };
      }

      return { ...prev, [playerId]: STATES.EMPTY };
    });
  }, [phase, startRepositionTimer, votesNeeded]);

  // --- Timer complete ---
  const handleTimerComplete = useCallback(() => {
    if (phase === PHASES.PLAYING) {
      advanceMovie();
    }
  }, [phase, advanceMovie]);

  // --- Render ---
  return (
    <div className="game-screen">
      {/* Top players — rotated 180° */}
      <div className="game-screen__top">
        {top.map((p) => (
          <PlayerButton
            key={p.id}
            player={p}
            gameActive={phase === PHASES.PLAYING}
            onHold={handleHold}
            onRelease={handleRelease}
            rotated={true}
            state={playerStates[p.id]}
          />
        ))}
      </div>

      {/* Center area */}
      <div className="game-screen__center">
        {phase === PHASES.READY && (
          <div className="game-screen__ready">
            <div className="game-screen__ready-text">Tutti pronti?</div>
            <div className="game-screen__ready-sub">
              Mettete il dito sul vostro bottone!
            </div>
            <div className="game-screen__ready-dots">
              {players.map((p) => (
                <span
                  key={p.id}
                  className={`game-screen__dot ${
                    playerStates[p.id] === STATES.HOLDING ? 'game-screen__dot--active' : ''
                  }`}
                  style={{ background: playerStates[p.id] === STATES.HOLDING ? p.color : 'transparent', borderColor: p.color }}
                >
                  {p.emoji}
                </span>
              ))}
            </div>
          </div>
        )}

        {phase === PHASES.COUNTDOWN && (
          <div className="game-screen__countdown">
            <div className="game-screen__countdown-number" key={countdown}>
              {countdown === 0 ? 'VIA!' : countdown}
            </div>
          </div>
        )}

        {phase === PHASES.PLAYING && currentMovie && (
          <div className="game-screen__movie">
            <div className="game-screen__timer-wrap">
              <TimerRing
                key={timerKey.current}
                duration={duration}
                running={posterPhase === 'enter'}
                onComplete={handleTimerComplete}
              />
              <div className="game-screen__poster-inner">
                <Poster movie={currentMovie} phase={posterPhase} />
              </div>
            </div>
            <div className="game-screen__progress">
              {movieIndex + 1} / {movies.length}
            </div>
          </div>
        )}

        {phase === PHASES.NO_MATCH && (
          <div className="game-screen__no-match">
            <div className="game-screen__no-match-emoji">😅</div>
            <div className="game-screen__no-match-text">Nessun accordo!</div>
            <button className="game-screen__retry-btn" onClick={onHome}>
              Riprova
            </button>
          </div>
        )}
      </div>

      {/* Bottom players */}
      <div className="game-screen__bottom">
        {bottom.map((p) => (
          <PlayerButton
            key={p.id}
            player={p}
            gameActive={phase === PHASES.PLAYING}
            onHold={handleHold}
            onRelease={handleRelease}
            rotated={false}
            state={playerStates[p.id]}
          />
        ))}
      </div>
    </div>
  );
}
