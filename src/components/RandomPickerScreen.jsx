import { useState, useEffect, useRef, useCallback } from 'react';
import { posterUrl } from '../api/plex.js';

const PHASES = {
  IDLE: 'idle',
  SPINNING: 'spinning',
  SLOWING: 'slowing',
  PICKED: 'picked',
};

export default function RandomPickerScreen({ movies, onPick, onHome }) {
  const [phase, setPhase] = useState(PHASES.IDLE);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [rerollCount, setRerollCount] = useState(0);
  const intervalRef = useRef(null);
  const slowdownRef = useRef(null);

  const currentMovie = movies[currentIndex];

  const spin = useCallback(() => {
    setPhase(PHASES.SPINNING);
    setRerollCount((c) => c + 1);

    let speed = 60;
    let ticks = 0;
    const totalTicks = 25 + Math.floor(Math.random() * 15);

    function tick() {
      setCurrentIndex((i) => (i + 1) % movies.length);
      ticks++;

      if (ticks >= totalTicks) {
        setPhase(PHASES.PICKED);
        return;
      }

      // Slow down progressively in last 40%
      if (ticks > totalTicks * 0.6) {
        const progress = (ticks - totalTicks * 0.6) / (totalTicks * 0.4);
        speed = 60 + progress * 400;
      }

      slowdownRef.current = setTimeout(tick, speed);
    }

    clearTimeout(slowdownRef.current);
    tick();
  }, [movies.length]);

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      clearTimeout(slowdownRef.current);
    };
  }, []);

  const rerollMessages = [
    '',
    'Sicuro? 🤔',
    'Ancora?! 😅',
    'Dai, questo va bene! 🙄',
    'Ok, ultimo... 😤',
    'Non vale! 🫣',
  ];

  return (
    <div className="random-screen">
      <button className="random-screen__back" onClick={onHome}>
        ← Home
      </button>

      <div className="random-screen__title">Scegli per me!</div>

      <div className={`random-screen__slot ${phase === PHASES.SPINNING ? 'random-screen__slot--spinning' : ''} ${phase === PHASES.PICKED ? 'random-screen__slot--picked' : ''}`}>
        {currentMovie && (
          <>
            <img
              className="random-screen__poster"
              src={posterUrl(currentMovie.thumb)}
              alt={currentMovie.title}
              draggable={false}
            />
            {phase === PHASES.PICKED && (
              <div className="random-screen__picked-title">{currentMovie.title}</div>
            )}
          </>
        )}
      </div>

      {phase === PHASES.PICKED && rerollCount > 1 && rerollCount <= 6 && (
        <div className="random-screen__reroll-msg">
          {rerollMessages[Math.min(rerollCount - 1, rerollMessages.length - 1)]}
        </div>
      )}

      <div className="random-screen__actions">
        {phase === PHASES.IDLE && (
          <button className="random-screen__spin-btn" onClick={spin}>
            🎰 Gira!
          </button>
        )}

        {phase === PHASES.SPINNING && (
          <div className="random-screen__spinning-text">...</div>
        )}

        {phase === PHASES.PICKED && (
          <>
            <button
              className="random-screen__accept-btn"
              onClick={() => onPick(currentMovie)}
            >
              Questo! 🎉
            </button>
            <button className="random-screen__respin-btn" onClick={spin}>
              Gira ancora 🎰
            </button>
          </>
        )}
      </div>
    </div>
  );
}
