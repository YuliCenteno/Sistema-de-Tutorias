import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import TurnosPage from './pages/TurnosPage'
import TurnoDetallePage from './pages/TurnoDetallePage'
import TurnoFormPage from './pages/TurnoFormPage'
import ResumenPage from './pages/ResumenPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Públicas */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Redirige raíz a /turnos */}
          <Route path="/" element={<Navigate to="/turnos" replace />} />

          {/* Protegidas */}
          <Route path="/turnos" element={
            <ProtectedRoute><TurnosPage /></ProtectedRoute>
          } />
          <Route path="/turnos/nuevo" element={
            <ProtectedRoute roles={['estudiante', 'admin']}><TurnoFormPage /></ProtectedRoute>
          } />
          <Route path="/turnos/:id" element={
            <ProtectedRoute><TurnoDetallePage /></ProtectedRoute>
          } />
          <Route path="/turnos/:id/editar" element={
            <ProtectedRoute roles={['estudiante', 'admin']}><TurnoFormPage /></ProtectedRoute>
          } />
          <Route path="/resumen" element={
            <ProtectedRoute roles={['admin', 'tutor']}><ResumenPage /></ProtectedRoute>
          } />

          {/* Wildcard 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
