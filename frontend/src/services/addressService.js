import apiClient from './apiClient.js'

export const addressService = {
  getMyAddresses: async () => {
    const response = await apiClient.get('/api/addresses')
    return response.data
  },
  createAddress: async (payload) => {
    const response = await apiClient.post('/api/addresses', payload)
    return response.data
  },
}
