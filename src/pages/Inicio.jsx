import TarjetaIncidencia from '../components/TarjetaIncidencia'
import Portada from '../components/Portada'
import EnlaceBoton from '../components/EnlaceBoton'
import { useAuth } from '../context/AuthContext'
import { reportesService } from '../services/reportesService'
import imagenPortada from '../assets/reporte-ciudadano.png'
import styles from './Inicio.module.css'

export default function Inicio() {
  const { usuario, puede } = useAuth()
  const reportes = reportesService.listar()
  const recientes = [...reportes].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id).slice(0, 3)
  const total = reportes.length
  const resueltos = reportes.filter((r) => r.estado === 'resuelto').length
  const pendientes = reportes.filter((r) => !['resuelto', 'rechazado'].includes(r.estado)).length

  return (
    <main id="contenido-principal" className={styles.page}>
      <Portada
        titulo="Reporta lo que necesita atención en tu barrio"
        descripcion="Sube una foto, indica dónde ocurre y consulta el estado de tu reporte."
        imagen={imagenPortada}
        imagenAlt="Ciudadano fotografiando un bache en la calle para reportarlo."
      >
        {(!usuario || puede('crear_reporte')) && <EnlaceBoton to="/nuevo">Crear reporte</EnlaceBoton>}
        <EnlaceBoton to="/reportes" variante="secundario">Ver reportes</EnlaceBoton>
      </Portada>
      <section className={styles.seccion} aria-labelledby="reportes-recientes">
        <div className={styles.encabezado}>
          <h2 id="reportes-recientes" className={styles.seccionTitulo}>Reportes recientes</h2>
          <p className={styles.resumen} aria-label="Estadísticas generales">
            <span>{total} {total === 1 ? 'reporte' : 'reportes'}</span><span aria-hidden="true">·</span>
            <span>{resueltos} {resueltos === 1 ? 'resuelto' : 'resueltos'}</span><span aria-hidden="true">·</span>
            <span>{pendientes} {pendientes === 1 ? 'pendiente' : 'pendientes'}</span>
          </p>
        </div>
        <div className={styles.grid}>
          {recientes.map((r) => <TarjetaIncidencia key={r.id} reporte={r} compacta />)}
        </div>
        {total === 0 && <p>Aún no hay reportes. Sé el primero en reportar un problema en tu barrio.</p>}
      </section>
    </main>
  )
}
