import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

// Shared logic for any page that shows heart buttons
export default function useMyFavorites() {
  const { isAuthenticated } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setFavorites([]);
      return;
    }
    const res = await api.get('/users/me/favorites');
    setFavorites(res.data.results);
  }, [isAuthenticated]);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const isFavorite = (id) => favorites.some((c) => c._id === id);

  const toggle = async (character) => {
    setError('');
    try {
      if (isFavorite(character._id)) {
        await api.delete(`/users/me/favorites/${character._id}`);
      } else {
        await api.post('/users/me/favorites', { characterId: character._id });
      }
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update favorites.');
    }
  };

  return { favorites, isFavorite, toggle, error };
}