import { posterUrl } from '../api/plex.js';

export default function Poster({ movie, phase }) {
  if (!movie) return null;

  return (
    <div className={`poster poster--${phase}`}>
      <div className="poster__title-top">{movie.title}</div>
      <img
        className="poster__img"
        src={posterUrl(movie.thumb)}
        alt={movie.title}
        draggable={false}
      />
      <div className="poster__title">{movie.title}</div>
      {movie.year && <div className="poster__year">{movie.year}</div>}
    </div>
  );
}
