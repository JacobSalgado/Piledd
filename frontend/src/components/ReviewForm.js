import { useEffect, useState } from 'react';
import api from '../api/axios';
import StarRating from './StarRating';

function ReviewForm({ mediaId, onSaved }) {
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState('');
  const [hasReview, setHasReview] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Pre-fill the form if this user already reviewed the title
  useEffect(() => {
    let ignore = false;
    api.get(`/media/${mediaId}/reviews/me`)
      .then((res) => {
        if (ignore || !res.data.review) return;
        setRating(res.data.review.rating);
        setBody(res.data.review.body);
        setHasReview(true);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [mediaId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      setError('Pick a rating from 1 to 5 stars.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await api.put(`/media/${mediaId}/reviews/me`, { rating, body });
      setHasReview(true);
      onSaved(); // tell the parent page to reload the reviews and the average
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your review.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete your review?')) return;
    try {
      await api.delete(`/media/${mediaId}/reviews/me`);
      setRating(0);
      setBody('');
      setHasReview(false);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete your review.');
    }
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h3>{hasReview ? 'Your review' : 'Write a review'}</h3>
      {error && <p className="error">{error}</p>}
      <StarRating value={rating} onChange={setRating} />
      <textarea
        placeholder="What did you think? (optional)"
        maxLength={2000}
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <p className="muted">{body.length}/2000</p>
      <div className="actions">
        <button className="btn" type="submit" disabled={saving}>
          {saving ? 'Saving...' : hasReview ? 'Update review' : 'Post review'}
        </button>
        {hasReview && (
          <button className="btn btn-secondary" type="button" onClick={handleDelete}>Delete</button>
        )}
      </div>
    </form>
  );
}

export default ReviewForm;