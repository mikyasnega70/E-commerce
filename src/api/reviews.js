import { apiRequest } from './client.js'
import { mapReviewFromApi } from './mappers.js'

export async function getProductReviews(productId) {
  const data = await apiRequest(`/api/reviews/product/${productId}`)
  return data.map(mapReviewFromApi)
}

export async function addProductReview(productId, { rating, title, body }) {
  const data = await apiRequest(`/api/reviews/product/${productId}`, {
    method: 'POST',
    body: JSON.stringify({ rating, title: title || null, body }),
  })
  return mapReviewFromApi(data)
}
