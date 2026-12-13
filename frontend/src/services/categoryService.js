import apiClient from './apiClient.js'

export const categoryService = {
  getAll: async () => {
    const response = await apiClient.get('/api/categories')
    return response.data
  },

  getById: async (id) => {
    const response = await apiClient.get(`/api/categories/${id}`)
    return response.data
  },

  getProducts: async (id, params = {}) => {
    const response = await apiClient.get(`/api/categories/${id}/products`, { params })
    return response.data
  },
  create: async (payload) => {
    const response = await apiClient.post('/api/categories', payload)
    return response.data
  },
  update: async (id, payload) => {
    const response = await apiClient.put(`/api/categories/${id}`, payload)
    return response.data
  },
  remove: async (id) => {
    const response = await apiClient.delete(`/api/categories/${id}`)
    return response.data
  },
}
