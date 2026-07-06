import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Interceptor: adjuntar token automáticamente
api.interceptors.request.use(config => {
  try {
    const auth = JSON.parse(sessionStorage.getItem('auth') || '{}')
    if (auth.token) {
      config.headers['Authorization'] = `Bearer ${auth.token}`
    }
  } catch {}
  return config
})

export default api
