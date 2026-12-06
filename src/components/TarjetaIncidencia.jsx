import Icono from './Icono'
import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import InsigniaEstado from './InsigniaEstado'
import { CATEGORIAS, ZONAS } from '../data/reportes'
import { reportesService } from '../services/reportesService'
import styles from './TarjetaIncidencia.module.css'

/**
 * TarjetaIncidencia - RF03, RF06, RF07
 * Props: reporte (object), onValidar (fn), onEliminar (fn, opcional)
 */
export default function TarjetaIncidencia({ reporte, onValidar, onEliminar, compacta = false }) {
  const navigate = useNavigate()
  const { puede } = useAuth()
  const categoriaLabel = CATEGORIAS.find((c) => c.id === reporte.categoria)?.label || reporte.categoria
  const zonaLabel = ZONAS.find((z) => z.id === reporte.zona)?.label || reporte.zona
  const { nivel, color } = reportesService.prioridad(reporte.validaciones)

  if (compacta) {
    const iconos = { baches: 'via', luminarias: 'luz', basura: 'eliminar', agua: 'agua', senalizacion: 'aviso', accesibilidad: 'accesibilidad' }
    return (
      <article className={`${styles.card} ${styles.compacta}`} aria-label={`Reporte: ${reporte.titulo}`}>
        <div className={styles.categoriaResumen}>
          <span className={styles.iconoCategoria}><Icono nombre={iconos[reporte.categoria] || 'ubicacion'} /></span>
          <span>{categoriaLabel}</span>
          <InsigniaEstado estado={reporte.estado} />
        </div>
        <h3 className={styles.tituloResumen}>{reporte.titulo}</h3>
        <div className={styles.pieResumen}>
          <span>Zona: {zonaLabel}</span>
          <Link to={`/reportes/${reporte.id}`} aria-label={`Ver detalle del reporte: ${reporte.titulo}`}>Ver detalle</Link>
        </div>
      </article>
    )
  }

  return (
    <article className={styles.card} aria-label={`Reporte: ${reporte.titulo}`}>
      <header className={styles.cardHeader}>
        <h3 className={styles.titulo}>{reporte.titulo}</h3>
        <div className={styles.badges}>
          {/* RF07 - Prioridad */}
          <span
            className={styles.prioridad}
            style={{ background: color }}
            aria-label={`Prioridad: ${nivel}`}
          >
            {nivel}
          </span>
          <InsigniaEstado estado={reporte.estado} />
        </div>
      </header>

      <p className={styles.descripcion}>{reporte.descripcion}</p>

      <dl className={styles.meta}>
        <div><dt>Categoría</dt><dd>{categoriaLabel}</dd></div>
        <div><dt>Zona</dt><dd>{zonaLabel}</dd></div>
        <div><dt>Fecha</dt><dd>{reporte.fecha}</dd></div>
        <div>
          <dt>Validaciones</dt>
          <dd><span className={styles.votos}><Icono nombre="validar" /> {reporte.validaciones}</span></dd>
        </div>
      </dl>

      {/* Miniatura de evidencias si las tiene */}
      {reporte.evidencias?.length > 0 && (
        <div className={styles.miniaturas} aria-label="Evidencias">
          {reporte.evidencias.slice(0, 3).map((src, i) => (
            <img key={i} src={src} alt={`Evidencia ${i + 1}`} className={styles.miniatura} />
          ))}
        </div>
      )}

      <div className={styles.acciones}>
        {puede('validar_reporte') && <button
          className={styles.btnValidar}
          onClick={() => onValidar && onValidar(reporte.id)}
          aria-label={`Validar reporte: ${reporte.titulo}`}
        >
          <Icono nombre="validar" /> Validar
        </button>}
        <button
          className={styles.btnDetalle}
          onClick={() => navigate(`/reportes/${reporte.id}`)}
          aria-label={`Ver detalle del reporte: ${reporte.titulo}`}
        >
          Ver detalle
        </button>
        {onEliminar && (
          <button
            className={styles.btnEliminar}
            onClick={() => onEliminar(reporte.id)}
            aria-label={`Eliminar reporte: ${reporte.titulo}`}
          >
            <Icono nombre="eliminar" /> Eliminar
          </button>
        )}
      </div>
    </article>
  )
}
