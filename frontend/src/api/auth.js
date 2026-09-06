import { apiClient, setToken, clearToken } from './client.js'

export const authApi = {
  async register({ username, email, password }) {
    const data = await apiClient('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password })
    })
    if (data.token) {
      setToken(data.token)
    }
    return data
  },

  async login({ email, password }) {
    const data = await apiClient('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
    if (data.token) {
      setToken(data.token)
    }
    return data
  },

  async logout() {
    try {
      await apiClient('/auth/logout', { method: 'POST' })
    } catch (err) {
      console.warn('Backend logout warning:', err)
    } finally {
      clearToken()
    }
  },

  async getMe() {
    return await apiClient('/auth/me')
  }
}
