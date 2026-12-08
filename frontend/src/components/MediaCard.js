import { Link } from 'react-router-dom';

function MediaCard({ item }) {
  return (
    <Link to={`/title/${item._id}`} className="media-card">
      {item.coverUrl ? (
        <img src={item.coverUrl} alt={`Cover of ${item.title}`} loading="lazy" />
      ) : (
        <div className="cover-placeholder">No cover</div>
      )}
      <h3 title={item.title}>{item.title}</h3>
      {item.authors?.length > 0 && <p className="media-authors">{item.authors.join(', ')}</p>}
      {item.ratingCount > 0 && (
        <p className="media-rating">★ {item.ratingAvg.toFixed(1)} ({item.ratingCount})</p>
      )}
      <span className={`media-badge badge-${item.type}`}>{item.type}</span>
    </Link>
  );
}

export default MediaCard;