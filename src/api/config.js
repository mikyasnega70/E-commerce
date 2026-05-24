/** API base URL. Empty string uses Vite proxy in dev (/api → backend). */
export const API_BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')
