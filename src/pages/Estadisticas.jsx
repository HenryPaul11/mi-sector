import { reportesService } from '../services/reportesService'
import Contenedor from '../components/Contenedor'
import styles from './Estadisticas.module.css'

function Distribucion({ titulo, datos }) {
  const maximo = Math.max(...datos.map((dato) => dato.total), 1)
  return <section className={styles.seccion} aria-label={titulo}>
    <h2 className={styles.seccionTitulo}>{titulo}</h2>
    <div className={styles.barras}>{datos.map((dato) => <div key={dato.label} className={styles.barraFila}>
      <span className={styles.barraLabel}>{dato.label}</span>
      <div className={styles.barraTrack} role="meter" aria-label={dato.label} aria-valuemin={0} aria-valuenow={dato.total} aria-valuemax={maximo}>
        <div className={styles.barraRelleno} style={{ width: `${dato.total / maximo * 100}%` }} />
      </div>
      <span className={styles.barraNum}>{dato.total}</span>
    </div>)}</div>
  </section>
}

export default function Estadisticas() {
  const stats = reportesService.estadisticas()
  return <Contenedor titulo="Estadísticas de incidencias" descripcion="Resumen general de los reportes en la plataforma.">
    <div className={styles.tarjetaTotal}><strong className={styles.numTotal}>{stats.total}</strong><span>Reportes totales</span></div>
    <div className={styles.paneles}>
      <section className={styles.seccion} aria-label="Reportes por estado">
        <h2 className={styles.seccionTitulo}>Por estado</h2>
        <div className={styles.donutGrid}>{stats.porEstado.map((estado) => <div key={estado.label} className={styles.estadoItem}>
          <div className={styles.estadoCirculo} style={{ background: estado.color }}><strong className={styles.estadoNum}>{estado.total}</strong></div>
          <span className={styles.estadoLabel}>{estado.label}</span>
        </div>)}</div>
      </section>
      <Distribucion titulo="Por categoría" datos={stats.porCategoria} />
      <Distribucion titulo="Por zona" datos={stats.porZona} />
    </div>
  </Contenedor>
}
