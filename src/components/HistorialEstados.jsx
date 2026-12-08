import InsigniaEstado from './InsigniaEstado'
import styles from './HistorialEstados.module.css'

const fechaLocal = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Guayaquil',
})

function formatearFecha(str) {
  if (!str) return null
  try { return fechaLocal.format(new Date(str)) } catch { return str }
}

/**
 * HistorialEstados - RF09
 * Muestra el historial de cambios de estado con fecha, responsable y nota del gestor.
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
              {formatearFecha(h.fecha)} · {h.responsable}
            </span>

            {/* Información contextual del gestor */}
            {(h.encargado || h.notaGestor || h.fechaEstimada || h.fechaResolucion) && (
              <div className={styles.notaGestor}>
                {h.encargado && (
                  <p className={styles.notaFila}>
                    <span className={styles.notaEtiqueta}>Encargado:</span> {h.encargado}
                  </p>
                )}
                {h.fechaEstimada && (
                  <p className={styles.notaFila}>
                    <span className={styles.notaEtiqueta}>Inicio estimado:</span> {h.fechaEstimada}
                  </p>
                )}
                {h.fechaResolucion && (
                  <p className={styles.notaFila}>
                    <span className={styles.notaEtiqueta}>Resuelto el:</span> {h.fechaResolucion}
                  </p>
                )}
                {h.notaGestor && (
                  <p className={styles.notaTexto}>{h.notaGestor}</p>
                )}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
