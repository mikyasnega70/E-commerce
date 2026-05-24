import { apiRequest, setTokens, clearTokens } from './client.js'
import { mapUserFromApi } from './mappers.js'

export async function register({ name, email, password }) {
  const tokens = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  setTokens(tokens.access_token, tokens.refresh_token)
  return fetchMe()
}

export async function login({ email, password }) {
  const tokens = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  setTokens(tokens.access_token, tokens.refresh_token)
  return fetchMe()
}

export async function fetchMe() {
  const data = await apiRequest('/api/auth/me')
  return mapUserFromApi(data)
}

export async function updateProfile({ name, currentPassword, newPassword }) {
  const body = {}
  if (name !== undefined && name !== null) body.name = name
  if (currentPassword) body.current_password = currentPassword
  if (newPassword) body.new_password = newPassword
  const data = await apiRequest('/api/auth/me', {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
  return mapUserFromApi(data)
}

export async function logoutApi() {
  const refresh = localStorage.getItem('sh_refresh_token')
  try {
    if (refresh) {
      await apiRequest('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refresh }),
      })
    }
  } finally {
    clearTokens()
  }
}
