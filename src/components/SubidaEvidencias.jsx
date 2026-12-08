import Icono from './Icono'
import { useId, useRef, useState } from 'react'
import styles from './SubidaEvidencias.module.css'

const MAX = 3
const TAMANO_MAXIMO = 5 * 1024 * 1024
const FORMATOS = ['image/jpeg', 'image/png', 'image/webp']

export default function SubidaEvidencias({ imagenes = [], onChange, error, onProcesando }) {
  const inputRef = useRef(null)
  const bloqueado = useRef(false)
  const ayudaId = useId()
  const [mensaje, setMensaje] = useState('')
  const [leyendo, setLeyendo] = useState(false)

  const handleFiles = async (e) => {
    const archivos = Array.from(e.target.files || [])
    e.target.value = ''
    if (!archivos.length || bloqueado.current) return
    setMensaje('')
    if (archivos.length + imagenes.length > MAX) { setMensaje('Puedes adjuntar un máximo de 3 fotografías.'); return }
    if (archivos.some((archivo) => !FORMATOS.includes(archivo.type))) { setMensaje('Selecciona fotografías JPG, PNG o WebP.'); return }
    if (archivos.some((archivo) => archivo.size === 0 || archivo.size > TAMANO_MAXIMO)) { setMensaje('Cada fotografía debe tener contenido y pesar como máximo 5 MB.'); return }
    bloqueado.current = true
    setLeyendo(true)
    onProcesando?.(true)
    try {
      const nuevas = await Promise.all(archivos.map((archivo) => new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('No se pudo leer la fotografía.'))
        reader.onerror = () => reject(new Error('No se pudo leer la fotografía. Intenta seleccionarla otra vez.'))
        reader.onabort = () => reject(new Error('La lectura de la fotografía fue cancelada.'))
        reader.readAsDataURL(archivo)
      })))
      onChange([...imagenes, ...nuevas])
    } catch (err) { setMensaje(err.message) }
    finally { bloqueado.current = false; setLeyendo(false); onProcesando?.(false) }
  }

  return (
    <div className={styles.contenedor}>
      <div className={styles.previews}>
        {imagenes.map((src, i) => <div key={src + i} className={styles.preview}>
          <img src={src} alt={`Evidencia ${i + 1}`} className={styles.img} />
          <button type="button" className={styles.quitar} disabled={leyendo}
            onClick={() => onChange(imagenes.filter((_, index) => index !== i))} aria-label={`Quitar evidencia ${i + 1}`}>×</button>
        </div>)}
        {imagenes.length < MAX && <button type="button" className={styles.agregar} disabled={leyendo}
          onClick={() => inputRef.current?.click()} aria-describedby={ayudaId} aria-label="Agregar fotografía">
          <Icono nombre="camara" /><span>{leyendo ? 'Procesando...' : 'Agregar foto'}</span><span>{imagenes.length}/{MAX}</span>
        </button>}
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className={styles.inputOculto}
        onChange={handleFiles} aria-label="Seleccionar fotografías" disabled={leyendo} />
      {(mensaje || error) && <span className={styles.error} role="alert">{mensaje || error}</span>}
      <p id={ayudaId} className={styles.ayuda}>Hasta 3 fotografías JPG, PNG o WebP. Máximo 5 MB por fotografía.</p>
    </div>
  )
}
