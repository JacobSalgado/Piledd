function CharacterCard({ character, count, isFavorite = false, onToggle }) {
  return (
    <div className="character-card">
      {character.imageUrl ? (
        <img src={character.imageUrl} alt={character.name} loading="lazy" />
      ) : (
        <div className="cover-placeholder">No image</div>
      )}
      <p className="character-name" title={character.name}>{character.name}</p>
      {count != null && <p className="character-count">♥ {count}</p>}
      {onToggle && (
        <button
          type="button"
          className={isFavorite ? 'heart active' : 'heart'}
          aria-pressed={isFavorite}
          onClick={() => onToggle(character)}
        >
          {isFavorite ? '♥ Favorited' : '♡ Favorite'}
        </button>
      )}
    </div>
  );
}

export default CharacterCard;