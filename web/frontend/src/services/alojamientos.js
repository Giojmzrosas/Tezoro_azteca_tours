import { request } from './api'
import { resolveImage } from './imagenes'

export async function searchLodging(filters = {}, options = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, value)
    }
  })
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
