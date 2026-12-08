import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import FormularioReporte from '../components/FormularioReporte'
import SugerenciaDuplicados from '../components/SugerenciaDuplicados'
import Modal from '../components/Modal'
import { reportesService } from '../services/reportesService'
import { useAuth } from '../context/useAuth'

export default function NuevoReporte() {
  const { usuario } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [datosPendientes, setDatosPendientes] = useState(null)
  const [similares, setSimilares] = useState([])
  const [confirmando, setConfirmando] = useState(false)
  const [hayCambios, setHayCambios] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const cerrar = () => {
    if (location.state?.fondo) navigate(-1)
    else navigate('/reportes', { replace: true })
  }
  const crear = (datos) => {
    if (cargando) return
    setCargando(true)
    try {
      const nuevo = reportesService.crear({ ...datos, autor: usuario.nombre, autorId: usuario.id })
      navigate(`/reportes/${nuevo.id}`, { replace: true, state: { mensaje: 'Reporte publicado correctamente.' } })
    } catch (err) {
      setError(err.message)
      setConfirmando(false)
    } finally { setCargando(false) }
  }
  const preparar = (datos) => {
    setError('')
    const encontrados = reportesService.sugerirSimilares(datos)
    if (encontrados.length === 0) { crear(datos); return }
    setDatosPendientes(datos)
    setSimilares(encontrados)
    setConfirmando(true)
  }

  return (
    <Modal titulo={confirmando ? 'Revisar posibles duplicados' : 'Crear nuevo reporte'} amplio
      onCerrar={cerrar} hayCambios={hayCambios} ocupado={cargando}>
      {error && <p className="mensajeError" role="alert">{error}</p>}
      <div hidden={confirmando}>
        <p>Describe el problema y adjunta evidencia para que tu comunidad pueda darle seguimiento.</p>
        <FormularioReporte onSubmit={preparar} cargando={cargando} onCambios={() => setHayCambios(true)} />
      </div>
      {confirmando && <SugerenciaDuplicados similares={similares} onConfirmar={() => crear(datosPendientes)}
        onCancelar={() => setConfirmando(false)} cargando={cargando} />}
    </Modal>
  )
}
