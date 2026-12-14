import { useRef, useState } from 'react'
import { CATEGORIAS } from '../data/reportes'
import SubidaEvidencias from './SubidaEvidencias'
import MapaUbicacion from './MapaUbicacion'
import styles from './FormularioReporte.module.css'

const VACÍO = { titulo: '', descripcion: '', categoria: '', zona: '', ubicacion: null, direccion: '', evidencias: [] }

/**
 * FormularioReporte - RF01 + RF02
 * Props: onSubmit (fn), cargando (bool)
 */
export default function FormularioReporte({ onSubmit, cargando, valoresIniciales = VACÍO, onCambios }) {
  const [form, setForm] = useState(() => ({ ...VACÍO, ...valoresIniciales }))
  const [errores, setErrores] = useState({})
  const [leyendo, setLeyendo] = useState(false)
  const direccionAuto = useRef('')

  const handleUbicacion = ({ zona, ubicacion, direccion }) => {
    setForm((f) => {
      const sig = { ...f, zona, ubicacion }
      // Solo se autocompleta si el usuario no escribió su propia dirección
      if (direccion && (!f.direccion || f.direccion === direccionAuto.current)) {
        sig.direccion = direccion
        direccionAuto.current = direccion
      }
      return sig
    })
    onCambios?.()
    if (errores.zona) setErrores((e) => ({ ...e, zona: '' }))
  }

  const validar = () => {
    const e = {}
    if (!form.titulo.trim() || form.titulo.trim().length < 5)
      e.titulo = 'El título debe tener al menos 5 caracteres.'
    if (!form.descripcion.trim() || form.descripcion.trim().length < 10)
      e.descripcion = 'La descripción debe tener al menos 10 caracteres.'
    if (!form.categoria)
      e.categoria = 'Selecciona una categoría.'
    if (!form.zona)
      e.zona = 'Marca la ubicación en el mapa o elige una zona.'
    return e
  }

  const handleChange = (e) => {
    setForm((actual) => ({ ...actual, [e.target.name]: e.target.value }))
    onCambios?.()
    if (errores[e.target.name]) setErrores({ ...errores, [e.target.name]: '' })
  }

  const handleEvidencias = (nuevas) => {
    setForm((actual) => ({ ...actual, evidencias: nuevas }))
    onCambios?.()
    if (errores.evidencias) setErrores({ ...errores, evidencias: '' })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (cargando || leyendo) return
    const e2 = validar()
    if (Object.keys(e2).length > 0) { setErrores(e2); return }
    onSubmit(form)
    setErrores({})
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate aria-label="Formulario nuevo reporte">

      <div className={styles.campo}>
        <label htmlFor="titulo">
          Título <span aria-hidden="true" className={styles.requerido}>*</span>
        </label>
        <input
          id="titulo" name="titulo" type="text"
          value={form.titulo} onChange={handleChange}
          placeholder="Ej. Hueco en Av. Principal"
          className={errores.titulo ? styles.inputError : styles.input}
          aria-describedby={errores.titulo ? 'error-titulo' : undefined}
          aria-required="true" maxLength={140}
        />
        {errores.titulo && <span id="error-titulo" className={styles.error} role="alert">{errores.titulo}</span>}
      </div>

      <div className={styles.campo}>
        <label htmlFor="descripcion">
          Descripción <span aria-hidden="true" className={styles.requerido}>*</span>
        </label>
        <textarea
          id="descripcion" name="descripcion"
          value={form.descripcion} onChange={handleChange}
          rows={4} placeholder="Describe el problema con detalle..."
          className={errores.descripcion ? styles.inputError : styles.input}
          aria-describedby={errores.descripcion ? 'error-descripcion' : undefined}
          aria-required="true" maxLength={3000}
        />
        {errores.descripcion && <span id="error-descripcion" className={styles.error} role="alert">{errores.descripcion}</span>}
      </div>

      <div className={styles.fila}>
        <div className={styles.campo}>
          <label htmlFor="categoria">
            Categoría <span aria-hidden="true" className={styles.requerido}>*</span>
          </label>
          <select
            id="categoria" name="categoria"
            value={form.categoria} onChange={handleChange}
            className={errores.categoria ? styles.inputError : styles.input}
            aria-required="true"
          >
            <option value="">Seleccionar...</option>
            {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          {errores.categoria && <span className={styles.error} role="alert">{errores.categoria}</span>}
        </div>

      </div>

      <div className={`${styles.campo} ${styles.campoMapa}`}>
        <label>
          Ubicación en el mapa <span aria-hidden="true" className={styles.requerido}>*</span>
        </label>
        <MapaUbicacion zona={form.zona} ubicacion={form.ubicacion} onChange={handleUbicacion} />
        {errores.zona && <span className={styles.error} role="alert">{errores.zona}</span>}
      </div>

      <div className={styles.campo}>
        <label htmlFor="direccion">Dirección o referencia</label>
        <input id="direccion" name="direccion" value={form.direccion} onChange={handleChange} className={styles.input} placeholder="Calle, intersección o punto de referencia" maxLength={200} />
      </div>

      {/* RF02 - Evidencias */}
      <div className={`${styles.campo} ${styles.campoEvidencias}`}>
        <label>Fotografías de evidencia</label>
        <SubidaEvidencias
          imagenes={form.evidencias}
          onChange={handleEvidencias}
          error={errores.evidencias}
          onProcesando={setLeyendo}
        />
      </div>

      <p className={styles.nota}>
        <span aria-hidden="true" className={styles.requerido}>*</span> Campos obligatorios
      </p>

      <button type="submit" className={styles.btnEnviar} disabled={cargando || leyendo}>
        {leyendo ? 'Procesando fotografías...' : cargando ? 'Enviando...' : 'Crear reporte'}
      </button>
    </form>
  )
}
