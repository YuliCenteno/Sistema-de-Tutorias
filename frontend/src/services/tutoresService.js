import api from './api'

export const tutoresService = {
  listar: () => api.get('/tutores').then(r => r.data),
}
