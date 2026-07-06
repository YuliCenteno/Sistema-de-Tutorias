import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { turnosService } from '../services/turnosService'
import { useAuth } from '../context/AuthContext'

function Badge({ estado }) {
  return <span className={`badge badge-${estado}`}>{estado}</span>
}

export default function TurnosPage() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [turnos, setTurnos] = useState([])
  const [total, setTotal] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [filtros, setFiltros] = useState({ fecha: '', estado: '', tutorId: '', especialidad: '' })
  const [pagina, setPagina] = useState(1)
  const [sortBy, setSortBy] = useState('fecha')
  const [order, setOrder] = useState('ASC')
  const limit = 10

  const cargarTurnos = useCallback(async () => {
    setCargando(true); setError('')
    try {
      const params = { page: pagina, limit, sortBy, order }
      if (filtros.fecha) params.fecha = filtros.fecha
      if (filtros.estado) params.estado = filtros.estado
      if (filtros.tutorId) params.tutorId = filtros.tutorId
      if (filtros.especialidad) params.especialidad = filtros.especialidad
      const data = await turnosService.listar(params)
      setTurnos(data.turnos)
      setTotal(data.total)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar turnos')
    } finally {
      setCargando(false)
    }
  }, [pagina, sortBy, order, filtros])

  useEffect(() => { cargarTurnos() }, [cargarTurnos])

  function handleFiltro(e) {
    setFiltros(f => ({ ...f, [e.target.name]: e.target.value }))
    setPagina(1)
  }

  function limpiarFiltros() {
    setFiltros({ fecha: '', estado: '', tutorId: '', especialidad: '' })
    setPagina(1)
  }

  const totalPaginas = Math.ceil(total / limit)

  return (
    <div style={{ padding: '24px', maxWidth: 1100, margin: '0 auto' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Turnos</h1>
          <p>{total} turno{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}</p>
        </div>
        {usuario?.rol === 'estudiante' && (
          <button className="btn btn-primary" onClick={() => navigate('/turnos/nuevo')}>
            + Solicitar turno
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 4 }}>Fecha</label>
            <input type="date" name="fecha" value={filtros.fecha} onChange={handleFiltro} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 4 }}>Estado</label>
            <select name="estado" value={filtros.estado} onChange={handleFiltro}>
              <option value="">Todos</option>
              <option value="solicitado">Solicitado</option>
              <option value="confirmado">Confirmado</option>
              <option value="cancelado">Cancelado</option>
              <option value="realizado">Realizado</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 4 }}>Especialidad</label>
            <select name="especialidad" value={filtros.especialidad} onChange={handleFiltro}>
              <option value="">Todas</option>
              <option value="backend">Backend</option>
              <option value="frontend">Frontend</option>
              <option value="testing">Testing</option>
              <option value="seguridad">Seguridad</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-ghost btn-sm" onClick={limpiarFiltros} style={{ width: '100%' }}>
              Limpiar filtros
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>Ordenar por:</span>
          <select style={{ width: 'auto' }} value={sortBy} onChange={e => { setSortBy(e.target.value); setPagina(1) }}>
            <option value="fecha">Fecha</option>
            <option value="estado">Estado</option>
            <option value="tema">Tema</option>
          </select>
          <select style={{ width: 'auto' }} value={order} onChange={e => { setOrder(e.target.value); setPagina(1) }}>
            <option value="ASC">Ascendente</option>
            <option value="DESC">Descendente</option>
          </select>
        </div>
      </div>

      {/* Tabla */}
      {error && <div className="alert alert-error">{error}</div>}
      {cargando ? (
        <div className="spinner" />
      ) : turnos.length === 0 ? (
        <div className="empty-state card">
          <div className="icon">📋</div>
          <p>No hay turnos con los filtros seleccionados</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Horario</th>
                <th>Tutor</th>
                <th>Tema</th>
                <th>Modalidad</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {turnos.map(t => (
                <tr key={t.id}>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{t.fecha}</td>
                  <td style={{ color: 'var(--text2)', fontSize: 12 }}>{t.horaInicio} – {t.horaFin}</td>
                  <td>{t.Tutor?.nombre || '—'}<br/><span style={{ fontSize: 11, color: 'var(--text3)' }}>{t.Tutor?.especialidad}</span></td>
                  <td>{t.tema}</td>
                  <td style={{ fontSize: 12 }}>{t.modalidad}</td>
                  <td><Badge estado={t.estado} /></td>
                  <td>
                    <Link to={`/turnos/${t.id}`} className="btn btn-ghost btn-sm">Ver</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setPagina(p => p - 1)} disabled={pagina === 1}>← Anterior</button>
          <span style={{ padding: '5px 12px', color: 'var(--text2)', fontSize: 13 }}>
            Pág. {pagina} de {totalPaginas}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={() => setPagina(p => p + 1)} disabled={pagina === totalPaginas}>Siguiente →</button>
        </div>
      )}
    </div>
  )
}
