import Icono from '../components/Icono'
import { useAuth } from '../context/useAuth'
import { useState } from 'react'
import EnlaceDetalle from '../components/EnlaceDetalle'
import InsigniaEstado from '../components/InsigniaEstado'
import FiltroReportes from '../components/FiltroReportes'
import { reportesService } from '../services/reportesService'
import { CATEGORIAS, ZONAS } from '../data/reportes'
import styles from './Moderacion.module.css'
import Contenedor from '../components/Contenedor'

const FILTROS_INICIALES = { categoria: '', estado: '', zona: '', busqueda: '' }

// RF10 - Moderadores: ocultar/mostrar reportes con filtros (RNF05)
export default function Moderacion() {
  const { usuario } = useAuth()
  const [todos, setTodos] = useState(() => reportesService.listarTodos())
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)

  const cargar = () => setTodos(reportesService.listarTodos())

  const toggleOcultar = (r) => {
    if (r.oculto) reportesService.mostrar(r.id, usuario)
    else reportesService.ocultar(r.id, usuario)
    cargar()
  }

  // Aplicar filtros localmente sobre todos los reportes (incluyendo ocultos)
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

  return (
    <Contenedor>
      <h1 className={styles.titulo}>Panel de moderación</h1>
      <p className={styles.sub}>
        Gestiona la visibilidad de los reportes. Los reportes ocultos no aparecen en la lista pública.
      </p>

      <div className={styles.conteos}>
        <span>Total: <strong>{todos.length}</strong></span>
        <span>Visibles: <strong>{todos.filter((r) => !r.oculto).length}</strong></span>
        <span>Ocultos: <strong>{todos.filter((r) => r.oculto).length}</strong></span>
      </div>

      {/* RNF05 - FiltroReportes reutilizado en este segundo contexto */}
      <FiltroReportes filtros={filtros} onChange={setFiltros} />

      <div className={styles.tabla} role="table" aria-label="Tabla de moderación">
        <div className={styles.thead} role="rowgroup">
          <div className={styles.tr} role="row">
            <span role="columnheader">ID</span>
            <span role="columnheader">Título</span>
            <span role="columnheader">Categoría</span>
            <span role="columnheader">Zona</span>
            <span role="columnheader">Estado</span>
            <span role="columnheader">Visibilidad</span>
            <span role="columnheader">Acción</span>
          </div>
        </div>
        <div role="rowgroup">
          {reportes.length === 0 && (
            <p className={styles.vacio}>No hay reportes que coincidan con los filtros.</p>
          )}
          {reportes.map((r) => (
            <div
              key={r.id}
              className={`${styles.tr} ${r.oculto ? styles.ocultoRow : ''}`}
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
              <span role="cell" data-label="Visibilidad">
                <span className={r.oculto ? styles.badgeOculto : styles.badgeVisible}>
                  {r.oculto ? 'Oculto' : 'Visible'}
                </span>
              </span>
              <span role="cell" data-label="Acción">
                <button
                  className={r.oculto ? styles.btnMostrar : styles.btnOcultar}
                  onClick={() => toggleOcultar(r)}
                >
                  <Icono nombre={r.oculto ? 'mostrar' : 'ocultar'} /> {r.oculto ? 'Mostrar' : 'Ocultar'}
                </button>
              </span>
            </div>
          ))}
        </div>
      </div>
    </Contenedor>
  )
}
