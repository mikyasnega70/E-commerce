import { apiRequest } from './client.js'
import { mapStoreFromApi, mapStoreToApi } from './mappers.js'

export async function listStores({ category, search } = {}) {
  const params = new URLSearchParams()
  if (category && category !== 'All') params.set('category', category)
  if (search) params.set('search', search)
  const q = params.toString()
  const data = await apiRequest(q ? `/api/stores/?${q}` : '/api/stores/')
  return data.map(mapStoreFromApi)
}

export async function getMyStores() {
  const data = await apiRequest('/api/stores/my/stores')
  return data.map(mapStoreFromApi)
}

export async function getStore(storeId) {
  const data = await apiRequest(`/api/stores/${storeId}`)
  return mapStoreFromApi(data)
}

export async function createStore(payload) {
  const data = await apiRequest('/api/stores/', {
    method: 'POST',
    body: JSON.stringify(mapStoreToApi(payload)),
  })
  return mapStoreFromApi(data)
}

export async function updateStore(storeId, payload) {
  const data = await apiRequest(`/api/stores/${storeId}`, {
    method: 'PUT',
    body: JSON.stringify(mapStoreToApi(payload)),
  })
  return mapStoreFromApi(data)
}

export async function deleteStore(storeId) {
  await apiRequest(`/api/stores/${storeId}`, { method: 'DELETE' })
}
