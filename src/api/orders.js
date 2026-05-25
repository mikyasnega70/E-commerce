import { apiRequest } from './client.js'
import { mapOrderFromApi } from './mappers.js'

export async function placeOrder(payload) {
  const data = await apiRequest('/api/orders/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return mapOrderFromApi(data)
}

export async function getMyOrders() {
  const data = await apiRequest('/api/orders/me')
  return data.map(o => mapOrderFromApi(o))
}

export async function cancelOrder(orderId) {
  const data = await apiRequest(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'Cancelled' }),
  })
  return mapOrderFromApi(data)
}
