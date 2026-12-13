import apiClient from './apiClient.js'

export const adminService = {
  getSummary: async () => {
    const response = await apiClient.get('/api/admin/summary')
    return response.data
  },
  getCustomers: async (params = {}) => {
    const response = await apiClient.get('/api/admin/customers', { params })
    return response.data
  },
  getInventory: async () => {
    const response = await apiClient.get('/api/admin/inventory')
    return response.data
  },
  updateInventory: async (productId, payload) => {
    const response = await apiClient.put(`/api/admin/inventory/${productId}`, payload)
    return response.data
  },
  getOrders: async () => {
    const response = await apiClient.get('/api/admin/orders')
    return response.data
  },
  updateOrderStatus: async (orderId, status) => {
    const response = await apiClient.put(`/api/admin/orders/${orderId}/status`, { status })
    return response.data
  },
}
