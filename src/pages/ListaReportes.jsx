import { useState, useEffect } from 'react'
import TarjetaIncidencia from '../components/TarjetaIncidencia'
import FiltroReportes from '../components/FiltroReportes'
import { reportesService } from '../services/reportesService'
import styles from './ListaReportes.module.css'

const FILTROS_INICIALES = { categoria: '', estado: '', zona: '', busqueda: '' }

export default function ListaReportes() {
  const [reportes, setReportes] = useState([])
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)

  const cargar = (f) => {
    setReportes(reportesService.filtrar(f))
  }

  useEffect(() => {
    cargar(filtros)
  }, [filtros])

  const handleValidar = (id) => {
    reportesService.validar(id)
    cargar(filtros)
  }

  return (
    <main className={styles.page}>
      <div className={styles.encabezado}>
        <h1 className={styles.titulo}>Incidencias reportadas</h1>
        <span className={styles.conteo}>{reportes.length} resultado{reportes.length !== 1 ? 's' : ''}</span>
      </div>

      <FiltroReportes filtros={filtros} onChange={setFiltros} />

      {reportes.length === 0 ? (
        <p className={styles.vacio}>No hay reportes que coincidan con los filtros seleccionados.</p>
      ) : (
        <div className={styles.grid} role="list" aria-label="Lista de reportes">
          {reportes.map((r) => (
            <div key={r.id} role="listitem">
              <TarjetaIncidencia reporte={r} onValidar={handleValidar} />
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
