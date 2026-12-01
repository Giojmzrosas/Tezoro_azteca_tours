import { useMemo } from 'react'
import { getMonthOptions } from '../utils/searchState'

export default function SearchPanel({ filters, loading, onChange, onSubmit }) {
  const monthOptions = useMemo(() => getMonthOptions(), [])

  const submit = (event) => {
    event.preventDefault()
    if (!loading) {
      onSubmit()
    }
  }

  const updateFilter = (event) => {
    onChange({
      ...filters,
      [event.target.name]: event.target.value,
    })
  }

  return (
    <form className="search-panel" onSubmit={submit}>
      <label>
        Destino
        <input
          name="destino"
          value={filters.destino}
          onChange={updateFilter}
          placeholder="Playa"
        />
      </label>
      <label>
        Mes de Viaje
        <select name="fecha" value={filters.fecha} onChange={updateFilter}>
          <option value="">Selecciona</option>
          {monthOptions.map((option) => (
            <option value={option.value} key={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Personas
        <select name="personas" value={filters.personas} onChange={updateFilter}>
          <option value="">Selecciona</option>
          <option value="1">1 persona</option>
          <option value="2">2 personas</option>
          <option value="3">3 personas</option>
          <option value="4">4 personas</option>
        </select>
      </label>
      <button className="yellow-button" disabled={loading}>
        {loading ? 'BUSCANDO...' : 'BUSCAR'}
      </button>
    </form>
  )
}
