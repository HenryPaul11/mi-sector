import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import TarjetaIncidencia from '../components/TarjetaIncidencia'
import Contenedor from '../components/Contenedor'
import RejillaReportes from '../components/RejillaReportes'
import Modal from '../components/Modal'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/useAuth'

export default function MisReportes() {
  const { usuario } = useAuth()
  const location = useLocation()
  const [pendiente, setPendiente] = useState(null)
  const [vista, setVista] = useState('propios')
  const [, actualizar] = useState(0)
  const [error, setError] = useState('')
  const reportes = vista === 'propios'
    ? reportesService.listarTodos().filter((r) => r.autorId === usuario.id)
    : reportesService.listar().filter((r) => r.respaldos?.some((v) => v.usuarioId === usuario.id))

  const eliminar = () => {
    try { reportesService.eliminar(pendiente, usuario); setPendiente(null); actualizar((n) => n + 1); setError('') }
    catch (err) { setError(err.message) }
  }

  return (
    <Contenedor titulo="Mis reportes" descripcion={`Participación de ${usuario.nombre} en su comunidad.`}
      acciones={<Link className="boton botonPrincipal" to="/nuevo" state={{ fondo: location }}>Crear reporte</Link>}>
      <div className="acciones" aria-label="Tipo de participación">
        <button type="button" aria-pressed={vista === 'propios'} onClick={() => setVista('propios')}>Mis reportes</button>
        <button type="button" aria-pressed={vista === 'respaldados'} onClick={() => setVista('respaldados')}>Mis respaldos</button>
      </div>
      {error && <p className="mensajeError" role="alert">{error}</p>}
      {reportes.length === 0 ? <p>{vista === 'propios' ? 'Aún no tienes reportes creados.' : 'Todavía no has respaldado reportes de tu comunidad.'}</p> :
        <RejillaReportes etiqueta={vista === 'propios' ? 'Reportes propios' : 'Reportes respaldados'}>{reportes.map((r) =>
          <TarjetaIncidencia key={r.id} reporte={r} onEliminar={vista === 'propios' && r.estado === 'recibido' ? setPendiente : undefined} />)}</RejillaReportes>}
      {pendiente && <Modal titulo="Eliminar reporte" onCerrar={() => setPendiente(null)}>
        {error && <p role="alert" className="mensajeError">{error}</p>}
        <p>¿Eliminar este reporte? Esta acción no se puede deshacer.</p>
        <div className="acciones"><button onClick={() => setPendiente(null)}>Conservar reporte</button><button className="botonPeligro" onClick={eliminar}>Eliminar definitivamente</button></div>
      </Modal>}
    </Contenedor>
  )
}
