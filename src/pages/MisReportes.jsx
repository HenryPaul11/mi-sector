import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import TarjetaIncidencia from '../components/TarjetaIncidencia'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/AuthContext'
import styles from './MisReportes.module.css'

// RF11 - Listado de reportes propios del usuario
export default function MisReportes() {
  const { usuario } = useAuth()
  const [reportes, setReportes] = useState([])

  const cargar = () => {
    const todos = reportesService.listarTodos()
    setReportes(todos.filter((r) => r.autorId === usuario?.id))
  }

  useEffect(() => { cargar() }, [usuario])

  const handleEliminar = (id) => {
    if (window.confirm('¿Eliminar este reporte?')) {
      reportesService.eliminar(id)
      cargar()
    }
  }

  const handleValidar = (id) => {
    reportesService.validar(id)
    cargar()
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.titulo}>Mis reportes</h1>
      <p className={styles.sub}>
        Reportes creados por <strong>{usuario?.nombre}</strong>.
      </p>

      {reportes.length === 0 ? (
        <div className={styles.vacio}>
          <p>Aún no tienes reportes creados.</p>
          <Link to="/nuevo">Crear tu primer reporte →</Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {reportes.map((r) => (
            <TarjetaIncidencia
              key={r.id}
              reporte={r}
              onValidar={handleValidar}
              onEliminar={handleEliminar}
            />
          ))}
        </div>
      )}
    </main>
  )
}
