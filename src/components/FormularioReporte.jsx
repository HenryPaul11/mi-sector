import { useState } from 'react'
import { CATEGORIAS, ZONAS } from '../data/reportes'
import SubidaEvidencias from './SubidaEvidencias'
import styles from './FormularioReporte.module.css'

const VACÍO = { titulo: '', descripcion: '', categoria: '', zona: '', evidencias: [] }

/**
 * FormularioReporte - RF01 + RF02
 * Props: onSubmit (fn), cargando (bool)
 */
export default function FormularioReporte({ onSubmit, cargando }) {
  const [form, setForm] = useState(VACÍO)
  const [errores, setErrores] = useState({})

  const validar = () => {
    const e = {}
    if (!form.titulo.trim() || form.titulo.trim().length < 5)
      e.titulo = 'El título debe tener al menos 5 caracteres.'
    if (!form.descripcion.trim() || form.descripcion.trim().length < 10)
      e.descripcion = 'La descripción debe tener al menos 10 caracteres.'
    if (!form.categoria)
      e.categoria = 'Selecciona una categoría.'
    if (!form.zona)
      e.zona = 'Selecciona una zona.'
    return e
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errores[e.target.name]) setErrores({ ...errores, [e.target.name]: '' })
  }

  const handleEvidencias = (nuevas) => {
    setForm({ ...form, evidencias: nuevas })
    if (errores.evidencias) setErrores({ ...errores, evidencias: '' })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const e2 = validar()
    if (Object.keys(e2).length > 0) { setErrores(e2); return }
    onSubmit(form)
    setForm(VACÍO)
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
          aria-required="true"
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
          aria-required="true"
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

        <div className={styles.campo}>
          <label htmlFor="zona">
            Zona <span aria-hidden="true" className={styles.requerido}>*</span>
          </label>
          <select
            id="zona" name="zona"
            value={form.zona} onChange={handleChange}
            className={errores.zona ? styles.inputError : styles.input}
            aria-required="true"
          >
            <option value="">Seleccionar...</option>
            {ZONAS.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
          </select>
          {errores.zona && <span className={styles.error} role="alert">{errores.zona}</span>}
        </div>
      </div>

      {/* RF02 - Evidencias */}
      <div className={styles.campo}>
        <label>Fotografías de evidencia</label>
        <SubidaEvidencias
          imagenes={form.evidencias}
          onChange={handleEvidencias}
          error={errores.evidencias}
        />
      </div>

      <p className={styles.nota}>
        <span aria-hidden="true" className={styles.requerido}>*</span> Campos obligatorios
      </p>

      <button type="submit" className={styles.btnEnviar} disabled={cargando}>
        {cargando ? 'Enviando...' : 'Crear reporte'}
      </button>
    </form>
  )
}
