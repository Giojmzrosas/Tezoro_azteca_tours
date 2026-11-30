import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function SearchPanel({ preset = {} }) {
  const location = useLocation()
  const initialMode = location.pathname.includes('ofertas')
    ? 'ofertas'
    : location.pathname.includes('paquetes')
      ? 'paquetes'
      : 'alojamiento'
  const [mode, setMode] = useState(initialMode)
  const [destino, setDestino] = useState(preset.destino || '')
  const [mes, setMes] = useState(preset.mes || '')
  const [personas, setPersonas] = useState(preset.personas || '')
  const navigate = useNavigate()

  const submit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (destino) params.set('destino', destino)
    if (mode === 'alojamiento' && mes) {
      params.set('mes', mes)
    }
    const cantidad = Number(personas)
    if (
      (mode === 'alojamiento' || mode === 'paquetes') &&
      Number.isInteger(cantidad) &&
      cantidad >= 1
    ) {
      params.set('personas', cantidad)
    }
    const query = params.toString()
    const target =
      mode === 'ofertas' ? '/ofertas' : mode === 'paquetes' ? '/paquetes' : '/alojamiento'
    navigate(`${target}${query ? `?${query}` : ''}`)
  }

  return (
    <form className="search-panel" onSubmit={submit}>
      <div className="search-tabs">
        {[
          ['alojamiento', '▰ Alojamiento'],
          ['ofertas', '✺ Ofertas'],
          ['paquetes', '◈ Paquetes'],
        ].map(([value, label]) => (
          <button
            type="button"
            className={mode === value ? 'active' : ''}
            key={value}
            onClick={() => setMode(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <label>
        Destino
        <input
          value={destino}
          onChange={(event) => setDestino(event.target.value)}
          placeholder="Playa"
        />
      </label>
      <label>
        Mes de Viaje
        <select value={mes} onChange={(event) => setMes(event.target.value)}>
          <option value="">Selecciona</option>
          <option value="Diciembre">Diciembre</option>
          <option value="Enero">Enero</option>
          <option value="Febrero">Febrero</option>
        </select>
      </label>
      <label>
        Personas
        <select value={personas} onChange={(event) => setPersonas(event.target.value)}>
          <option value="">Selecciona</option>
          <option value="1">1 persona</option>
          <option value="2">2 personas</option>
          <option value="3">3 personas</option>
          <option value="4">4 personas</option>
        </select>
      </label>
      <button className="yellow-button">BUSCAR</button>
    </form>
  )
}
