import { request } from './api'
import { resolveImage } from './imagenes'

export async function searchLodging(filters = {}, options = {}) {
  const params = new URLSearchParams()
  const destino = String(filters.destino || '').trim()
  const mes = String(filters.mes || '').trim()
  const personas = Number(filters.personas)

  if (destino) {
    params.set('destino', destino)
  }
  if (mes) {
    params.set('mes', mes)
  }
  if (Number.isInteger(personas) && personas >= 1) {
    params.set('personas', personas)
  }
  const query = params.toString()
  const data = await request(`/alojamientos${query ? `?${query}` : ''}`, options)
  const items = Array.isArray(data) ? data : []
  return items.map((item) => ({
    ...item,
    precio: item.precio_noche,
    imagen: resolveImage(item.imagen_url),
  }))
}

export function getLodgingOptions() {
  return {
    destinos: ['Cancún', 'Puerto Vallarta', 'Oaxaca'],
    meses: ['Diciembre', 'Enero', 'Febrero'],
    personas: [1, 2, 3, 4],
  }
}
