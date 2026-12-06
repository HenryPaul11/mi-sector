import { Link } from 'react-router-dom'
import styles from './EnlaceBoton.module.css'

export default function EnlaceBoton({ to, children, variante = 'primario' }) {
  return <Link to={to} className={`${styles.boton} ${styles[variante]}`}>{children}</Link>
}
