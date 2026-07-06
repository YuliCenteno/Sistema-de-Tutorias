import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const rolColor = { admin: '#a78bfa', tutor: '#22c55e', estudiante: '#3b82f6' }

  return (
    <nav style={{
      background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
      padding: '0 24px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', height: 56, position: 'sticky', top: 0, zIndex: 50
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Link to="/" style={{ color: 'var(--accent2)', fontWeight: 700, fontSize: 16, letterSpacing: '-0.3px' }}>
          📚 TutorApp
        </Link>
        {usuario && (
          <div style={{ display: 'flex', gap: 16 }}>
            <Link to="/turnos" style={{ color: 'var(--text2)', fontSize: 13 }}>Turnos</Link>
            {(usuario.rol === 'admin' || usuario.rol === 'tutor') && (
              <Link to="/resumen" style={{ color: 'var(--text2)', fontSize: 13 }}>Resumen</Link>
            )}
          </div>
        )}
      </div>
      {usuario && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12, color: rolColor[usuario.rol] || 'var(--text2)' }}>
            {usuario.nombre} · {usuario.rol}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Salir</button>
        </div>
      )}
    </nav>
  )
}
