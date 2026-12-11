import { useEffect, useState } from 'react';
import api from '../api/axios';
import MediaCard from './MediaCard';

// Searches Open Library / Jikan on demand when local results aren't enough
function OnlineLookup({ query, type }) {
  const lookupType = type === 'manga' ? 'manga' : 'book';
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // New search text or type → hide old online results
  useEffect(() => {
    setResults(null);
    setError('');
  }, [query, lookupType]);

  if (query.trim().length < 2) return null;

  const runLookup = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/media/search', { params: { q: query.trim(), type: lookupType } });
      setResults(res.data.results);
    } catch (err) {
      setError(err.response?.data?.message || 'Online lookup failed.');
    } finally {
      setLoading(false);
    }
  };

  const sourceName = lookupType === 'manga' ? 'MyAnimeList' : 'Open Library';

  return (
    <section className="online-lookup">
      {!results && (
        <button onClick={runLookup} disabled={loading}>
          {loading ? 'Searching...' : `Not finding it? Search ${sourceName} for "${query.trim()}"`}
        </button>
      )}
      {error && <p className="error">{error}</p>}
      {results && (
        <>
          <h3>Online results from {sourceName}</h3>
          {results.length === 0 ? (
            <p className="muted">No matches found online either.</p>
          ) : (
            <div className="media-grid">
              {results.map((item) => <MediaCard key={item._id} item={item} />)}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default OnlineLookup;