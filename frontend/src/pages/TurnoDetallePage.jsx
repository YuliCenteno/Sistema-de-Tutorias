import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { turnosService } from '../services/turnosService'
import { useAuth } from '../context/AuthContext'

function Badge({ estado }) {
  return <span className={`badge badge-${estado}`}>{estado}</span>
}

function Fila({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ color: 'var(--text3)', fontSize: 12 }}>{label}</span>
      <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
    </div>
  )
}

export default function TurnoDetallePage() {
  const { id } = useParams()
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [turno, setTurno] = useState(null)
  const [historial, setHistorial] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [accionCargando, setAccionCargando] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')

  async function cargar() {
    setCargando(true); setError('')
    try {
      const [t, h] = await Promise.all([
        turnosService.obtener(id),
        turnosService.historial(id)
      ])
      setTurno(t)
      setHistorial(h)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar el turno')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => { cargar() }, [id])

  async function ejecutarAccion(accion) {
    setAccionCargando(accion); setError(''); setMensajeExito('')
    try {
      if (accion === 'cancelar') await turnosService.cancelar(id)
      if (accion === 'confirmar') await turnosService.confirmar(id)
      if (accion === 'realizar') await turnosService.realizar(id)
      setMensajeExito(`Turno ${accion === 'realizar' ? 'marcado como realizado' : accion + 'do'} correctamente`)
      await cargar()
    } catch (err) {
      setError(err.response?.data?.error || `Error al ${accion} el turno`)
    } finally {
      setAccionCargando('')
    }
  }

  if (cargando) return <div className="spinner" style={{ marginTop: 80 }} />
  if (error && !turno) return (
    <div style={{ padding: 40, textAlign: 'center' }}>
      <div className="alert alert-error" style={{ display: 'inline-block' }}>{error}</div>
      <br /><button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => navigate('/turnos')}>← Volver</button>
    </div>
  )
  if (!turno) return null

  const esPropietario = usuario?.id === turno.estudianteId
  const esTutor = usuario?.rol === 'tutor'
  const esAdmin = usuario?.rol === 'admin'

  // Determinar si el usuario es el tutor asignado (necesitaría verificar perfilTutorId)
  // Por simplicidad visual, los botones de tutor se muestran si rol === tutor (el back verifica)
  const puedeConfirmar = (esTutor || esAdmin) && turno.estado === 'solicitado'
  const puedeRealizar = (esTutor || esAdmin) && turno.estado === 'confirmado'
  const puedeCancelar = (esPropietario || esTutor || esAdmin) && ['solicitado', 'confirmado'].includes(turno.estado)
  const puedeEditar = (esPropietario || esAdmin) && turno.estado !== 'realizado' && turno.estado !== 'cancelado'

  return (
    <div style={{ padding: '24px', maxWidth: 700, margin: '0 auto' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/turnos')} style={{ marginBottom: 20 }}>
        ← Volver a turnos
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Turno #{turno.id}</h1>
        <Badge estado={turno.estado} />
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {mensajeExito && <div className="alert alert-success">{mensajeExito}</div>}

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Información del turno</h3>
        <Fila label="Tutor" value={`${turno.Tutor?.nombre || '—'} (${turno.Tutor?.especialidad})`} />
        <Fila label="Fecha" value={turno.fecha} />
        <Fila label="Horario" value={`${turno.horaInicio} – ${turno.horaFin}`} />
        <Fila label="Tema" value={turno.tema} />
        <Fila label="Modalidad" value={turno.modalidad} />
        {turno.observaciones && <Fila label="Observaciones" value={turno.observaciones} />}
      </div>

      {/* Acciones */}
      {(puedeConfirmar || puedeRealizar || puedeCancelar || puedeEditar) && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Acciones</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {puedeConfirmar && (
              <button className="btn btn-success btn-sm" onClick={() => ejecutarAccion('confirmar')} disabled={!!accionCargando}>
                {accionCargando === 'confirmar' ? '...' : '✓ Confirmar'}
              </button>
            )}
            {puedeRealizar && (
              <button className="btn btn-primary btn-sm" onClick={() => ejecutarAccion('realizar')} disabled={!!accionCargando}>
                {accionCargando === 'realizar' ? '...' : '✔ Marcar realizado'}
              </button>
            )}
            {puedeEditar && (
              <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/turnos/${id}/editar`)} disabled={!!accionCargando}>
                ✎ Editar
              </button>
            )}
            {puedeCancelar && (
              <button className="btn btn-danger btn-sm" onClick={() => ejecutarAccion('cancelar')} disabled={!!accionCargando}>
                {accionCargando === 'cancelar' ? '...' : '✕ Cancelar'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Historial */}
      <div className="card">
        <h3 style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Historial de cambios</h3>
        {historial.length === 0 ? (
          <p style={{ color: 'var(--text3)', fontSize: 13 }}>Sin registros aún</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {historial.map(h => (
              <div key={h.id} style={{
                background: 'var(--bg3)', borderRadius: 6, padding: '10px 14px',
                borderLeft: '3px solid var(--accent)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 12, color: 'var(--accent2)' }}>{h.accion}</span>
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                    {new Date(h.fechaHora).toLocaleString('es-AR')}
                  </span>
                </div>
                {h.valorNuevo && (
                  <span style={{ fontSize: 11, color: 'var(--text2)' }}>
                    → {h.valorNuevo}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
