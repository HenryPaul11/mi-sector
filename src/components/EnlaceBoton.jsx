import { Link, useLocation } from 'react-router-dom'
import styles from './EnlaceBoton.module.css'

export default function EnlaceBoton({ to, children, variante = 'primario' }) {
  const location = useLocation()
  return <Link to={to} state={to === '/nuevo' ? { fondo: location } : undefined} className={`${styles.boton} ${styles[variante]}`}>{children}</Link>
}
