import apiClient from './apiClient.js'

export const cartService = {
  getCart: async () => {
    const response = await apiClient.get('/api/cart')
    return response.data
  },
  addItem: async (productId, quantity = 1, size = null) => {
    const response = await apiClient.post('/api/cart/items', { productId, quantity, size })
    return response.data
  },
  updateItem: async (itemId, quantity) => {
    const response = await apiClient.put(`/api/cart/items/${itemId}`, { quantity })
    return response.data
  },
  removeItem: async (itemId) => {
    const response = await apiClient.delete(`/api/cart/items/${itemId}`)
    return response.data
  },
  clearCart: async () => {
    const response = await apiClient.delete('/api/cart')
    return response.data
  },
}
