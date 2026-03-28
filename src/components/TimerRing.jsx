import { useEffect, useState } from 'react';

const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function TimerRing({ duration, running, onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!running) {
      setProgress(0);
      return;
    }

    const start = performance.now();
    let raf;

    function tick(now) {
      const elapsed = now - start;
      const p = Math.min(elapsed / duration, 1);
      setProgress(p);

      if (p >= 1) {
        onComplete?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration, running, onComplete]);

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <svg className="timer-ring" viewBox="0 0 200 200">
      <circle
        className="timer-ring__bg"
        cx="100"
        cy="100"
        r={RADIUS}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="6"
      />
      <circle
        className="timer-ring__fg"
        cx="100"
        cy="100"
        r={RADIUS}
        fill="none"
        stroke="url(#timerGradient)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 100 100)"
      />
      <defs>
        <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF6B8A" />
          <stop offset="50%" stopColor="#4ECDC4" />
          <stop offset="100%" stopColor="#FFD93D" />
        </linearGradient>
      </defs>
    </svg>
  );
}
