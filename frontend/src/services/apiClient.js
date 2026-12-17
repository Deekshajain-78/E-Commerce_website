import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  try {
    const stored = JSON.parse(localStorage.getItem('naxokart_auth'))
    if (stored?.accessToken) {
      config.headers.Authorization = `Bearer ${stored.accessToken}`
    }
  } catch {
    // Ignore malformed local authentication state.
  }
  return config
})

export default apiClient
