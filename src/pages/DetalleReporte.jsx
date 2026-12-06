import { useState } from 'react'
import { useNavigate, useLocation, useParams } from 'react-router-dom'
import InsigniaEstado from '../components/InsigniaEstado'
import HistorialEstados from '../components/HistorialEstados'
import Modal from '../components/Modal'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/useAuth'
import { CATEGORIAS, ESTADOS, ZONAS } from '../data/reportes'
import styles from './DetalleReporte.module.css'

export default function DetalleReporte() {
  const { id } = useParams()
  const { usuario, puede } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const cerrar = () => location.state?.fondo ? navigate(-1) : navigate('/reportes', { replace: true })
  const [, recargar] = useState(0)
  const [imgActiva, setImgActiva] = useState(null)
  const [error, setError] = useState('')
  const reporte = reportesService.obtenerPorId(id, usuario)

  const ejecutar = (accion) => {
    try { accion(); recargar((n) => n + 1); setError('') }
    catch (err) { setError(err.message) }
  }

  if (!reporte) return <Modal titulo="Reporte no encontrado" variante="detalle" onCerrar={cerrar}>
    <p>El reporte no existe o no está disponible para consulta.</p>
  </Modal>

  const categoria = CATEGORIAS.find((c) => c.id === reporte.categoria)?.label || reporte.categoria
  const zona = ZONAS.find((z) => z.id === reporte.zona)?.label || reporte.zona
  const respaldado = reporte.respaldos?.some((v) => v.usuarioId === usuario?.id)
  const propio = reporte.autorId === usuario?.id

  return <Modal titulo={reporte.titulo} variante="detalle" onCerrar={cerrar}>
    {location.state?.mensaje && <p role="status" className="mensajeExito">{location.state.mensaje}</p>}
    {error && <p role="alert" className="mensajeError">{error}</p>}
    <div className={styles.distribucion}>
      <article className={styles.card}>
        <div className={styles.encabezado}><InsigniaEstado estado={reporte.estado} />{reporte.oculto && <strong>Oculto para la consulta pública</strong>}</div>
        {reporte.evidencias?.length > 0 ? <section aria-label="Evidencias fotográficas">
          <button className={styles.fotoPrincipal} onClick={() => setImgActiva(reporte.evidencias[0])} aria-label="Ver evidencia 1">
            <img src={reporte.evidencias[0]} alt={`Evidencia de ${reporte.titulo}`} />
          </button>
          {reporte.evidencias.length > 1 && <div className={styles.galeria}>{reporte.evidencias.slice(1).map((src, index) =>
            <button key={src + index} className={styles.miniatura} onClick={() => setImgActiva(src)} aria-label={`Ver evidencia ${index + 2}`}><img src={src} alt={`Evidencia ${index + 2}`} /></button>)}</div>}
        </section> : <div className={styles.sinEvidencia}><img src={`${import.meta.env.BASE_URL}sin-evidencia.svg`} alt="" /><p>Este reporte no tiene fotografías adjuntas.</p></div>}
        <h2 className={styles.seccionTitulo}>Descripción del problema</h2>
        <p className={styles.descripcion}>{reporte.descripcion}</p>
        <dl className={styles.meta}>
          <div><dt>Ubicación</dt><dd>{reporte.direccion || `Sector ${zona}`}</dd></div>
          <div><dt>Zona</dt><dd>{zona}</dd></div>
          <div><dt>Categoría</dt><dd>{categoria}</dd></div>
          <div><dt>Fecha</dt><dd>{reporte.fecha}</dd></div>
          <div><dt>Autor</dt><dd>{reporte.autor}</dd></div>
          <div><dt>Respaldos</dt><dd>{reporte.validaciones}</dd></div>
        </dl>
        {puede('validar_reporte') && <div className="acciones">
          <button className="botonPrincipal" disabled={propio || respaldado || reporte.oculto}
            onClick={() => ejecutar(() => reportesService.validar(id, usuario))}>
            {propio ? 'Este es tu reporte' : respaldado ? 'Ya respaldaste este reporte' : 'Validar este reporte'}
          </button><span>{reporte.validaciones} respaldos de la comunidad</span>
        </div>}
      </article>
      <aside className={styles.card}>
        {puede('cambiar_estado') && <section>
          <h2 className={styles.seccionTitulo}>Cambiar estado</h2>
          <div className={styles.estadoGrid}>{ESTADOS.map((estado) =>
            <button key={estado.id} className={reporte.estado === estado.id ? styles.btnEstadoActivo : styles.btnEstado}
              disabled={reporte.estado === estado.id} aria-pressed={reporte.estado === estado.id}
              onClick={() => ejecutar(() => reportesService.cambiarEstado(id, estado.id, usuario))}>{estado.label}</button>)}</div>
        </section>}
        <section aria-label="Historial de estados">
          <h2 className={styles.seccionTitulo}>Historial de estados</h2>
          <HistorialEstados historial={reportesService.historial(id)} />
        </section>
      </aside>
    </div>
    {imgActiva && <Modal titulo="Imagen ampliada" amplio onCerrar={() => setImgActiva(null)}>
      <img className={styles.imagenAmpliada} src={imgActiva} alt="Evidencia ampliada" />
    </Modal>}
  </Modal>
}
