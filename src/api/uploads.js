import { apiRequest } from './client.js'
import { resolveImageUrl } from './mappers.js'

export async function uploadImage(file) {
  const form = new FormData()
  form.append('file', file)
  const data = await apiRequest('/api/uploads/image', {
    method: 'POST',
    body: form,
  })
  return resolveImageUrl(data.url)
}
