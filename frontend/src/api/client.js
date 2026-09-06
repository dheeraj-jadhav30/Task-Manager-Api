function getBaseUrl() {
  let envUrl = import.meta.env.VITE_API_URL
  if (!envUrl) {
    return '/api'
  }
  // Trim whitespace and remove trailing slashes
  envUrl = envUrl.trim().replace(/\/+$/, '')
  // If the user provided the domain without /api, append /api automatically
  if (!envUrl.endsWith('/api')) {
    envUrl = `${envUrl}/api`
  }
  return envUrl
}

const BASE_URL = getBaseUrl()
const TOKEN_KEY = 'tm_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

/**
 * Enhanced fetch wrapper with token injection, credentials, and error normalization
 */
export async function apiClient(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`
  const token = getToken()

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const config = {
    ...options,
    headers,
    credentials: 'include'
  }

  try {
    const res = await fetch(url, config)
    let data = {}

    const contentType = res.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      data = await res.json()
    }

    if (!res.ok) {
      // Handle unauthorized or expired token
      if (res.status === 401 && token) {
        clearToken()
        window.dispatchEvent(new CustomEvent('auth:expired'))
      }

      // Collect specific backend validation messages if present
      let message = data.message
      if (!message && data.errors) {
        if (Array.isArray(data.errors)) {
          message = data.errors.map((e) => e.message || JSON.stringify(e)).join(', ')
        } else if (typeof data.errors === 'object') {
          message = Object.values(data.errors).join(', ')
        }
      }

      if (!message) {
        if (res.status === 404) {
          message = `404 Not Found: Could not reach ${url}. Please verify backend is running and VITE_API_URL is configured on Vercel.`
        } else {
          message = `Request failed with status ${res.status}`
        }
      }

      const error = new Error(message)
      error.status = res.status
      error.data = data
      throw error
    }

    return data
  } catch (err) {
    // Network or parse error
    if (!err.status) {
      console.error('API Client Network Error:', err)
      throw new Error(err.message || 'Unable to connect to server. Please check your backend.')
    }
    throw err
  }
}
