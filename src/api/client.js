import { API_BASE } from './config.js'

const ACCESS_KEY = 'sh_access_token'
const REFRESH_KEY = 'sh_refresh_token'

export function getTokens() {
  return {
    access: localStorage.getItem(ACCESS_KEY),
    refresh: localStorage.getItem(REFRESH_KEY),
  }
}

export function setTokens(access, refresh) {
  if (access) localStorage.setItem(ACCESS_KEY, access)
  else localStorage.removeItem(ACCESS_KEY)
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
  else localStorage.removeItem(REFRESH_KEY)
}

export function clearTokens() {
  setTokens(null, null)
}

export class ApiError extends Error {
  constructor(message, status, detail) {
    super(message)
    this.status = status
    this.detail = detail
  }
}

async function parseError(res) {
  try {
    const data = await res.json()
    const detail = data.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) return detail.map(d => d.msg || d).join(', ')
    return data.message || res.statusText
  } catch {
    return res.statusText || 'Request failed'
  }
}

async function refreshAccessToken() {
  const { refresh } = getTokens()
  if (!refresh) return false
  const res = await fetch(`${API_BASE}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refresh }),
  })
  if (!res.ok) {
    clearTokens()
    return false
  }
  const data = await res.json()
  setTokens(data.access_token, data.refresh_token)
  return true
}

export async function apiRequest(path, options = {}, retry = true) {
  const { access } = getTokens()
  const headers = { ...(options.headers || {}) }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (access) {
    headers.Authorization = `Bearer ${access}`
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (res.status === 401 && retry && access) {
    const ok = await refreshAccessToken()
    if (ok) return apiRequest(path, options, false)
    clearTokens()
  }

  if (res.status === 204) return null

  if (!res.ok) {
    throw new ApiError(await parseError(res), res.status)
  }

  const text = await res.text()
  return text ? JSON.parse(text) : null
}
