import { useState } from 'react'

const API_URL = 'http://localhost:3000'
const GENEROS = ['Survival', 'Roleplay', 'Obby', 'Tycoon', 'Adventure', 'Action']

function Formulario({ onAdded }) {
  const [name, setName] = useState('')
  const [genre, setGenre] = useState('')
  const [visits, setVisits] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSending(true)

    try {
      const response = await fetch(`${API_URL}/api/jogos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, genre, visits: Number(visits) }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.error || 'Não foi possível adicionar o jogo.')

      onAdded(data)
      setName('')
      setGenre('')
      setVisits('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="game-form" onSubmit={handleSubmit}>
      <h2>Adicionar jogo</h2>
      <label>Nome
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome do jogo" />
      </label>
      <label>Género
        <select value={genre} onChange={(event) => setGenre(event.target.value)}>
          <option value="">Escolha um género</option>
          {GENEROS.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <label>Visitas
        <input type="number" min="0" value={visits} onChange={(event) => setVisits(event.target.value)} placeholder="0" />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" disabled={sending}>{sending ? 'A enviar...' : 'Adicionar'}</button>
    </form>
  )
}

export default Formulario
