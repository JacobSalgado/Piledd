import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ReviewForm from '../components/ReviewForm';
import ReviewCard from '../components/ReviewCard';
// import CharacterList from '../components/CharacterList'; // Phase 5

function TitlePage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [item, setItem] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');

  // useCallback keeps the same function between renders unless `id` changes,
  // so it's safe to use as an effect dependency and to pass to ReviewForm
  const load = useCallback(async () => {
    try {
      const [mediaRes, reviewsRes] = await Promise.all([
        api.get(`/media/${id}`),
        api.get(`/media/${id}/reviews`),
      ]);
      setItem(mediaRes.data.item);
      setReviews(reviewsRes.data.results);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load this title.');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!item) return <div className="page"><p>Loading...</p></div>;

  return (
    <div className="page title-page">
      <div className="title-header">
        {item.coverUrl ? (
          <img src={item.coverUrl} alt={`Cover of ${item.title}`} />
        ) : (
          <div className="cover-placeholder">No cover</div>
        )}
        <div>
          <span className={`media-badge badge-${item.type}`}>{item.type}</span>
          <h1>{item.title}</h1>
          {item.authors?.length > 0 && <p className="media-authors">by {item.authors.join(', ')}</p>}
          {item.year != null && <p>First published {item.year}</p>}
          <div className="rating-summary">
            <StarRating value={item.ratingAvg} />
            <span>
              {item.ratingCount > 0
                ? `${item.ratingAvg.toFixed(1)} from ${item.ratingCount} review${item.ratingCount === 1 ? '' : 's'}`
                : 'No ratings yet'}
            </span>
          </div>
          {item.description && <p className="description">{item.description}</p>}
        </div>
      </div>

      {/* Phase 5: <CharacterList mediaId={id} /> */}

      <section>
        <h2>Reviews</h2>
        {isAuthenticated ? (
          <ReviewForm mediaId={id} onSaved={load} />
        ) : (
          <p><Link to="/login">Log in</Link> to write a review.</p>
        )}
        {reviews.length === 0 ? (
          <p className="muted">No reviews yet. Be the first!</p>
        ) : (
          reviews.map((r) => <ReviewCard key={r._id} review={r} />)
        )}
      </section>
    </div>
  );
}

export default TitlePage;