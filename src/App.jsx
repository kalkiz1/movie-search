
import { useState } from "react";
import MovieCard from "./MovieCard.jsx";
import "./index.css";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  async function fetchMovies(searchQuery) {
    if (status === "loading") return;

    if (!searchQuery.trim()) {
      setMovies([]);
      setStatus("error");
      setError("Введите название фильма");
      return;
    }

    setStatus("loading");
    setError(null);
    setMovies([]);

    try {
      if (!API_KEY) {
        throw new Error("Не указан API-ключ");
      }

      const response = await fetch(
        `https://www.omdbapi.com/?s=${encodeURIComponent(
          searchQuery.trim()
        )}&apikey=${API_KEY}`
      );

      if (!response.ok) {
        throw new Error("Ошибка HTTP: " + response.status);
      }

      const data = await response.json();

      if (data.Error) {
        if (data.Error === "Movie not found!") {
          setMovies([]);
          setStatus("success");
          return;
        }

        throw new Error(data.Error);
      }

      setMovies(data.Search || []);
      setStatus("success");
    } catch (err) {
      setMovies([]);
      setStatus("error");
      setError(err.message);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    fetchMovies(query);
  }

  return (
    <main className="container">
      <header className="header">
        <h1>Поиск фильмов</h1>
        <p>Найдите любимые фильмы и сериалы</p>
      </header>

      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Введите название фильма..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <button disabled={status === "loading"}>
          {status === "loading" ? "Поиск..." : "Найти"}
        </button>
      </form>

      {status === "idle" && (
        <p className="message">
          Введите название фильма и нажмите «Найти».
        </p>
      )}

      {status === "loading" && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Загрузка...</p>
        </div>
      )}

      {status === "error" && (
        <p className="error">Ошибка: {error}</p>
      )}

      {status === "success" && movies.length === 0 && (
        <p className="message">Ничего не найдено.</p>
      )}

      {status === "success" && movies.length > 0 && (
        <div className="movie-list">
          {movies.map((movie) => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default App;
