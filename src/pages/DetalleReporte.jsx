import { useState } from 'react'
import { useNavigate, useLocation, useParams } from 'react-router-dom'
import InsigniaEstado from '../components/InsigniaEstado'
import HistorialEstados from '../components/HistorialEstados'
import Modal from '../components/Modal'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/useAuth'
import { CATEGORIAS, ESTADOS, ZONAS } from '../data/reportes'
import styles from './DetalleReporte.module.css'

// Campos que pide cada estado al gestor
const CAMPOS_POR_ESTADO = {
  en_revision: [
    { id: 'encargado',  label: 'Encargado de la revisión', tipo: 'text',     placeholder: 'Nombre del técnico o equipo responsable', requerido: true },
    { id: 'notaGestor', label: 'Nota de revisión',         tipo: 'textarea', placeholder: 'Describe qué se revisará o qué se encontró...', requerido: true },
  ],
  en_atencion: [
    { id: 'encargado',     label: 'Equipo encargado',          tipo: 'text',     placeholder: 'Nombre del técnico o cuadrilla',              requerido: true  },
    { id: 'fechaEstimada', label: 'Fecha estimada de inicio',  tipo: 'date',     placeholder: '',                                            requerido: true  },
    { id: 'notaGestor',    label: 'Nota de trabajo',           tipo: 'textarea', placeholder: 'Describe el plan de trabajo o las acciones a tomar...', requerido: true },
  ],
  resuelto: [
    { id: 'encargado',       label: 'Responsable del cierre',  tipo: 'text',     placeholder: 'Nombre del técnico o supervisor',             requerido: true  },
    { id: 'fechaResolucion', label: 'Fecha de resolución',     tipo: 'date',     placeholder: '',                                            requerido: true  },
    { id: 'notaGestor',      label: 'Nota de cierre',          tipo: 'textarea', placeholder: 'Describe cómo se resolvió el problema...',    requerido: true  },
  ],
  rechazado: [
    { id: 'encargado',  label: 'Responsable de la decisión', tipo: 'text',     placeholder: 'Nombre del gestor',                            requerido: false },
    { id: 'notaGestor', label: 'Motivo del rechazo',         tipo: 'textarea', placeholder: 'Explica por qué se rechaza esta incidencia...', requerido: true  },
  ],
}

function ModalCambioEstado({ estadoDestino, onConfirmar, onCerrar }) {
  const campos = CAMPOS_POR_ESTADO[estadoDestino] || []
  const estadoInfo = ESTADOS.find(e => e.id === estadoDestino)
  const [form, setForm] = useState({})
  const [errores, setErrores] = useState({})

  const cambio = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    if (errores[e.target.name]) setErrores(e2 => ({ ...e2, [e.target.name]: '' }))
  }

  const confirmar = () => {
    const nuevosErrores = {}
    for (const campo of campos) {
      if (campo.requerido && !form[campo.id]?.trim())
        nuevosErrores[campo.id] = `${campo.label} es obligatorio.`
    }
    if (Object.keys(nuevosErrores).length) { setErrores(nuevosErrores); return }
    onConfirmar(form)
  }

  return (
    <Modal titulo={`Cambiar estado a: ${estadoInfo?.label}`} onCerrar={onCerrar}>
      <p style={{ marginTop: 0, fontSize: '0.85rem', color: '#64748b' }}>
        Esta información quedará registrada en el historial del reporte y será visible para el ciudadano.
      </p>
      <div className={styles.camposNota}>
        {campos.map(campo => (
          <div key={campo.id} className={styles.campoNota}>
            <label htmlFor={`nota-${campo.id}`} className={styles.campoNotaLabel}>
              {campo.label}
              {campo.requerido && <span aria-hidden="true" style={{ color: '#ef4444' }}> *</span>}
            </label>
            {campo.tipo === 'textarea'
              ? <textarea
                  id={`nota-${campo.id}`}
                  name={campo.id}
                  rows={3}
                  maxLength={500}
                  placeholder={campo.placeholder}
                  value={form[campo.id] || ''}
                  onChange={cambio}
                  className={errores[campo.id] ? styles.inputError : styles.inputNota}
                />
              : <input
                  id={`nota-${campo.id}`}
                  name={campo.id}
                  type={campo.tipo}
                  placeholder={campo.placeholder}
                  value={form[campo.id] || ''}
                  onChange={cambio}
                  className={errores[campo.id] ? styles.inputError : styles.inputNota}
                />
            }
            {errores[campo.id] && <span className={styles.errorCampo} role="alert">{errores[campo.id]}</span>}
          </div>
        ))}
      </div>
      <div className="acciones">
        <button type="button" onClick={onCerrar}>Cancelar</button>
        <button
          type="button"
          className="botonPrincipal"
          style={{ background: estadoInfo?.color, borderColor: estadoInfo?.color }}
          onClick={confirmar}
        >
          Confirmar: {estadoInfo?.label}
        </button>
      </div>
    </Modal>
  )
}

export default function DetalleReporte() {
  const { id } = useParams()
  const { usuario, puede } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const cerrar = () => location.state?.fondo ? navigate(-1) : navigate('/reportes', { replace: true })
  const [, recargar] = useState(0)
  const [imgActiva, setImgActiva] = useState(null)
  const [error, setError] = useState('')
  const [estadoPendiente, setEstadoPendiente] = useState(null) // estado destino pendiente de confirmar
  const reporte = reportesService.obtenerPorId(id, usuario)

  const ejecutar = (accion) => {
    try { accion(); recargar((n) => n + 1); setError('') }
    catch (err) { setError(err.message) }
  }

  const solicitarCambioEstado = (estadoId) => {
    // Si el estado no requiere formulario lo aplica directo
    if (!CAMPOS_POR_ESTADO[estadoId]) {
      ejecutar(() => reportesService.cambiarEstado(id, estadoId, usuario))
    } else {
      setEstadoPendiente(estadoId)
    }
  }

  const confirmarCambioEstado = (nota) => {
    ejecutar(() => reportesService.cambiarEstado(id, estadoPendiente, usuario, nota))
    setEstadoPendiente(null)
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
            {propio ? 'Tu reporte' : respaldado ? 'Ya respaldaste' : 'Respaldar reporte'}
          </button><span>{reporte.validaciones} respaldos de la comunidad</span>
        </div>}
      </article>

      <aside className={styles.card}>
        {puede('cambiar_estado') && <section>
          <h2 className={styles.seccionTitulo}>Cambiar estado</h2>
          <div className={styles.estadoGrid}>
            {ESTADOS.map((estado) =>
              <button key={estado.id}
                className={reporte.estado === estado.id ? styles.btnEstadoActivo : styles.btnEstado}
                style={reporte.estado === estado.id ? { background: estado.color, borderColor: estado.color } : {}}
                disabled={reporte.estado === estado.id}
                aria-pressed={reporte.estado === estado.id}
                onClick={() => solicitarCambioEstado(estado.id)}
              >
                {estado.label}
              </button>
            )}
          </div>
        </section>}

        <section aria-label="Historial de estados">
          <h2 className={styles.seccionTitulo}>Historial de estados</h2>
          <HistorialEstados historial={reportesService.historial(id)} />
        </section>
      </aside>
    </div>

    {/* Modal de nota al cambiar estado */}
    {estadoPendiente && (
      <ModalCambioEstado
        estadoDestino={estadoPendiente}
        onConfirmar={confirmarCambioEstado}
        onCerrar={() => setEstadoPendiente(null)}
      />
    )}

    {imgActiva && <Modal titulo="Imagen ampliada" amplio onCerrar={() => setImgActiva(null)}>
      <img className={styles.imagenAmpliada} src={imgActiva} alt="Evidencia ampliada" />
    </Modal>}
  </Modal>
}
