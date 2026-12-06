import Icono from './Icono'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * RutaProtegida - redirige al login si no hay sesión activa.
 * Si se pasa `permiso`, también verifica que el rol tenga ese permiso.
 */
export default function RutaProtegida({ children, permiso }) {
  const { usuario, puede } = useAuth()
  const location = useLocation()

  if (!usuario) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (permiso && !puede(permiso)) {
    return (
      <main style={{ textAlign: 'center', padding: '4rem 1rem', color: '#94a3b8' }}>
        <p style={{ fontSize: '1.1rem' }}><Icono nombre="prohibido" /> No tienes permiso para acceder a esta sección.</p>
      </main>
    )
  }

  return children
}
