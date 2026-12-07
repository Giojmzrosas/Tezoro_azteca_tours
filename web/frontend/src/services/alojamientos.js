import { request } from './api'
import { resolveImage } from './imagenes'

export async function searchLodging(filters = {}, options = {}) {
  const params = new URLSearchParams()
  if (filters.tipo) params.set('tipo', filters.tipo)
  if (filters.personas) params.set('personas', filters.personas)
  if (filters.presupuesto) params.set('presupuesto', filters.presupuesto)
  const query = params.toString()
  const data = await request(`/alojamientos${query ? `?${query}` : ''}`, options)
  const items = Array.isArray(data) ? data : []
  return items.map((item) => ({
    ...item,
    viajeId: item.viaje_id ?? null,
    precio: item.precio_noche,
    imagen: resolveImage(item.imagen_url),
  }))
}

export async function getLodgingDetail(id, options = {}) {
  // The API exposes a collection, not a single-lodging endpoint.
  const data = await request('/alojamientos', options)
  const item = (Array.isArray(data) ? data : []).find(
    (entry) => String(entry.id) === String(id),
  )
  return item
    ? {
        ...item,
        viajeId: item.viaje_id ?? null,
        precio: item.precio_noche,
        imagen: resolveImage(item.imagen_url),
      }
    : null
}

export function getLodgingOptions() {
  return {
    destinos: ['Cancún', 'Puerto Vallarta', 'Oaxaca'],
    meses: ['Diciembre', 'Enero', 'Febrero'],
    personas: [1, 2, 3, 4],
  }
}
