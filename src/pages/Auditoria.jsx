import { useState } from 'react'
import { reportesService } from '../services/reportesService'
import styles from './Auditoria.module.css'
import Contenedor from '../components/Contenedor'

const ACCIONES = { ocultar: 'Ocultar reporte', mostrar: 'Mostrar reporte' }
const fechaLocal = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'medium', timeStyle: 'medium', timeZone: 'America/Guayaquil',
})

export default function Auditoria() {
  const [busqueda, setBusqueda] = useState('')
  const [accion, setAccion] = useState('')
  const eventos = reportesService.auditoria()
  const visibles = eventos.filter((evento) => {
    const texto = `${evento.responsableNombre} ${evento.responsableRol} ${evento.reporteId} ${evento.reporteTitulo}`.toLocaleLowerCase('es')
    return (!accion || evento.accion === accion) && texto.includes(busqueda.trim().toLocaleLowerCase('es'))
  })

  return (
    <Contenedor>
      <h1>Auditoría de moderación</h1>
      <p className={styles.descripcion}>Consulta quién ocultó o volvió a mostrar un reporte y cómo cambió su visibilidad. Horarios de Ecuador (UTC−5).</p>
      <div className={styles.filtros}>
        <label>Buscar por responsable o reporte
          <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Nombre, título o ID del reporte" />
        </label>
        <label>Acción
          <select value={accion} onChange={(e) => setAccion(e.target.value)}>
            <option value="">Todas</option>
            <option value="ocultar">Ocultar reporte</option>
            <option value="mostrar">Mostrar reporte</option>
          </select>
        </label>
      </div>
      <p role="status">{visibles.length} {visibles.length === 1 ? 'acción registrada' : 'acciones registradas'}</p>
      {visibles.length === 0 ? (
        <p className={styles.vacio}>{eventos.length === 0 ? 'Todavía no se han registrado acciones de moderación.' : 'No hay acciones que coincidan con los filtros.'}</p>
      ) : (
        <div className={styles.tablaContenedor} role="region" aria-label="Historial de moderación" tabIndex={0}>
          <table className={styles.tabla}>
            <caption>Acciones de moderación, de la más reciente a la más antigua</caption>
            <thead><tr>
              <th scope="col">Fecha y hora</th><th scope="col">Responsable</th><th scope="col">Acción</th><th scope="col">Reporte</th><th scope="col">Cambio de visibilidad</th>
            </tr></thead>
            <tbody>{visibles.map((evento) => (
              <tr key={evento.id}>
                <td><time dateTime={evento.fecha}>{fechaLocal.format(new Date(evento.fecha))}</time></td>
                <td><strong>{evento.responsableNombre}</strong><span className={styles.rol}>{evento.responsableRol} · ID {evento.responsableId}</span></td>
                <td>{ACCIONES[evento.accion]}</td>
                <td>#{evento.reporteId} — {evento.reporteTitulo}</td>
                <td>{evento.anterior} → {evento.nuevo}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </Contenedor>
  )
}
