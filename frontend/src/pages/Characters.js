import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useMyFavorites from '../hooks/useMyFavorites';
import CharacterCard from '../components/CharacterCard';

function Characters() {
  const { isAuthenticated } = useAuth();
  const { favorites, isFavorite, toggle, error } = useMyFavorites();
  const [top, setTop] = useState([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);

  const loadTop = useCallback(() => {
    api.get('/characters/top').then((res) => setTop(res.data.results)).catch(() => {});
  }, []);

  useEffect(() => {
    loadTop();
  }, [loadTop]);

  // Toggling changes the global counts too, so reload the leaderboard
  const handleToggle = async (character) => {
    await toggle(character);
    loadTop();
  };

  // A submit button, not debouncing: each search costs an external API call
  const handleSearch = async (e) => {
    e.preventDefault();
    setSearchError('');
    setSearching(true);
    try {
      const res = await api.get('/characters/search', { params: { q: query } });
      setResults(res.data.results);
    } catch (err) {
      setSearchError(err.response?.data?.message || 'Search failed.');
    } finally {
      setSearching(false);
    }
  };

  const onToggle = isAuthenticated ? handleToggle : undefined;

  return (
    <div className="page">
      <h1>Favorite Characters</h1>
      {error && <p className="error">{error}</p>}

      <section>
        <h2>Most Favorited (All Users)</h2>
        {top.length === 0 ? (
          <p className="muted">No favorites yet. Be the first!</p>
        ) : (
          <div className="character-grid">
            {top.map((entry, index) => (
              <div key={entry.character._id}>
                <span className="leaderboard-rank">#{index + 1}</span>
                <CharacterCard
                  character={entry.character}
                  count={entry.count}
                  isFavorite={isFavorite(entry.character._id)}
                  onToggle={onToggle}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {isAuthenticated && (
        <section>
          <h2>Your Favorites ({favorites.length}/10)</h2>
          {favorites.length === 0 ? (
            <p className="muted">Search below or open a manga to add favorites.</p>
          ) : (
            <div className="character-grid">
              {favorites.map((c) => (
                <CharacterCard key={c._id} character={c} isFavorite onToggle={onToggle} />
              ))}
            </div>
          )}
        </section>
      )}

      <section>
        <h2>Find Characters</h2>
        <form className="filters" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Search manga characters..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            minLength={2}
            required
          />
          <button className="btn" type="submit" disabled={searching}>
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>
        {searchError && <p className="error">{searchError}</p>}
        <div className="character-grid">
          {results.map((c) => (
            <CharacterCard key={c._id} character={c} isFavorite={isFavorite(c._id)} onToggle={onToggle} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Characters;