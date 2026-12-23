// Calls the backend. The address comes from config.js (CONFIG.API_URL).
const API_URL = window.CONFIG?.API_URL ?? ''

export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => ({}))

  if (response.status === 503 && data.code === 'database_resting') {
    window.dispatchEvent(new Event('app-resting'))
  }
  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.')
  }
  return data
}
