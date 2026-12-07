import { useState } from 'react'
import {
  clampBudget,
  clampPeople,
  formatBudget,
  getMonthOptions,
  sanitizeBudgetInput,
} from '../utils/searchState'
import './BuscadorFiltros.css'

export default function BuscadorFiltros({
  initialValues,
  onBuscar,
  loading = false,
  section = 'viajes',
}) {
  const [filters, setFilters] = useState({
    ...initialValues,
    personas: String(clampPeople(initialValues.personas)),
    presupuesto: initialValues.presupuesto || '',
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
  const updateBudget = (event) => {
    const presupuesto = sanitizeBudgetInput(event.target.value)
    setFilters((current) => ({ ...current, presupuesto }))
  }
  const correctBudget = () => {
    setFilters((current) => ({
      ...current,
      presupuesto: clampBudget(current.presupuesto),
    }))
  }
  const submit = (event) => {
    event.preventDefault()
    onBuscar({
      ...filters,
      personas: String(people),
      presupuesto: clampBudget(filters.presupuesto),
    })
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
        <div className="presupuesto-field">
          <label htmlFor="buscador-presupuesto">
            Presupuesto máximo por persona (MXN)
          </label>
          <div className="presupuesto-control">
            <span aria-hidden="true">$</span>
            <input
              id="buscador-presupuesto"
              name="presupuesto"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Máximo por persona"
              value={formatBudget(filters.presupuesto)}
              onChange={updateBudget}
              onBlur={correctBudget}
              aria-describedby="buscador-presupuesto-help"
            />
            <span aria-hidden="true">MXN</span>
          </div>
          <span className="presupuesto-help" id="buscador-presupuesto-help">
            {section === 'alojamiento' ? 'Máximo por noche' : 'Máximo por persona'}
          </span>
        </div>
        <button className="yellow-button" disabled={loading} type="submit">
          {loading ? 'BUSCANDO...' : 'BUSCAR'}
        </button>
      </div>
    </form>
  )
}
