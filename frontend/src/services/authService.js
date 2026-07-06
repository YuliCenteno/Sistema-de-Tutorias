import api from './api'

export const authService = {
  login: (datos) => api.post('/auth/login', datos).then(r => r.data),
  register: (datos) => api.post('/auth/register', datos).then(r => r.data),
}
