import { request } from './api'

export function createPayment(carritoId, paymentToken) {
  return request('/pagos', {
    method: 'POST',
    body: {
      carrito_id: carritoId,
      payment_token: paymentToken,
    },
  })
}

export function getPayment(id, options = {}) {
  return request(`/pagos/${id}`, options)
}
