import { useState, useEffect } from 'react'
import { turnosService } from '../services/turnosService'

function StatCard({ label, value, color }) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 32, fontWeight: 700, color: color || 'var(--accent2)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{label}</div>
    </div>
  )
}

export default function ResumenPage() {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    turnosService.resumen()
      .then(setDatos)
      .catch(err => setError(err.response?.data?.error || 'Error al cargar resumen'))
      .finally(() => setCargando(false))
  }, [])

  if (cargando) return <div className="spinner" style={{ marginTop: 80 }} />
  if (error) return <div className="alert alert-error" style={{ margin: 40 }}>{error}</div>
  if (!datos) return null

  const { turnosHoy, pendientes, turnosPorTutor, temasMasSolicitados, totalPorEstado } = datos

  const temasOrdenados = Object.entries(temasMasSolicitados || {})
    .sort((a, b) => b[1] - a[1]).slice(0, 5)

  const tutoresOrdenados = Object.entries(turnosPorTutor || {})
    .sort((a, b) => b[1] - a[1])

  return (
    <div style={{ padding: '24px', maxWidth: 1000, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Panel de administración</h1>
        <p>Resumen general del sistema de tutorías</p>
      </div>

      {/* KPIs principales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Turnos hoy" value={turnosHoy} color="var(--info)" />
        <StatCard label="Pendientes de confirmar" value={pendientes} color="var(--warning)" />
        <StatCard label="Confirmados" value={totalPorEstado?.confirmado || 0} color="var(--success)" />
        <StatCard label="Realizados" value={totalPorEstado?.realizado || 0} color="var(--accent2)" />
        <StatCard label="Cancelados" value={totalPorEstado?.cancelado || 0} color="var(--danger)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Turnos por tutor */}
        <div className="card">
          <h3 style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Turnos por tutor
          </h3>
          {tutoresOrdenados.length === 0 ? (
            <p style={{ color: 'var(--text3)', fontSize: 13 }}>Sin datos</p>
          ) : tutoresOrdenados.map(([nombre, cant]) => (
            <div key={nombre} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13 }}>{nombre}</span>
              <span style={{
                background: 'var(--bg3)', border: '1px solid var(--border)',
                borderRadius: 4, padding: '2px 8px', fontSize: 12, fontWeight: 600
              }}>{cant}</span>
            </div>
          ))}
        </div>

        {/* Temas más solicitados */}
        <div className="card">
          <h3 style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Temas más solicitados
          </h3>
          {temasOrdenados.length === 0 ? (
            <p style={{ color: 'var(--text3)', fontSize: 13 }}>Sin datos</p>
          ) : temasOrdenados.map(([tema, cant], i) => (
            <div key={tema} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13 }}>#{i + 1} {tema}</span>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>{cant} turno{cant !== 1 ? 's' : ''}</span>
              </div>
              <div style={{ height: 4, background: 'var(--border)', borderRadius: 2 }}>
                <div style={{
                  height: '100%', borderRadius: 2,
                  background: 'var(--accent)',
                  width: `${(cant / (temasOrdenados[0][1] || 1)) * 100}%`
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
