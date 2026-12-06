import Icono from '../components/Icono'
import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import InsigniaEstado from '../components/InsigniaEstado'
import HistorialEstados from '../components/HistorialEstados'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/AuthContext'
import { CATEGORIAS, ESTADOS, ZONAS } from '../data/reportes'
import styles from './DetalleReporte.module.css'

export default function DetalleReporte() {
  const { id } = useParams()
  const { usuario, puede } = useAuth()
  const [reporte, setReporte] = useState(null)
  const [historial, setHistorial] = useState([])
  const [noEncontrado, setNoEncontrado] = useState(false)
  const [imgActiva, setImgActiva] = useState(null)

  const recargar = () => {
    const r = reportesService.obtenerPorId(id)
    if (r) {
      setReporte(r)
      setHistorial(reportesService.historial(id))
    } else {
      setNoEncontrado(true)
    }
  }

  useEffect(() => { recargar() }, [id])

  const handleValidar = () => {
    reportesService.validar(id)
    recargar()
  }

  const handleCambiarEstado = (nuevoEstado) => {
    reportesService.cambiarEstado(id, nuevoEstado, usuario?.nombre)
    recargar()
  }

  if (noEncontrado) {
    return (
      <main className={styles.page}>
        <p className={styles.noEncontrado}>Reporte no encontrado.</p>
        <Link to="/reportes" className={styles.volver}>← Volver a reportes</Link>
      </main>
    )
  }

  if (!reporte) return null

  const categoriaLabel = CATEGORIAS.find((c) => c.id === reporte.categoria)?.label || reporte.categoria
  const zonaLabel = ZONAS.find((z) => z.id === reporte.zona)?.label || reporte.zona

  return (
    <main className={styles.page}>
      <Link to="/reportes" className={styles.volver}>← Volver a reportes</Link>

      <article className={styles.card}>
        <header className={styles.encabezado}>
          <h1 className={styles.titulo}>{reporte.titulo}</h1>
          <InsigniaEstado estado={reporte.estado} />
        </header>

        <p className={styles.descripcion}>{reporte.descripcion}</p>

        <dl className={styles.meta}>
          <div><dt>Categoría</dt><dd>{categoriaLabel}</dd></div>
          <div><dt>Zona</dt><dd>{zonaLabel}</dd></div>
          <div><dt>Fecha</dt><dd>{reporte.fecha}</dd></div>
          <div><dt>Autor</dt><dd>{reporte.autor}</dd></div>
          <div>
            <dt>Validaciones</dt>
            <dd className={styles.votos}><Icono nombre="validar" /> {reporte.validaciones}</dd>
          </div>
        </dl>

        {/* RF02 - Galería de evidencias */}
        {reporte.evidencias?.length > 0 && (
          <>
            <hr className={styles.separador} />
            <section aria-label="Evidencias fotográficas">
              <h2 className={styles.seccionTitulo}>Evidencias ({reporte.evidencias.length})</h2>
              <div className={styles.galeria}>
                {reporte.evidencias.map((src, i) => (
                  <button
                    key={i}
                    className={styles.miniatura}
                    onClick={() => setImgActiva(src)}
                    aria-label={`Ver evidencia ${i + 1}`}
                  >
                    <img src={src} alt={`Evidencia ${i + 1}`} />
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        <hr className={styles.separador} />

        {/* RF06 - Validar (ciudadano, gestor, admin) */}
        {puede('validar_reporte') && (
          <div className={styles.accionValidar}>
            <button className={styles.btnValidar} onClick={handleValidar}>
              <Icono nombre="validar" /> Validar este reporte
            </button>
            <span className={styles.validacionConteo}>
              {reporte.validaciones} persona{reporte.validaciones !== 1 ? 's' : ''} lo validaron
            </span>
          </div>
        )}

        {/* RF08 - Cambiar estado (gestor, admin) */}
        {puede('cambiar_estado') && (
          <>
            <hr className={styles.separador} />
            <div className={styles.accionesEstado}>
              <h2 className={styles.seccionTitulo}>Cambiar estado</h2>
              <div className={styles.estadoGrid}>
                {ESTADOS.map((e) => (
                  <button
                    key={e.id}
                    className={reporte.estado === e.id ? styles.btnEstadoActivo : styles.btnEstado}
                    onClick={() => handleCambiarEstado(e.id)}
                    aria-pressed={reporte.estado === e.id}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* RF09 - Historial de estados */}
        <hr className={styles.separador} />
        <section aria-label="Historial de estados">
          <h2 className={styles.seccionTitulo}>Historial de estados</h2>
          <HistorialEstados historial={historial} />
        </section>
      </article>

      {/* Lightbox para imagen ampliada */}
      {imgActiva && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-label="Imagen ampliada"
          onClick={() => setImgActiva(null)}
        >
          <button className={styles.cerrarLightbox} onClick={() => setImgActiva(null)} aria-label="Cerrar">×</button>
          <img src={imgActiva} alt="Evidencia ampliada" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </main>
  )
}
