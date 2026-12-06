import styles from './Portada.module.css'

export default function Portada({ titulo, descripcion, imagen, imagenAlt, children }) {
  return (
    <section className={styles.portada} aria-labelledby="titulo-portada">
      <div className={styles.contenido}>
        <h1 id="titulo-portada" className={styles.titulo}>{titulo}</h1>
        <p className={styles.descripcion}>{descripcion}</p>
        <div className={styles.acciones}>{children}</div>
      </div>
      <img className={styles.imagen} src={imagen} alt={imagenAlt} fetchPriority="high" width="1536" height="1024" />
    </section>
  )
}
