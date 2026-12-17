import apiClient from './apiClient.js'

export const authService = {
  register: async (payload) => {
    const response = await apiClient.post('/api/auth/register', payload)
    return response.data
  },

  login: async (payload) => {
    const response = await apiClient.post('/api/auth/login', payload)
    return response.data
  },

  me: async () => {
    const response = await apiClient.get('/api/auth/me')
    return response.data
  },

  updateProfile: async (payload) => {
    const response = await apiClient.patch('/api/auth/me', payload)
    return response.data
  },

  changePassword: async (payload) => {
    await apiClient.post('/api/auth/me/password', payload)
  },

  logout: async () => {
    try {
      await apiClient.post('/api/auth/logout')
    } finally {
      localStorage.removeItem('naxokart_auth')
    }
  },
}
