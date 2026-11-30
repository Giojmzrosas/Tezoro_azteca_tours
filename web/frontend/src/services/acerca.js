import { request } from './api'

export function getAboutContent(options = {}) {
  return request('/acerca', options)
}
