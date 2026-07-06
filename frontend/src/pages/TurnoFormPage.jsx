import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { turnosService } from '../services/turnosService'
import { tutoresService } from '../services/tutoresService'
import { useAuth } from '../context/AuthContext'

export default function TurnoFormPage() {
  const { id } = useParams() // si existe, es edición
  const esEdicion = !!id
  const navigate = useNavigate()
  const { usuario } = useAuth()

  const [form, setForm] = useState({
    tutorId: '', fecha: '', horaInicio: '', horaFin: '',
    tema: '', modalidad: 'virtual', observaciones: ''
  })
  const [tutores, setTutores] = useState([])
  const [error, setError] = useState('')
  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(false)
  const [cargandoInicial, setCargandoInicial] = useState(true)

  useEffect(() => {
    async function init() {
      try {
        const t = await tutoresService.listar()
        setTutores(t)
        if (esEdicion) {
          const turno = await turnosService.obtener(id)
          setForm({
            tutorId: turno.tutorId,
            fecha: turno.fecha,
            horaInicio: turno.horaInicio,
            horaFin: turno.horaFin,
            tema: turno.tema,
            modalidad: turno.modalidad,
            observaciones: turno.observaciones || ''
          })
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Error al cargar datos')
      } finally {
        setCargandoInicial(false)
      }
    }
    init()
  }, [id])

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setErrores(ev => ({ ...ev, [e.target.name]: '' }))
    setError('')
  }

  function validar() {
    const errs = {}
    if (!form.tutorId) errs.tutorId = 'Seleccioná un tutor'
    if (!form.fecha) errs.fecha = 'La fecha es obligatoria'
    if (!form.horaInicio) errs.horaInicio = 'La hora de inicio es obligatoria'
    if (!form.horaFin) errs.horaFin = 'La hora de fin es obligatoria'
    if (form.horaInicio && form.horaFin && form.horaInicio >= form.horaFin)
      errs.horaFin = 'La hora de fin debe ser mayor que la de inicio'
    if (!form.tema) errs.tema = 'El tema es obligatorio'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validar()
    if (Object.keys(errs).length > 0) { setErrores(errs); return }

    setCargando(true); setError('')
    try {
      const datos = {
        tutorId: parseInt(form.tutorId),
        fecha: form.fecha,
        horaInicio: form.horaInicio,
        horaFin: form.horaFin,
        tema: form.tema,
        modalidad: form.modalidad,
        observaciones: form.observaciones || undefined
      }
      if (esEdicion) {
        await turnosService.editar(id, datos)
        navigate(`/turnos/${id}`)
      } else {
        const nuevo = await turnosService.crear(datos)
        navigate(`/turnos/${nuevo.id}`)
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar el turno')
    } finally {
      setCargando(false)
    }
  }

  if (cargandoInicial) return <div className="spinner" style={{ marginTop: 80 }} />

  return (
    <div style={{ padding: '24px', maxWidth: 560, margin: '0 auto' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(esEdicion ? `/turnos/${id}` : '/turnos')} style={{ marginBottom: 20 }}>
        ← Volver
      </button>

      <div className="page-header">
        <h1>{esEdicion ? 'Editar turno' : 'Solicitar turno'}</h1>
        <p>{esEdicion ? 'Modificá los datos del turno' : 'Reservá un espacio con un tutor'}</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tutor *</label>
            <select name="tutorId" value={form.tutorId} onChange={handleChange}>
              <option value="">Seleccioná un tutor</option>
              {tutores.map(t => (
                <option key={t.id} value={t.id}>
                  {t.nombre} — {t.especialidad} (disponible: {Array.isArray(t.diasDisponibles) ? t.diasDisponibles.join(', ') : t.diasDisponibles})
                </option>
              ))}
            </select>
            {errores.tutorId && <div className="form-error">{errores.tutorId}</div>}
          </div>

          <div className="form-group">
            <label>Fecha *</label>
            <input type="date" name="fecha" value={form.fecha} onChange={handleChange} />
            {errores.fecha && <div className="form-error">{errores.fecha}</div>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>Hora inicio *</label>
              <input type="time" name="horaInicio" value={form.horaInicio} onChange={handleChange} />
              {errores.horaInicio && <div className="form-error">{errores.horaInicio}</div>}
            </div>
            <div className="form-group">
              <label>Hora fin *</label>
              <input type="time" name="horaFin" value={form.horaFin} onChange={handleChange} />
              {errores.horaFin && <div className="form-error">{errores.horaFin}</div>}
            </div>
          </div>

          <div className="form-group">
            <label>Tema *</label>
            <input name="tema" placeholder="Ej: JWT y middlewares" value={form.tema} onChange={handleChange} />
            {errores.tema && <div className="form-error">{errores.tema}</div>}
          </div>

          <div className="form-group">
            <label>Modalidad *</label>
            <select name="modalidad" value={form.modalidad} onChange={handleChange}>
              <option value="virtual">Virtual</option>
              <option value="presencial">Presencial</option>
            </select>
          </div>

          <div className="form-group">
            <label>Observaciones <span style={{ color: 'var(--text3)' }}>(opcional)</span></label>
            <textarea name="observaciones" rows={3} placeholder="Comentarios adicionales..." value={form.observaciones} onChange={handleChange} />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={cargando} style={{ flex: 1, justifyContent: 'center' }}>
              {cargando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Solicitar turno'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
