// Display mode: <StarRating value={4.2} />
// Input mode:   <StarRating value={rating} onChange={setRating} />
function StarRating({ value, onChange }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button
            type="button"
            key={n}
            className={n <= value ? 'star filled' : 'star'}
            onClick={() => onChange(n)}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
          >
            ★
          </button>
        ) : (
          <span key={n} className={n <= Math.round(value) ? 'star filled' : 'star'}>★</span>
        )
      )}
    </div>
  );
}

export default StarRating;