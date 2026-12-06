import { useEffect, useState } from 'react'
import { reportesService } from '../services/reportesService'
import styles from './Estadisticas.module.css'

// RF12 - Estadísticas por categoría, estado y zona
export default function Estadisticas() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    setStats(reportesService.estadisticas())
  }, [])

  if (!stats) return null

  const maxCat = Math.max(...stats.porCategoria.map((c) => c.total), 1)
  const maxZona = Math.max(...stats.porZona.map((z) => z.total), 1)

  return (
    <main className={styles.page}>
      <h1 className={styles.titulo}>Estadísticas de incidencias</h1>
      <p className={styles.sub}>Resumen general de los reportes en la plataforma.</p>

      <div className={styles.tarjetaTotal}>
        <span className={styles.numTotal}>{stats.total}</span>
        <span className={styles.labelTotal}>Reportes totales</span>
      </div>

      {/* Por estado */}
      <section className={styles.seccion} aria-label="Reportes por estado">
        <h2 className={styles.seccionTitulo}>Por estado</h2>
        <div className={styles.donutGrid}>
          {stats.porEstado.map((e) => (
            <div key={e.label} className={styles.estadoItem}>
              <div
                className={styles.estadoCirculo}
                style={{ background: e.color }}
                aria-label={`${e.label}: ${e.total}`}
              >
                <span className={styles.estadoNum}>{e.total}</span>
              </div>
              <span className={styles.estadoLabel}>{e.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Por categoría */}
      <section className={styles.seccion} aria-label="Reportes por categoría">
        <h2 className={styles.seccionTitulo}>Por categoría</h2>
        <div className={styles.barras}>
          {stats.porCategoria.map((c) => (
            <div key={c.label} className={styles.barraFila}>
              <span className={styles.barraLabel}>{c.label}</span>
              <div className={styles.barraTrack} role="progressbar" aria-valuenow={c.total} aria-valuemax={maxCat}>
                <div
                  className={styles.barraRelleno}
                  style={{ width: `${(c.total / maxCat) * 100}%` }}
                />
              </div>
              <span className={styles.barraNum}>{c.total}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Por zona */}
      <section className={styles.seccion} aria-label="Reportes por zona">
        <h2 className={styles.seccionTitulo}>Por zona</h2>
        <div className={styles.barras}>
          {stats.porZona.map((z) => (
            <div key={z.label} className={styles.barraFila}>
              <span className={styles.barraLabel}>{z.label}</span>
              <div className={styles.barraTrack} role="progressbar" aria-valuenow={z.total} aria-valuemax={maxZona}>
                <div
                  className={styles.barraRelleno}
                  style={{ width: `${(z.total / maxZona) * 100}%`, background: '#3b82f6' }}
                />
              </div>
              <span className={styles.barraNum}>{z.total}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
