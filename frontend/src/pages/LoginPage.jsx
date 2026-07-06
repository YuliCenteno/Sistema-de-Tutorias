import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/authService'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.email || !form.password) { setError('Completá todos los campos'); return }
    setCargando(true)
    try {
      const datos = await authService.login(form)
      login(datos)
      navigate('/turnos')
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>📚</div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>TutorApp</h1>
          <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 4 }}>Sistema de gestión de tutorías</p>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 18 }}>Iniciar sesión</h2>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" placeholder="tu@email.com" value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={cargando}>
              {cargando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text2)' }}>
            ¿No tenés cuenta? <Link to="/register">Registrate</Link>
          </p>
        </div>

        <div className="card" style={{ marginTop: 16, fontSize: 12, color: 'var(--text3)' }}>
          <p style={{ fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Usuarios de prueba (pass: password123)</p>
          <p>admin@tutorias.com — admin</p>
          <p>marina@tutorias.com — tutor</p>
          <p>tomas@tutorias.com — estudiante</p>
        </div>
      </div>
    </div>
  )
}
