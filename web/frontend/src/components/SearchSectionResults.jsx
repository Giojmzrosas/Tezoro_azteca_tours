import { useCallback, useEffect, useState } from 'react'
import DestinationCard from './DestinationCard'
import LineasSeguras from './LineasSeguras'
import { searchLodging } from '../services/alojamientos'
import { isAbortError } from '../services/api'
import { getOffers } from '../services/ofertas'
import { getPackages } from '../services/paquetes'

const SECTION_CONFIG = {
  alojamiento: {
    title: 'Alojamientos',
    loading: 'Buscando alojamientos...',
    empty: 'No encontramos alojamientos con esos filtros.',
    gridClass: 'discover-grid',
    request: searchLodging,
  },
  ofertas: {
    title: 'Descubrir Ofertas',
    subtitle: 'Paquetes Imperdibles',
    loading: 'Buscando ofertas...',
    empty: 'No hay ofertas vigentes para esos filtros.',
    gridClass: 'three-grid',
    request: getOffers,
  },
  paquetes: {
    title: 'Descubrir Paquetes',
    subtitle: 'Viajes Todo Incluido',
    loading: 'Buscando paquetes...',
    empty: 'No encontramos paquetes con esos filtros.',
    gridClass: 'three-grid package-grid',
    request: getPackages,
  },
}

export default function SearchSectionResults({
  activeSection,
  filters,
  onLoadingChange,
}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const config = SECTION_CONFIG[activeSection]
  const requestKey = JSON.stringify(filters)

  const load = useCallback(
    async (signal) => {
      setLoading(true)
      setItems([])
      setError('')
      onLoadingChange(true)
      try {
        const nextItems = await config.request(filters, { signal })
        if (!signal.aborted) {
          setItems(nextItems)
        }
      } catch (loadError) {
        if (!isAbortError(loadError) && !signal.aborted) {
          setItems([])
          setError(loadError.message)
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false)
          onLoadingChange(false)
        }
      }
    },
    [config, filters, onLoadingChange],
  )

  useEffect(() => {
    const controller = new AbortController()
    const startRequest = Promise.resolve().then(() => load(controller.signal))
    startRequest.catch(() => {})
    return () => controller.abort()
  }, [activeSection, load, requestKey, retryCount])

  return (
    <section className="content-section search-results-section">
      <h2>{config.title}</h2>
      {loading && <p className="center">{config.loading}</p>}
      {error && (
        <div className="api-error">
          <p>{error}</p>
          <button onClick={() => setRetryCount((count) => count + 1)}>Reintentar</button>
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <p className="center empty-state">{config.empty}</p>
      )}
      {!loading && !error && (
        <>
          {config.subtitle && <h3>{config.subtitle}</h3>}
          <div className={config.gridClass}>
            {items.map((item) => (
              <DestinationCard
                item={item}
                key={`${activeSection}-${item.id}`}
                to={
                  activeSection === 'alojamiento'
                    ? `/alojamiento/${item.id}`
                    : activeSection === 'paquetes' && item.viajeId != null
                      ? `/destino/${item.viajeId}?paquete=${item.id}`
                      : undefined
                }
                actionLabel={activeSection === 'alojamiento' ? 'Ver detalle' : undefined}
              />
            ))}
          </div>
        </>
      )}
      {activeSection === 'ofertas' && <LineasSeguras />}
    </section>
  )
}
