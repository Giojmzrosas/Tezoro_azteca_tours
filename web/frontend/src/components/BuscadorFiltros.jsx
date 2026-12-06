import { useState } from 'react'
import { clampPeople, getMonthOptions } from '../utils/searchState'
import './BuscadorFiltros.css'

export default function BuscadorFiltros({ initialValues, onBuscar, loading = false }) {
  const [filters, setFilters] = useState({
    ...initialValues,
    personas: String(clampPeople(initialValues.personas)),
  })
  const people = clampPeople(filters.personas)
  const update = (event) => {
    const { name, value } = event.target
    setFilters((current) => ({ ...current, [name]: value }))
  }
  const changePeople = (step) => {
    setFilters((current) => ({
      ...current,
      personas: String(Math.min(50, Math.max(1, clampPeople(current.personas) + step))),
    }))
  }
  const correctPeople = () => {
    setFilters((current) => ({
      ...current,
      personas: String(clampPeople(current.personas)),
    }))
  }
  const submit = (event) => {
    event.preventDefault()
    onBuscar({ ...filters, personas: String(people) })
  }
  return (
    <form className="buscador-filtros" onSubmit={submit} noValidate>
      <div className="buscador-filtros-row">
        <label>
          Destino
          <select name="tipo" value={filters.tipo} onChange={update}>
            <option value="">Todos</option>
            <option value="pueblo_magico">Pueblo mágico</option>
            <option value="ciudad">Ciudad</option>
            <option value="playa">Playa</option>
          </select>
        </label>
        <label>
          Mes de viaje
          <select name="mes" value={filters.mes} onChange={update}>
            <option value="">Todos</option>
            {getMonthOptions().map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="personas-field">
          <label htmlFor="buscador-personas">Personas</label>
          <div className="personas-control">
            <button
              type="button"
              aria-label="Disminuir personas"
              disabled={people <= 1}
              onClick={() => changePeople(-1)}
            >
              −
            </button>
            <input
              id="buscador-personas"
              name="personas"
              type="number"
              inputMode="numeric"
              min="1"
              max="50"
              step="1"
              value={filters.personas}
              onChange={update}
              onBlur={correctPeople}
              aria-live="polite"
            />
            <button
              type="button"
              aria-label="Aumentar personas"
              disabled={people >= 50}
              onClick={() => changePeople(1)}
            >
              +
            </button>
          </div>
        </div>
        <button className="yellow-button" disabled={loading} type="submit">
          {loading ? 'BUSCANDO...' : 'BUSCAR'}
        </button>
      </div>
    </form>
  )
}
