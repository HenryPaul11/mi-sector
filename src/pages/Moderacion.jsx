import Icono from '../components/Icono'
import { useAuth } from '../context/useAuth'
import { useState } from 'react'
import EnlaceDetalle from '../components/EnlaceDetalle'
import InsigniaEstado from '../components/InsigniaEstado'
import FiltroReportes from '../components/FiltroReportes'
import Modal from '../components/Modal'
import { reportesService } from '../services/reportesService'
import { CATEGORIAS, ZONAS, ESTADOS } from '../data/reportes'
import styles from './Moderacion.module.css'
import Contenedor from '../components/Contenedor'

const FILTROS_INICIALES = { categoria: '', estado: '', zona: '', busqueda: '' }
const NIVEL_AVANCE = { recibido: 0, en_revision: 1 }

// Decide cuál sería el principal según jerarquía de estado y respaldos
function inferirPrincipal(a, b) {
  const na = NIVEL_AVANCE[a?.estado] ?? -1
  const nb = NIVEL_AVANCE[b?.estado] ?? -1
  if (na > nb) return { principal: a, secundario: b }
  if (nb > na) return { principal: b, secundario: a }
  // Mismo estado: más respaldos gana
  return a.validaciones >= b.validaciones
    ? { principal: a, secundario: b }
    : { principal: b, secundario: a }
}

export default function Moderacion() {
  const { usuario } = useAuth()
  const [todos, setTodos] = useState(() => reportesService.listarTodos())
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [seleccionados, setSeleccionados] = useState([]) // máximo 2 ids
  const [errorFusion, setErrorFusion] = useState('')
  const [exitoFusion, setExitoFusion] = useState('')
  const [reporteArechazar, setReporteArechazar] = useState(null)
  const [notaRechazo, setNotaRechazo] = useState('')
  const [errorRechazo, setErrorRechazo] = useState('')

  const cargar = () => setTodos(reportesService.listarTodos())

  const aprobar = (r) => {
    reportesService.aprobar(r.id, usuario)
    cargar()
  }

  const abrirRechazo = (r) => {
    setNotaRechazo('')
    setErrorRechazo('')
    setReporteArechazar(r)
  }

  const ejecutarRechazo = () => {
    setErrorRechazo('')
    try {
      reportesService.rechazar(reporteArechazar.id, usuario, notaRechazo)
      setReporteArechazar(null)
      setNotaRechazo('')
      cargar()
    } catch (e) {
      setErrorRechazo(e.message)
    }
  }

  const toggleSeleccion = (r) => {
    setErrorFusion('')
    setExitoFusion('')
    setSeleccionados((prev) => {
      if (prev.includes(r.id)) return prev.filter((id) => id !== r.id)
      if (prev.length >= 2) return [prev[1], r.id] // desplaza el más antiguo
      return [...prev, r.id]
    })
  }

  const cancelarFusion = () => {
    setSeleccionados([])
    setErrorFusion('')
    setExitoFusion('')
  }

  const ejecutarFusion = () => {
    setErrorFusion('')
    setExitoFusion('')
    try {
      const resultado = reportesService.fusionar(seleccionados[0], seleccionados[1], usuario)
      setExitoFusion(`Fusión completada. Se conservó el reporte #${resultado.principalId} y se ocultó el #${resultado.secundarioId}.`)
      setSeleccionados([])
      cargar()
    } catch (e) {
      setErrorFusion(e.message)
    }
  }

  const reporteA = todos.find((r) => r.id === seleccionados[0])
  const reporteB = todos.find((r) => r.id === seleccionados[1])
  const previstaFusion = reporteA && reporteB ? inferirPrincipal(reporteA, reporteB) : null

  const reportes = todos.filter((r) => {
    if (filtros.categoria && r.categoria !== filtros.categoria) return false
    if (filtros.estado && r.estado !== filtros.estado) return false
    if (filtros.zona && r.zona !== filtros.zona) return false
    if (filtros.busqueda) {
      const q = filtros.busqueda.toLowerCase()
      if (!r.titulo.toLowerCase().includes(q) && !r.descripcion.toLowerCase().includes(q)) return false
    }
    return true
  })

  const catLabel = (id) => CATEGORIAS.find((c) => c.id === id)?.label || id
  const zonaLabel = (id) => ZONAS.find((z) => z.id === id)?.label || id

  const pendientes = todos.filter((r) => r.estado === 'recibido').length

  return (
    <Contenedor>
      <h1 className={styles.titulo}>Panel de moderación</h1>
      <p className={styles.sub}>
        Revisa los reportes recibidos y apruébalos para que sean visibles al público, o recházalos con una nota explicativa.
      </p>

      <div className={styles.conteos}>
        <span>Total: <strong>{todos.length}</strong></span>
        <span>Pendientes de revisión: <strong>{pendientes}</strong></span>
        <span>Visibles: <strong>{todos.filter((r) => !r.oculto && r.estado !== 'recibido').length}</strong></span>
        <span>Rechazados: <strong>{todos.filter((r) => r.estado === 'rechazado').length}</strong></span>
      </div>

      {exitoFusion && <p className="mensajeExito" role="status">{exitoFusion}</p>}

      {/* Modal de rechazo */}
      {reporteArechazar && (
        <Modal titulo="Rechazar reporte" onCerrar={() => setReporteArechazar(null)}>
          <p style={{ marginTop: 0 }}>
            Estás rechazando: <strong>#{reporteArechazar.id} — {reporteArechazar.titulo}</strong>
          </p>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 0 }}>
            El reporte cambiará a estado <strong>Rechazado</strong> y no será visible al público.
            El ciudadano verá la nota que escribas aquí en su sección "Mis reportes".
          </p>
          <div className={styles.campoNota}>
            <label htmlFor="nota-rechazo" className={styles.campoNotaLabel}>
              Motivo del rechazo <span aria-hidden="true" style={{ color: '#ef4444' }}>*</span>
            </label>
            <textarea
              id="nota-rechazo"
              className={styles.textareaNota}
              rows={4}
              maxLength={500}
              placeholder="Ej. El reporte no corresponde a un problema de infraestructura pública o ya existe un reporte duplicado..."
              value={notaRechazo}
              onChange={(e) => { setNotaRechazo(e.target.value); setErrorRechazo('') }}
              aria-required="true"
            />
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', textAlign: 'right' }}>
              {notaRechazo.length}/500
            </span>
          </div>
          {errorRechazo && <p className="mensajeError" role="alert">{errorRechazo}</p>}
          <div className="acciones" style={{ marginTop: '1rem' }}>
            <button type="button" onClick={() => setReporteArechazar(null)}>Cancelar</button>
            <button type="button" className="botonPeligro" onClick={ejecutarRechazo}>
              Rechazar
            </button>
          </div>
        </Modal>
      )}
      {/* Panel de fusión — aparece al seleccionar 2 reportes */}
      {seleccionados.length > 0 && (
        <div className={styles.fusionPanel}>
          <p className={styles.fusionTitulo}>
            Fusionar duplicados — selecciona dos reportes de la tabla
          </p>

          <div className={styles.fusionReportes}>
            <div className={styles.fusionReporte}>
              <strong>Reporte 1</strong>
              {reporteA
                ? <><span>#{reporteA.id} — {reporteA.titulo}</span><InsigniaEstado estado={reporteA.estado} /></>
                : <span className={styles.fusionVacio}>Haz clic en un reporte de la tabla</span>}
            </div>
            <div className={styles.fusionFlecha}>→</div>
            <div className={styles.fusionReporte}>
              <strong>Reporte 2</strong>
              {reporteB
                ? <><span>#{reporteB.id} — {reporteB.titulo}</span><InsigniaEstado estado={reporteB.estado} /></>
                : <span className={styles.fusionVacio}>Haz clic en un segundo reporte</span>}
            </div>
          </div>

          {previstaFusion && (
            <p className={styles.fusionNota}>
              El sistema conservará el <strong>#{previstaFusion.principal.id}</strong> ({previstaFusion.principal.estado === 'en_revision' ? 'En revisión' : 'Recibido'}) como principal
              y ocultará el <strong>#{previstaFusion.secundario.id}</strong>, transfiriendo sus respaldos.
            </p>
          )}

          {errorFusion && <p className={styles.fusionError}>{errorFusion}</p>}

          <div className={styles.fusionAcciones}>
            <button className={styles.btnFusionar} onClick={ejecutarFusion} disabled={seleccionados.length < 2}>
              Fusionar
            </button>
            <button className={styles.btnCancelarFusion} onClick={cancelarFusion}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {!seleccionados.length && (
        <p className={styles.fusionHint}>
          Para fusionar duplicados, haz clic en <strong>Seleccionar</strong> en dos reportes de la tabla.
        </p>
      )}

      <FiltroReportes filtros={filtros} onChange={setFiltros} />

      <div className={styles.tabla} role="table" aria-label="Tabla de moderación">
        <div className={styles.thead} role="rowgroup">
          <div className={styles.tr} role="row">
            <span role="columnheader">ID</span>
            <span role="columnheader">Título</span>
            <span role="columnheader">Categoría</span>
            <span role="columnheader">Zona</span>
            <span role="columnheader">Estado</span>
            <span role="columnheader">Acción</span>
            <span role="columnheader">Fusión</span>
          </div>
        </div>
        <div role="rowgroup">
          {reportes.length === 0 && (
            <p className={styles.vacio}>No hay reportes que coincidan con los filtros.</p>
          )}
          {reportes.map((r) => {
            const estaSeleccionado = seleccionados.includes(r.id)
            return (
              <div
                key={r.id}
                className={`${styles.tr} ${r.oculto ? styles.ocultoRow : ''} ${estaSeleccionado ? styles.seleccionadaRow : ''}`}
                role="row"
              >
                <span role="cell" data-label="ID">#{r.id}</span>
                <span role="cell" data-label="Título" className={styles.tituloCell}>
                  <EnlaceDetalle reporteId={r.id}>{r.titulo}</EnlaceDetalle>
                </span>
                <span role="cell" data-label="Categoría">{catLabel(r.categoria)}</span>
                <span role="cell" data-label="Zona">{zonaLabel(r.zona)}</span>
                <span role="cell" data-label="Estado">
                  <InsigniaEstado estado={r.estado} />
                </span>
                <span role="cell" data-label="Acción">
                  {r.estado === 'recibido' && (
                    <>
                      <button
                        className={styles.btnMostrar}
                        onClick={() => aprobar(r)}
                      >
                        <Icono nombre="mostrar" /> Aprobar
                      </button>
                      <button
                        className={styles.btnRechazar}
                        onClick={() => abrirRechazo(r)}
                        title="Rechazar con nota"
                      >
                        <Icono nombre="prohibido" /> Rechazar
                      </button>
                    </>
                  )}
                </span>
                <span role="cell" data-label="Fusión">
                  {!r.oculto && r.estado !== 'recibido' && (
                    <button
                      className={estaSeleccionado ? styles.btnSeleccionado : styles.btnSeleccionar}
                      onClick={() => toggleSeleccion(r)}
                      aria-pressed={estaSeleccionado}
                    >
                      {estaSeleccionado ? '✓ Seleccionado' : 'Seleccionar'}
                    </button>
                  )}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </Contenedor>
  )
}
