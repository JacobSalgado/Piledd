import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useMyFavorites from '../hooks/useMyFavorites';
import CharacterCard from './CharacterCard';

function CharacterList({ mediaId }) {
  const { isAuthenticated } = useAuth();
  const { isFavorite, toggle, error } = useMyFavorites();
  const [characters, setCharacters] = useState([]);

  useEffect(() => {
    let ignore = false;
    api.get(`/media/${mediaId}/characters`)
      .then((res) => {
        if (!ignore) setCharacters(res.data.results);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [mediaId]);

  if (characters.length === 0) return null; // books have no character data

  return (
    <section>
      <h2>Characters</h2>
      {error && <p className="error">{error}</p>}
      <div className="character-grid">
        {characters.map((c) => (
          <CharacterCard
            key={c._id}
            character={c}
            isFavorite={isFavorite(c._id)}
            onToggle={isAuthenticated ? toggle : undefined}
          />
        ))}
      </div>
    </section>
  );
}

export default CharacterList;