import Icono from '../components/Icono'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import FormularioReporte from '../components/FormularioReporte'
import SugerenciaDuplicados from '../components/SugerenciaDuplicados'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/AuthContext'
import styles from './NuevoReporte.module.css'

export default function NuevoReporte() {
  const { usuario } = useAuth()
  const [estado, setEstado] = useState(null)   // null | 'confirmando' | 'exito' | 'error'
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)
  const [datosPendientes, setDatosPendientes] = useState(null)

  // RF05 - Primero verificar similares, luego confirmar
  const handleSubmit = (datos) => {
    setDatosPendientes(datos)
    setEstado('confirmando')
  }

  const confirmarCreacion = () => {
    if (!datosPendientes) return
    setCargando(true)
    try {
      const nuevo = reportesService.crear({
        ...datosPendientes,
        autor: usuario?.nombre || 'Anónimo',
        autorId: usuario?.id,
      })
      setEstado('exito')
      setMensaje(`¡Reporte creado con éxito! ID asignado: #${nuevo.id}`)
      setDatosPendientes(null)
    } catch (err) {
      setEstado('error')
      setMensaje(err.message)
    } finally {
      setCargando(false)
    }
  }

  const cancelarConfirmacion = () => {
    setEstado(null)
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.titulo}>Crear nuevo reporte</h1>
      <p className={styles.subtitulo}>
        Completa el formulario para registrar una incidencia en tu sector.
      </p>

      <div className={styles.card}>
        <FormularioReporte onSubmit={handleSubmit} cargando={cargando} />
      </div>

      {estado === 'exito' && (
        <div className={`${styles.alerta} ${styles.exito}`} role="status" aria-live="polite">
          <Icono nombre="exito" /> {mensaje}{' '}
          <Link to="/reportes">Ver todos los reportes</Link>
        </div>
      )}
      {estado === 'error' && (
        <div className={`${styles.alerta} ${styles.error}`} role="alert">
          <Icono nombre="error" /> {mensaje}
        </div>
      )}

      {/* RF05 - Modal de sugerencia de duplicados */}
      {estado === 'confirmando' && datosPendientes && (
        <SugerenciaDuplicados
          categoria={datosPendientes.categoria}
          zona={datosPendientes.zona}
          titulo={datosPendientes.titulo}
          onConfirmar={confirmarCreacion}
          onCancelar={cancelarConfirmacion}
        />
      )}
    </main>
  )
}
