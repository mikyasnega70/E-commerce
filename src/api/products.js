import { apiRequest } from './client.js'
import { mapProductFromApi, mapProductToApi } from './mappers.js'

export async function searchProducts({ q = '', category, sort, limit = 50 } = {}) {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (category && category !== 'All') params.set('category', category)
  if (sort && sort !== 'relevance' && sort !== 'reviews') params.set('sort', sort)
  params.set('limit', String(limit))
  const data = await apiRequest(`/api/products/search?${params}`)
  return data.map(mapProductFromApi)
}

export async function getProduct(productId) {
  const data = await apiRequest(`/api/products/${productId}`)
  return mapProductFromApi(data)
}

export async function createProduct(storeId, payload) {
  const data = await apiRequest(`/api/products/store/${storeId}`, {
    method: 'POST',
    body: JSON.stringify(mapProductToApi(payload)),
  })
  return mapProductFromApi(data)
}

export async function updateProduct(productId, payload) {
  const data = await apiRequest(`/api/products/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(mapProductToApi(payload)),
  })
  return mapProductFromApi(data)
}

export async function deleteProduct(productId) {
  await apiRequest(`/api/products/${productId}`, { method: 'DELETE' })
}
