import { useState } from 'react'
import { AuthContext } from './useAuth'
import { verificarCredenciales, registrarCiudadano, tienePermiso } from '../data/usuarios'

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [error, setError]     = useState('')

  const login = (email, password) => {
    const encontrado = verificarCredenciales(email, password)
    if (!encontrado) { setError('Correo o contraseña incorrectos.'); return false }
    setUsuario(encontrado)
    setError('')
    return true
  }

  const registro = (datos) => {
    try {
      const nuevo = registrarCiudadano(datos)
      const sesion = verificarCredenciales(nuevo.email, datos.password)
      setUsuario(sesion)
      setError('')
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  const logout = () => setUsuario(null)

  const puede = (accion) => tienePermiso(usuario, accion)

  return (
    <AuthContext.Provider value={{ usuario, login, registro, logout, puede, error, setError }}>
      {children}
    </AuthContext.Provider>
  )
}
