import apiClient from './apiClient.js'

export const orderService = {
  checkout: async (addressId, idempotencyKey, paymentMethod = 'COD') => {
    const response = await apiClient.post(
      '/api/orders/checkout',
      { addressId, idempotencyKey, paymentMethod },
      { headers: { 'X-Idempotency-Key': idempotencyKey } },
    )
    return response.data
  },
  getAll: async () => {
    const response = await apiClient.get('/api/orders')
    return response.data
  },
  getById: async (id) => {
    const response = await apiClient.get(`/api/orders/${id}`)
    return response.data
  },
  cancel: async (id) => {
    const response = await apiClient.post(`/api/orders/${id}/cancel`)
    return response.data
  },
  getAdminAll: async () => {
    const response = await apiClient.get('/api/admin/orders')
    return response.data
  },
  updateStatus: async (id, status) => {
    const response = await apiClient.put(`/api/admin/orders/${id}/status`, { status })
    return response.data
  },
}
