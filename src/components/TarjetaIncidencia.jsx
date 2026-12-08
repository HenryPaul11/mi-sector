import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { CATEGORIAS, ZONAS } from '../data/reportes'
import { reportesService } from '../services/reportesService'
import InsigniaEstado from './InsigniaEstado'
import Icono from './Icono'
import styles from './TarjetaIncidencia.module.css'

export default function TarjetaIncidencia({ reporte, onValidar, onEliminar, onEditar, compacta = false }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { usuario, puede } = useAuth()
  const [imagenFallida, setImagenFallida] = useState(null)
  const categoria = CATEGORIAS.find((c) => c.id === reporte.categoria)?.label || reporte.categoria
  const zona = ZONAS.find((z) => z.id === reporte.zona)?.label || reporte.zona
  const prioridad = reportesService.prioridad(reporte.validaciones)
  const primeraImagen = reporte.evidencias?.[0]
  const imagen = primeraImagen && primeraImagen !== imagenFallida ? primeraImagen : null
  const respaldado = reporte.respaldos?.some((v) => v.usuarioId === usuario?.id)
  const propio = usuario?.id === reporte.autorId

  return (
    <article className={styles.card} aria-label={`Reporte: ${reporte.titulo}`}>
      <div className={styles.portada}>
        <img src={imagen || `${import.meta.env.BASE_URL}sin-evidencia.svg`}
          alt={imagen ? `Evidencia de ${reporte.titulo}` : ''} loading="lazy" width="640" height="360"
          onError={imagen ? () => setImagenFallida(primeraImagen) : undefined} />
        {!imagen && <span className={styles.sinFoto}>Sin fotografía adjunta</span>}
        <div className={styles.estado}><InsigniaEstado estado={reporte.estado} /></div>
        {reporte.evidencias?.length > 1 && <span className={styles.fotos}>{reporte.evidencias.length} fotos</span>}
      </div>
      <div className={styles.contenido}>
        <div className={styles.categoria}><span>{categoria}</span><span className={styles.prioridad} style={{ color: prioridad.color }}>Prioridad {prioridad.nivel.toLowerCase()}</span></div>
        <h2 className={styles.titulo}>{reporte.titulo}</h2>
        <p className={styles.descripcion}>{reporte.descripcion}</p>
        <p className={styles.ubicacion}><Icono nombre="ubicacion" /><span>{reporte.direccion || `Sector ${zona}`}<small>Zona {zona}</small></span></p>
        <div className={styles.pie}>
          <span className={styles.respaldos}><Icono nombre="validar" /> {reporte.validaciones} respaldos</span>
          <time dateTime={reporte.fecha}>{reporte.fecha}</time>
        </div>
        {reporte.estado === 'rechazado' && reporte.notaRechazo && (
          <div className={styles.notaRechazo}>
            <strong><Icono nombre="prohibido" /> Motivo del rechazo:</strong>
            <p>{reporte.notaRechazo}</p>
            {reporte.rechazadoPor && <span>— {reporte.rechazadoPor}</span>}
          </div>
        )}
        <div className={styles.acciones}>
          <button className={styles.btnDetalle} onClick={() => navigate(`/reportes/${reporte.id}`, { state: { fondo: location } })} aria-label={`Ver detalle del reporte: ${reporte.titulo}`}>Ver detalle</button>
          {!compacta && puede('validar_reporte') && onValidar && <button className={styles.btnValidar}
            disabled={propio || respaldado || reporte.oculto} onClick={() => onValidar(reporte.id)}
            aria-label={`Validar reporte: ${reporte.titulo}`} title={propio ? 'No puedes respaldar tu propio reporte.' : undefined}>
            {propio ? 'Tu reporte' : respaldado ? 'Respaldado' : 'Respaldar'}
          </button>}
          {onEditar && <button className={styles.btnSecundario} onClick={() => onEditar(reporte)}>Editar</button>}
          {onEliminar && <button className={styles.btnEliminar} onClick={() => onEliminar(reporte.id)} aria-label={`Eliminar reporte: ${reporte.titulo}`}>Eliminar</button>}
        </div>
      </div>
    </article>
  )
}
