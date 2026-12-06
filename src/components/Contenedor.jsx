import styles from './Contenedor.module.css'

export default function Contenedor({ children, titulo, descripcion, acciones }) {
  return (
    <main id="contenido-principal" className={styles.contenedor} tabIndex={-1}>
      {titulo && <header className={styles.encabezado}>
        <div><h1>{titulo}</h1>{descripcion && <p>{descripcion}</p>}</div>
        {acciones && <div className={styles.acciones}>{acciones}</div>}
      </header>}
      {children}
    </main>
  )
}
