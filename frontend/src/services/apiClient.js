import axios from 'axios'

// Presentation-only client. It has no baseURL and is never called by the UI.
const apiClient = axios.create({
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

export default apiClient
