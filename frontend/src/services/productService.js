import apiClient from './apiClient.js'

export const productService = {
  getAll: async (params = {}) => {
    const response = await apiClient.get('/api/products', { params })
    return response.data
  },

  getById: async (id) => {
    const response = await apiClient.get(`/api/products/${id}`)
    return response.data
  },
  create: async (payload) => {
    const response = await apiClient.post('/api/products', payload)
    return response.data
  },
  update: async (id, payload) => {
    const response = await apiClient.put(`/api/products/${id}`, payload)
    return response.data
  },
  remove: async (id) => {
    const response = await apiClient.delete(`/api/products/${id}`)
    return response.data
  },
}
