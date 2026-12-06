import { createContext, useContext, useState } from 'react'

// Usuarios simulados con roles
const USUARIOS = [
  { id: 1, nombre: 'Juan Pérez',      email: 'ciudadano@misector.com',  password: '123456', rol: 'ciudadano'  },
  { id: 2, nombre: 'Mod. García',     email: 'moderador@misector.com',  password: '123456', rol: 'moderador'  },
  { id: 3, nombre: 'Gest. Morales',   email: 'gestor@misector.com',     password: '123456', rol: 'gestor'     },
  { id: 4, nombre: 'Admin. Sistema',  email: 'admin@misector.com',      password: '123456', rol: 'admin'      },
]

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [error, setError] = useState('')

  const login = (email, password) => {
    const found = USUARIOS.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    )
    if (!found) {
      setError('Correo o contraseña incorrectos.')
      return false
    }
    const { password: _pw, ...seguro } = found
    setUsuario(seguro)
    setError('')
    return true
  }

  const logout = () => setUsuario(null)

  const puede = (accion) => {
    if (!usuario) return false
    const permisos = {
      ciudadano:  ['crear_reporte', 'validar_reporte', 'ver_mis_reportes'],
      moderador:  ['validar_reporte', 'fusionar_reportes', 'ocultar_reportes', 'moderar'],
      gestor:     ['validar_reporte', 'cambiar_estado', 'ver_auditoria'],
      admin:      ['validar_reporte', 'cambiar_estado', 'fusionar_reportes', 'ocultar_reportes', 'moderar', 'ver_estadisticas', 'ver_auditoria', 'admin'],
    }
    return permisos[usuario.rol]?.includes(accion) ?? false
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout, puede, error, setError }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
