import { ESTADOS } from '../data/reportes'
import styles from './InsigniaEstado.module.css'

/**
 * InsigniaEstado - componente reutilizable para mostrar el estado de un reporte.
 * Props: estado (string)
 */
export default function InsigniaEstado({ estado }) {
  const info = ESTADOS.find((e) => e.id === estado)
  if (!info) return null

  return (
    <span
      className={styles.badge}
      style={{ backgroundColor: info.color }}
      aria-label={`Estado: ${info.label}`}
    >
      {info.label}
    </span>
  )
}
