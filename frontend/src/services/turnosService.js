import api from './api'

export const turnosService = {
  listar: (params) => api.get('/turnos', { params }).then(r => r.data),
  obtener: (id) => api.get(`/turnos/${id}`).then(r => r.data),
  historial: (id) => api.get(`/turnos/${id}/historial`).then(r => r.data),
  crear: (datos) => api.post('/turnos', datos).then(r => r.data),
  editar: (id, datos) => api.put(`/turnos/${id}`, datos).then(r => r.data),
  cancelar: (id) => api.patch(`/turnos/${id}/cancelar`).then(r => r.data),
  confirmar: (id) => api.patch(`/turnos/${id}/confirmar`).then(r => r.data),
  realizar: (id) => api.patch(`/turnos/${id}/realizar`).then(r => r.data),
  resumen: () => api.get('/turnos/resumen').then(r => r.data),
}
