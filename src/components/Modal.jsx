import { useEffect, useId, useRef, useState } from 'react'
import styles from './Modal.module.css'

export default function Modal({ titulo, children, onCerrar, hayCambios = false, ocupado = false, amplio = false, variante = 'formulario' }) {
  const dialogo = useRef(null)
  const tituloId = useId()
  const [confirmandoSalida, setConfirmandoSalida] = useState(false)

  useEffect(() => {
    const elemento = dialogo.current
    const anterior = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    elemento.showModal()
    return () => {
      elemento.close()
      document.body.style.overflow = overflow
      if (anterior?.isConnected) anterior.focus()
    }
  }, [])

  useEffect(() => {
    dialogo.current.querySelector('h2')?.focus()
  }, [titulo, confirmandoSalida])

  const solicitarCierre = () => {
    if (ocupado) return
    if (hayCambios) setConfirmandoSalida(true)
    else onCerrar()
  }

  return (
    <dialog ref={dialogo} className={`${styles.modal} ${amplio ? styles.amplio : ''} ${styles[variante] || ''}`} aria-labelledby={tituloId}
      onCancel={(event) => { event.preventDefault(); solicitarCierre() }}>
      <header className={styles.encabezado}>
        <h2 id={tituloId} tabIndex={-1}>{titulo}</h2>
        <button type="button" className={styles.cerrar} aria-label="Cerrar diálogo" disabled={ocupado} onClick={solicitarCierre}>×</button>
      </header>
      <div className={styles.contenido}>
        {confirmandoSalida && <section role="alert" className={styles.confirmacion}>
          <h3>¿Descartar los cambios?</h3><p>Tu reporte todavía no se ha guardado.</p>
          <div className="acciones"><button type="button" onClick={() => setConfirmandoSalida(false)}>Seguir editando</button><button type="button" className="botonPeligro" onClick={onCerrar}>Descartar cambios</button></div>
        </section>}
        <div hidden={confirmandoSalida}>{children}</div>
      </div>
    </dialog>
  )
}
