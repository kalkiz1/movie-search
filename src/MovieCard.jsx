
import { useState } from "react";

function MovieCard({ movie }) {
  const [imageError, setImageError] = useState(false);

  const hasPoster =
    movie.Poster &&
    movie.Poster !== "N/A" &&
    !imageError;

  return (
    <article className="movie-card">
      {hasPoster ? (
        <img
          className="poster"
          src={movie.Poster}
          alt={movie.Title}
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="poster-placeholder">
          Нет постера
        </div>
      )}

      <div className="movie-info">
        <h3>{movie.Title}</h3>
        <p>Год: {movie.Year}</p>
        <span className="movie-type">
          {movie.Type}
        </span>
      </div>
    </article>
  );
}

export default MovieCard;
