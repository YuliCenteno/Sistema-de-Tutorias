import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    try {
      const guardado = sessionStorage.getItem('auth')
      if (guardado) setUsuario(JSON.parse(guardado))
    } catch {}
    setCargando(false)
  }, [])

  function login(datos) {
    setUsuario(datos)
    sessionStorage.setItem('auth', JSON.stringify(datos))
  }

  function logout() {
    setUsuario(null)
    sessionStorage.removeItem('auth')
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout, cargando }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
