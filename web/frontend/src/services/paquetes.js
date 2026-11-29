import { request } from './api'
import { resolveImage } from './imagenes'

function queryString(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, value)
    }
  })
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function getPackages(filters) {
  const data = await request(`/paquetes${queryString(filters)}`)
  return data.map((item) => ({
    ...item,
    imagen: resolveImage(item.imagen_url),
  }))
}
