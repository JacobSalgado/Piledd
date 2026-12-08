import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import CharacterCard from '../components/CharacterCard';
import ReviewCard from '../components/ReviewCard';

function Profile() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setData(null);
    setError('');
    api.get(`/users/${username}`)
      .then((res) => {
        if (!ignore) setData(res.data);
      })
      .catch((err) => {
        if (!ignore) setError(err.response?.data?.message || 'User not found.');
      });
    return () => {
      ignore = true;
    };
  }, [username]);

  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!data) return <div className="page"><p>Loading...</p></div>;

  return (
    <div className="page">
      <h1>{data.user.username}</h1>
      <p className="muted">
        Joined {new Date(data.user.createdAt).toLocaleDateString()} · {data.reviewCount} review
        {data.reviewCount === 1 ? '' : 's'}
      </p>

      <section>
        <h2>Favorite Characters</h2>
        {data.favorites.length === 0 ? (
          <p className="muted">No favorites yet.</p>
        ) : (
          <div className="character-grid">
            {data.favorites.map((c) => <CharacterCard key={c._id} character={c} />)}
          </div>
        )}
      </section>

      <section>
        <h2>Recent Reviews</h2>
        {data.reviews.length === 0 ? (
          <p className="muted">No reviews yet.</p>
        ) : (
          data.reviews.map((r) => (
            <ReviewCard key={r._id} review={{ ...r, user: { username: data.user.username } }} showTitle />
          ))
        )}
      </section>
    </div>
  );
}

export default Profile;