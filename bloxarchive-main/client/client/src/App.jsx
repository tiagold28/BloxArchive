import { useEffect, useMemo, useState } from 'react'
import './App.css'
import Item from './components/Item.jsx'
import Formulario from './components/Formulario.jsx'
import Estatisticas from './components/Estatisticas.jsx'

const API_URL = 'http://localhost:3000'

function App() {
  const [games, setGames] = useState([])
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [getError, setGetError] = useState('')
  const [favoriteError, setFavoriteError] = useState('')
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [orderByVisits, setOrderByVisits] = useState(false)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [revision, setRevision] = useState(0)
  const [deletingId, setDeletingId] = useState('')
  const [favoriteBusyId, setFavoriteBusyId] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadGames() {
      setLoading(true)
      setGetError('')
      try {
        const response = await fetch(`${API_URL}/api/jogos`, { signal: controller.signal })
        if (!response.ok) throw new Error('Não foi possível carregar os jogos.')
        setGames(await response.json())
      } catch (error) {
        if (error.name !== 'AbortError') setGetError(error.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    async function loadFavorites() {
      setFavoriteError('')
      try {
        const response = await fetch(`${API_URL}/api/favoritos`, { signal: controller.signal })
        const data = await response.json().catch(() => null)
        if (!response.ok) throw new Error(data?.error || 'Não foi possível carregar os favoritos.')
        setFavorites(data.map((game) => String(game.id)))
      } catch (error) {
        if (error.name !== 'AbortError') setFavoriteError(error.message)
      }
    }

    loadGames()
    loadFavorites()
    return () => controller.abort()
  }, [revision])

  const genres = useMemo(
    () => [...new Set(games.map((game) => game.genre).filter(Boolean))].sort(),
    [games],
  )

  const visibleGames = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    const filtered = games.filter((game) =>
      (!term || `${game.name} ${game.creator || ''} ${game.description || ''}`.toLocaleLowerCase().includes(term)) &&
      (!genre || game.genre === genre) &&
      (!showFavoritesOnly || favorites.includes(String(game.id))),
    )

    if (orderByVisits) {
      return [...filtered].sort((a, b) => Number(b.visits) - Number(a.visits))
    }
    return filtered
  }, [games, search, genre, orderByVisits, showFavoritesOnly, favorites])

  function handleAdded(item) {
    setGames((current) => [...current, item])
    setRevision((current) => current + 1)
  }

  async function handleDelete(id) {
    setGetError('')
    setDeletingId(String(id))
    try {
      const response = await fetch(`${API_URL}/api/jogos/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error || 'Não foi possível apagar o jogo.')
      }

      setGames((current) => current.filter((game) => String(game.id) !== String(id)))
      setFavorites((current) => current.filter((favoriteId) => favoriteId !== String(id)))
      setRevision((current) => current + 1)
    } catch (error) {
      setGetError(error.message)
    } finally {
      setDeletingId('')
    }
  }

  async function handleToggleFavorite(id, isFavorite) {
    const normalizedId = String(id)
    setFavoriteError('')
    setFavoriteBusyId(normalizedId)

    try {
      const response = await fetch(
        isFavorite
          ? `${API_URL}/api/favoritos/${encodeURIComponent(normalizedId)}`
          : `${API_URL}/api/favoritos`,
        {
          method: isFavorite ? 'DELETE' : 'POST',
          ...(isFavorite
            ? {}
            : {
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: normalizedId }),
              }),
        },
      )

      const data = response.status === 204 ? null : await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(data?.error || 'Não foi possível atualizar os favoritos.')
      }

      setFavorites((current) =>
        isFavorite
          ? current.filter((favoriteId) => favoriteId !== normalizedId)
          : [...current, normalizedId],
      )
    } catch (error) {
      setFavoriteError(error.message)
    } finally {
      setFavoriteBusyId('')
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top"><span className="brand-mark">B</span><span>Bloxarchive</span></a>
      </header>

      <section className="hero-section" id="top">
        <div className="hero-copy">
          <span className="eyebrow">Arquivo de jogos</span>
          <h1>Descubra seu próximo mundo.</h1>
        </div>
        <Formulario onAdded={handleAdded} />
      </section>

      {getError && <div className="error-banner" role="alert"><span>!</span>{getError}</div>}
      {favoriteError && <div className="error-banner" role="alert"><span>!</span>{favoriteError}</div>}

      <Estatisticas revision={revision} />

      <section className="catalog-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Catálogo</span>
            <h2>{loading ? 'Carregando...' : `A mostrar ${visibleGames.length} de ${games.length}`}</h2>
          </div>
          <span className="favorite-count" aria-live="polite">
            ♥ {favorites.length} {favorites.length === 1 ? 'favorito' : 'favoritos'}
          </span>
        </div>

        <div className="filter-row">
          <label>
            <span>Pesquisar</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nome do jogo" />
          </label>
          <label>
            <span>Género</span>
            <select value={genre} onChange={(event) => setGenre(event.target.value)}>
              <option value="">Todos</option>
              {genres.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <button
            type="button"
            className={`clear-button ${showFavoritesOnly ? 'active-filter' : ''}`}
            aria-pressed={showFavoritesOnly}
            onClick={() => setShowFavoritesOnly((current) => !current)}
          >
            {showFavoritesOnly ? 'Mostrar todos' : '♥ Ver favoritos'}
          </button>
          <button type="button" className="clear-button" onClick={() => setOrderByVisits((current) => !current)}>
            {orderByVisits ? 'Ordem original' : 'Ordenar por visitas'}
          </button>
        </div>

        {loading ? (
          <p>Carregando jogos...</p>
        ) : visibleGames.length === 0 ? (
          <div className="empty-state">
            <h3>{showFavoritesOnly ? 'Ainda não tens favoritos' : 'Nenhum resultado encontrado'}</h3>
            <p>{showFavoritesOnly ? 'Carrega no coração de um jogo para o guardar aqui.' : 'Experimenta alterar a pesquisa ou os filtros.'}</p>
          </div>
        ) : (
          <div className="game-grid">
            {visibleGames.map((game) => (
              <Item
                key={game.id}
                item={game}
                onDelete={handleDelete}
                deleting={deletingId === String(game.id)}
                isFavorite={favorites.includes(String(game.id))}
                onToggleFavorite={handleToggleFavorite}
                favoriteBusy={favoriteBusyId === String(game.id)}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default App
