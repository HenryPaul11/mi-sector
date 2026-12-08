import { Link, useLocation } from 'react-router-dom'

export default function EnlaceDetalle({ reporteId, children, ...props }) {
  const location = useLocation()
  // Los duplicados se consultan sobre el listado, sin abrir otro formulario detrás.
  const fondo = location.pathname === '/nuevo'
    ? location.state?.fondo || { ...location, pathname: '/reportes', state: null }
    : location
  return <Link {...props} to={`/reportes/${reporteId}`} state={{ fondo }}>{children}</Link>
}
