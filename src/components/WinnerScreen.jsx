import Confetti from './Confetti.jsx';
import { posterUrl, plexDeepLink } from '../api/plex.js';

export default function WinnerScreen({ movie, voters, onPlayAgain, onHome }) {
  if (!movie) return null;

  return (
    <div className="winner-screen">
      <Confetti />

      <div className="winner-screen__content">
        <div className="winner-screen__label">Abbiamo scelto!</div>

        <div className="winner-screen__poster-wrap">
          <img
            className="winner-screen__poster"
            src={posterUrl(movie.thumb)}
            alt={movie.title}
            draggable={false}
          />
        </div>

        <h2 className="winner-screen__title">{movie.title}</h2>
        {movie.year && <div className="winner-screen__year">{movie.year}</div>}

        {voters && voters.length > 0 && (
          <div className="winner-screen__voters">
            {voters.map((v) => (
              <span
                key={v.id}
                className="winner-screen__voter-badge"
                style={{ background: v.color }}
              >
                {v.emoji} {v.name}
              </span>
            ))}
          </div>
        )}

        <a
          className="winner-screen__plex-btn"
          href={plexDeepLink(movie.ratingKey)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Guarda su Plex
        </a>

        <div className="winner-screen__actions">
          <button className="winner-screen__btn" onClick={onPlayAgain}>
            Rigioca
          </button>
          <button className="winner-screen__btn winner-screen__btn--secondary" onClick={onHome}>
            Home
          </button>
        </div>
      </div>
    </div>
  );
}
