import Icono from './Icono'
import { useRef } from 'react'
import styles from './SubidaEvidencias.module.css'

const MAX = 3

/**
 * SubidaEvidencias - RF02 - adjuntar 1-3 fotografías como evidencia.
 * Props: imagenes (string[] de dataURLs), onChange (fn), error (string)
 */
export default function SubidaEvidencias({ imagenes = [], onChange, error }) {
  const inputRef = useRef(null)

  const handleFiles = (e) => {
    const archivos = Array.from(e.target.files)
    const restantes = MAX - imagenes.length
    const seleccionados = archivos.slice(0, restantes)

    const promesas = seleccionados.map(
      (archivo) =>
        new Promise((resolve) => {
          const reader = new FileReader()
          reader.onload = (ev) => resolve(ev.target.result)
          reader.readAsDataURL(archivo)
        })
    )

    Promise.all(promesas).then((nuevas) => {
      onChange([...imagenes, ...nuevas])
    })

    // Reset input para permitir seleccionar el mismo archivo de nuevo
    e.target.value = ''
  }

  const quitar = (index) => {
    onChange(imagenes.filter((_, i) => i !== index))
  }

  return (
    <div className={styles.contenedor}>
      <div className={styles.previews}>
        {imagenes.map((src, i) => (
          <div key={i} className={styles.preview}>
            <img src={src} alt={`Evidencia ${i + 1}`} className={styles.img} />
            <button
              type="button"
              className={styles.quitar}
              onClick={() => quitar(i)}
              aria-label={`Quitar evidencia ${i + 1}`}
            >
              ×
            </button>
          </div>
        ))}

        {imagenes.length < MAX && (
          <button
            type="button"
            className={styles.agregar}
            onClick={() => inputRef.current?.click()}
            aria-label="Agregar fotografía"
          >
            <span aria-hidden="true"><Icono nombre="camara" /></span>
            <span>Agregar foto</span>
            <span className={styles.conteo}>{imagenes.length}/{MAX}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className={styles.inputOculto}
        onChange={handleFiles}
        aria-hidden="true"
        tabIndex={-1}
      />

      {error && <span className={styles.error} role="alert">{error}</span>}
      <p className={styles.ayuda}>Puedes adjuntar hasta {MAX} fotografías (JPG, PNG, WebP).</p>
    </div>
  )
}
