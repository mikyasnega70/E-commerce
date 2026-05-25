import { apiRequest } from './client.js'

export const getMySubscription = () =>
  apiRequest('/api/subscriptions/me')

export const getPlans = () =>
  apiRequest('/api/subscriptions/plans')

export const initiateSubscription = (plan) =>
  apiRequest('/api/subscriptions/initiate', {
    method: 'POST',
    body: JSON.stringify({ plan }),
  })

export const verifySubscription = (txRef) =>
  apiRequest(`/api/subscriptions/verify/${txRef}`)
