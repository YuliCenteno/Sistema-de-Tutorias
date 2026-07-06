import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, roles }) {
  const { usuario, cargando } = useAuth()

  if (cargando) return <div className="spinner" style={{ marginTop: 80 }} />

  if (!usuario) return <Navigate to="/login" replace />

  if (roles && !roles.includes(usuario.rol)) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <p style={{ color: 'var(--danger)', fontSize: 18 }}>⛔ Sin permisos para ver esta página</p>
      </div>
    )
  }

  return children
}
