import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BuscadorFiltros from '../components/BuscadorFiltros'
import Layout from '../components/Layout'
import ViajeCard from '../components/ViajeCard'
import useFavorites from '../hooks/useFavorites'
import { isAbortError } from '../services/api'
import { getViajes } from '../services/viajes'
import { normalizeSearchFilters, buildApiFilters } from '../utils/searchState'

export default function Viajes() {
  const location = useLocation()
  const navigate = useNavigate()
  const filters = useMemo(
    () => normalizeSearchFilters(new URLSearchParams(location.search)),
    [location.search],
  )
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const favorites = useFavorites()
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    getViajes(buildApiFilters('viajes', filters), { signal: controller.signal })
      .then((next) => {
        if (!controller.signal.aborted) setItems(next)
      })
      .catch((failure) => {
        if (!controller.signal.aborted && !isAbortError(failure)) {
          setItems([])
          setError(failure.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [filters, retry])
  const search = (next) => {
    const query = new URLSearchParams()
    for (const [key, value] of Object.entries(next)) {
      if (value && (key !== 'personas' || String(value) !== '1')) {
        query.set(key, value)
      }
    }
    navigate({ pathname: '/viajes', search: query.toString() })
  }
  return (
    <Layout>
      <div className="banner-strip" />
      <section className="results-page">
        <h1>Buscador</h1>
        <BuscadorFiltros
          key={JSON.stringify(filters)}
          initialValues={filters}
          onBuscar={search}
          loading={loading}
        />
        {loading && <p className="center">Cargando viajes...</p>}
        {(error || favorites.error) && (
          <div className="api-error">
            <p>{error || favorites.error}</p>
            <button
              onClick={() => {
                setRetry((count) => count + 1)
                favorites.retry()
              }}
            >
              Reintentar
            </button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <div className="center empty-state">
            <p>No encontramos viajes con esos filtros</p>
            <button className="outline-button" onClick={() => search({})}>
              Limpiar filtros
            </button>
          </div>
        )}
        {!loading && !error && (
          <div className="results-grid">
            {items.map((item) => (
              <ViajeCard
                key={item.id}
                item={item}
                favorite={favorites.isFavorite(item)}
                favoriteBusy={favorites.isBusy(item)}
                onFavorite={favorites.toggle}
              />
            ))}
          </div>
        )}
      </section>
    </Layout>
  )
}
