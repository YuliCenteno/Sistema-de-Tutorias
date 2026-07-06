import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ fontSize: 60, marginBottom: 16 }}>🔍</div>
      <h1 style={{ fontSize: 48, fontWeight: 800, color: 'var(--text3)' }}>404</h1>
      <p style={{ color: 'var(--text2)', marginTop: 8, marginBottom: 24 }}>Esta página no existe</p>
      <button className="btn btn-primary" onClick={() => navigate('/turnos')}>Ir a turnos</button>
    </div>
  )
}
