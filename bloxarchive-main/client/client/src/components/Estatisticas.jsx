import { useEffect, useState } from 'react'

const API_URL = 'http://localhost:3000'

function Estatisticas({ revision }) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/jogos/estatisticas`)
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Não foi possível carregar estatísticas.')
        return data
      })
      .then(setStats)
      .catch((requestError) => setError(requestError.message))
  }, [revision])

  if (error) return <p className="form-error">{error}</p>
  if (!stats) return <p>A carregar estatísticas...</p>

  return (
    <section className="statistics">
      <h2>Estatísticas</h2>
      <p><strong>Total:</strong> {stats.total}</p>
      <p><strong>Média de visitas:</strong> {Math.round(stats.mediaVisitas)}</p>
      <div>
        {Object.entries(stats.porGenero).map(([genre, count]) => (
          <p key={genre}><strong>{genre}:</strong> {count}</p>
        ))}
      </div>
    </section>
  )
}

export default Estatisticas
