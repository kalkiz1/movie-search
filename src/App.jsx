
import { useState } from "react";
import MovieCard from "./MovieCard.jsx";
import "./index.css";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [activeQuery, setActiveQuery] = useState("");

  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");

  async function fetchMovies(searchQuery, pageNumber = 1) {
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
        )}&page=${pageNumber}&apikey=${API_KEY}`
      );

      if (!response.ok) {
        throw new Error("Ошибка HTTP: " + response.status);
      }

      const data = await response.json();

      if (data.Error) {
        if (data.Error === "Movie not found!") {
          setMovies([]);
          setTotalResults(0);
          setStatus("success");
          return;
        }

        throw new Error(data.Error);
      }

      setMovies(data.Search || []);
      setTotalResults(Number(data.totalResults) || 0);
      setPage(pageNumber);
      setActiveQuery(searchQuery.trim());
      setStatus("success");
    } catch (err) {
      setMovies([]);
      setStatus("error");
      setError(err.message);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    fetchMovies(query, 1);
  }

  const totalPages = Math.min(
    100,
    Math.ceil(totalResults / 10)
  );

  const filteredMovies = movies.filter((movie) => {
    const year = parseInt(movie.Year, 10);

    return (
      (!yearFrom || year >= Number(yearFrom)) &&
      (!yearTo || year <= Number(yearTo))
    );
  });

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

      <div className="year-filters">
        <input
          type="number"
          placeholder="Год от"
          value={yearFrom}
          onChange={(e) => setYearFrom(e.target.value)}
        />

        <input
          type="number"
          placeholder="Год до"
          value={yearTo}
          onChange={(e) => setYearTo(e.target.value)}
        />

        <button
          onClick={() => {
            setYearFrom("");
            setYearTo("");
          }}
        >
          Сбросить
        </button>
      </div>

      {status === "idle" && (
        <p className="message">
          Введите название фильма и нажмите «Найти».
        </p>
      )}

      {status === "loading" && (
        <div className="loading">
          <div className="spinner" />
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
        <>
          <p className="results-count">
            Найдено: {totalResults} · На странице:{" "}
            {filteredMovies.length}
          </p>

          {filteredMovies.length === 0 && (
            <p className="message">
              На этой странице нет фильмов выбранных годов.
            </p>
          )}

          <div className="movie-list">
            {filteredMovies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
              />
            ))}
          </div>

          <div className="pagination">
            <button
              disabled={page <= 1}
              onClick={() =>
                fetchMovies(activeQuery, page - 1)
              }
            >
              ← Предыдущая
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() =>
                fetchMovies(activeQuery, page + 1)
              }
            >
              Следующая →
            </button>
          </div>
        </>
      )}
    </main>
  );
}

export default App;
