import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import TarjetaIncidencia from '../components/TarjetaIncidencia'
import FiltroReportes from '../components/FiltroReportes'
import Contenedor from '../components/Contenedor'
import RejillaReportes from '../components/RejillaReportes'
import MapaZonas from '../components/MapaZonas'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/useAuth'

const FILTROS_INICIALES = { categoria: '', estado: '', zona: '', busqueda: '' }

export default function ListaReportes() {
  const { usuario, puede } = useAuth()
  const location = useLocation()
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [error, setError] = useState('')
  const [vistaActiva, setVistaActiva] = useState('lista') // 'lista' | 'mapa'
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

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
        <p role="status" style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>
          {reportes.length} resultado{reportes.length !== 1 ? 's' : ''}
        </p>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            aria-pressed={vistaActiva === 'lista'}
            onClick={() => setVistaActiva('lista')}
            className={vistaActiva === 'lista' ? 'boton botonPrincipal' : 'boton'}
          >
            Lista
          </button>
          <button
            type="button"
            aria-pressed={vistaActiva === 'mapa'}
            onClick={() => setVistaActiva('mapa')}
            className={vistaActiva === 'mapa' ? 'boton botonPrincipal' : 'boton'}
          >
            Mapa
          </button>
        </div>
      </div>

      {error && <p className="mensajeError" role="alert">{error}</p>}

      {vistaActiva === 'mapa' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.6fr)', gap: '1.5rem', alignItems: 'start' }}>
          <div>
            <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '0.5rem' }}>
              Haz clic en una zona para filtrar los reportes de esa área.
            </p>
            <MapaZonas
              zonaActiva={filtros.zona}
              onChange={(zona) => setFiltros({ ...filtros, zona })}
            />
          </div>
          <div>
            {reportes.length === 0
              ? <p>No hay reportes en {filtros.zona ? `la zona seleccionada` : 'el sistema'}.</p>
              : <RejillaReportes>{reportes.map((r) => <TarjetaIncidencia key={r.id} reporte={r} onValidar={handleValidar} />)}</RejillaReportes>
            }
          </div>
        </div>
      ) : (
        reportes.length === 0
          ? <p>No hay reportes que coincidan con los filtros seleccionados.</p>
          : <RejillaReportes>{reportes.map((r) => <TarjetaIncidencia key={r.id} reporte={r} onValidar={handleValidar} />)}</RejillaReportes>
      )}
    </Contenedor>
  )
}
