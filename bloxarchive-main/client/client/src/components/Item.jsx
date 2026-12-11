function Item({
  item,
  onDelete,
  deleting,
  isFavorite,
  onToggleFavorite,
  favoriteBusy,
}) {
  async function handleDelete() {
    await onDelete(item.id)
  }

  async function handleToggleFavorite() {
    await onToggleFavorite(item.id, isFavorite)
  }

  return (
    <article className="game-card">
      <div className="cover">
        <span className="cover-letter">{item.name?.charAt(0)?.toUpperCase() || 'J'}</span>
        <span className="genre-chip">{item.genre}</span>
        <button
          type="button"
          className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
          onClick={handleToggleFavorite}
          disabled={favoriteBusy}
          aria-label={isFavorite ? `Remover ${item.name} dos favoritos` : `Adicionar ${item.name} aos favoritos`}
          aria-pressed={isFavorite}
          title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          {favoriteBusy ? '…' : isFavorite ? '♥' : '♡'}
        </button>
      </div>
      <div className="card-body">
        <h3 className="game-title">{item.name}</h3>
        <p className="creator">{item.genre}</p>
        <div className="stats">
          <div><span>Visitas</span><strong>{item.visits}</strong></div>
        </div>
        <button
          type="button"
          className="delete-button"
          disabled={deleting}
          onClick={handleDelete}
        >
          {deleting ? 'A apagar...' : 'Apagar'}
        </button>
      </div>
    </article>
  )
}

export default Item
