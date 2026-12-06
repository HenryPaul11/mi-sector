import InsigniaEstado from './InsigniaEstado'
import styles from './HistorialEstados.module.css'

/**
 * HistorialEstados - RF09 - historial de cambios de estado con fecha y responsable.
 * Props: historial (array de { id, estado, fecha, responsable })
 */
export default function HistorialEstados({ historial }) {
  if (!historial || historial.length === 0) {
    return <p className={styles.vacio}>Sin historial registrado.</p>
  }

  return (
    <ol className={styles.lista} aria-label="Historial de estados">
      {historial.map((h) => (
        <li key={h.id} className={styles.item}>
          <div className={styles.linea} aria-hidden="true" />
          <div className={styles.contenido}>
            <InsigniaEstado estado={h.estado} />
            <span className={styles.meta}>
              {h.fecha} · {h.responsable}
            </span>
          </div>
        </li>
      ))}
    </ol>
  )
}
