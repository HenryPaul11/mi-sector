import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import TarjetaIncidencia from '../components/TarjetaIncidencia'
import FiltroReportes from '../components/FiltroReportes'
import Contenedor from '../components/Contenedor'
import RejillaReportes from '../components/RejillaReportes'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/useAuth'

const FILTROS_INICIALES = { categoria: '', estado: '', zona: '', busqueda: '' }

export default function ListaReportes() {
  const { usuario, puede } = useAuth()
  const location = useLocation()
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [error, setError] = useState('')
  // La consulta en memoria es derivada: no se duplica mediante un efecto.
  const [, actualizar] = useState(0)
  const reportes = reportesService.filtrar(filtros)

  const handleValidar = (id) => {
    try { reportesService.validar(id, usuario); setError(''); actualizar((n) => n + 1) }
    catch (err) { setError(err.message) }
  }

  return (
    <Contenedor titulo="Incidencias reportadas" descripcion="Encuentra lo que ocurre en tu sector y respalda los reportes de tu comunidad."
      acciones={(!usuario || puede('crear_reporte')) && <Link className="boton botonPrincipal" to="/nuevo" state={{ fondo: location }}>Crear reporte</Link>}>
      <FiltroReportes filtros={filtros} onChange={setFiltros} />
      <p role="status">{reportes.length} resultado{reportes.length !== 1 ? 's' : ''}</p>
      {error && <p className="mensajeError" role="alert">{error}</p>}
      {reportes.length === 0 ? <p>No hay reportes que coincidan con los filtros seleccionados.</p> :
        <RejillaReportes>{reportes.map((r) => <TarjetaIncidencia key={r.id} reporte={r} onValidar={handleValidar} />)}</RejillaReportes>}
    </Contenedor>
  )
}
