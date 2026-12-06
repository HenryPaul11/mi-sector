import { useState } from 'react'
import { tienePermiso } from '../data/roles'
import { AuthContext } from './useAuth'

// Usuarios simulados con roles
const USUARIOS = [
  { id: 1, nombre: 'Juan Pérez',      email: 'ciudadano@misector.com',  password: '123456', rol: 'ciudadano'  },
  { id: 2, nombre: 'Mod. García',     email: 'moderador@misector.com',  password: '123456', rol: 'moderador'  },
  { id: 3, nombre: 'Gest. Morales',   email: 'gestor@misector.com',     password: '123456', rol: 'gestor'     },
  { id: 4, nombre: 'Admin. Sistema',  email: 'admin@misector.com',      password: '123456', rol: 'admin'      },
]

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
    const { id, nombre, email: correo, rol } = found
    setUsuario({ id, nombre, email: correo, rol })
    setError('')
    return true
  }

  const logout = () => setUsuario(null)

  const puede = (accion) => {
    return tienePermiso(usuario, accion)
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout, puede, error, setError }}>
      {children}
    </AuthContext.Provider>
  )
}
