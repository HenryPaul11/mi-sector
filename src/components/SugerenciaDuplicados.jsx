import Icono from './Icono'
import { useNavigate } from 'react-router-dom'
import InsigniaEstado from './InsigniaEstado'
import { reportesService } from '../services/reportesService'
import { CATEGORIAS, ZONAS } from '../data/reportes'
import styles from './SugerenciaDuplicados.module.css'

/**
 * SugerenciaDuplicados - RF05
 * Muestra reportes similares antes de confirmar el nuevo reporte.
 * Props: categoria, zona, titulo, onConfirmar (fn), onCancelar (fn)
 */
export default function SugerenciaDuplicados({ categoria, zona, titulo, onConfirmar, onCancelar }) {
  const navigate = useNavigate()
  const similares = reportesService.sugerirSimilares({ categoria, zona, titulo })

  const catLabel = (id) => CATEGORIAS.find((c) => c.id === id)?.label || id
  const zonaLabel = (id) => ZONAS.find((z) => z.id === id)?.label || id

  if (similares.length === 0) {
    // No hay similares: confirmar automáticamente
    onConfirmar()
    return null
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Reportes similares encontrados">
      <div className={styles.modal}>
        <h2 className={styles.titulo}><Icono nombre="aviso" /> Reportes similares encontrados</h2>
        <p className={styles.sub}>
          Antes de crear un reporte nuevo, verifica si el problema ya fue reportado.
          Puedes validar uno existente en lugar de crear un duplicado.
        </p>

        <ul className={styles.lista}>
          {similares.map((r) => (
            <li key={r.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitulo}>{r.titulo}</span>
                <InsigniaEstado estado={r.estado} />
              </div>
              <div className={styles.itemMeta}>
                {catLabel(r.categoria)} · {zonaLabel(r.zona)} · <Icono nombre="validar" /> {r.validaciones}
              </div>
              <button
                className={styles.btnVerExistente}
                onClick={() => navigate(`/reportes/${r.id}`)}
              >
                Ver este reporte
              </button>
            </li>
          ))}
        </ul>

        <div className={styles.acciones}>
          <button className={styles.btnCancelar} onClick={onCancelar}>
            ← Volver al formulario
          </button>
          <button className={styles.btnConfirmar} onClick={onConfirmar}>
            Crear de todas formas
          </button>
        </div>
      </div>
    </div>
  )
}
