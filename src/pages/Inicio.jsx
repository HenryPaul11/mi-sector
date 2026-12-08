import { useState } from 'react'
import { Link } from 'react-router-dom'
import EnlaceDetalle from '../components/EnlaceDetalle'
import TarjetaIncidencia from '../components/TarjetaIncidencia'
import TarjetaEstadistica from '../components/TarjetaEstadistica'
import InsigniaEstado from '../components/InsigniaEstado'
import Portada from '../components/Portada'
import EnlaceBoton from '../components/EnlaceBoton'
import Contenedor from '../components/Contenedor'
import RejillaReportes from '../components/RejillaReportes'
import { useAuth } from '../context/useAuth'
import { reportesService } from '../services/reportesService'
import { ROLES } from '../data/roles'
import imagenPortada from '../assets/reporte-ciudadano.png'
import styles from './Inicio.module.css'

const PERFILES = {
  ciudadano: {
    titulo: 'Mi actividad en el sector',
    descripcion: 'Consulta tus reportes, sus avances y los problemas que respaldas.',
    indicadores: [
      ['propios', 'Mis reportes', 'Publicados por ti', 'ubicacion'],
      ['pendientes', 'Mis pendientes', 'Todavía en proceso', 'aviso'],
      ['resueltos', 'Mis resueltos', 'Incidencias finalizadas', 'exito'],
      ['respaldados', 'Mis respaldos', 'Reportes ajenos que apoyas', 'validar'],
    ],
    seccion: 'Reportes de la comunidad',
    contexto: 'Incidencias recientes de otros ciudadanos que puedes consultar y respaldar.',
    vacio: 'Todavía no hay reportes de otros ciudadanos para mostrar.',
    enlace: ['/mis-reportes', 'Ver mi actividad'],
  },
  moderador: {
    titulo: 'Revisión de reportes',
    descripcion: 'Revisa la calidad del contenido y organiza las incidencias de la comunidad.',
    indicadores: [
      ['recibidos', 'Pendientes de revisión', 'Recibidos, aún no aprobados', 'aviso'],
      ['sinEvidencia', 'Sin fotografías', 'Reportes visibles sin evidencia', 'camara'],
      ['ocultos', 'Ocultos', 'Fuera de la consulta pública', 'ocultar'],
      ['acciones', 'Mis acciones', 'Cambios de visibilidad realizados', 'mostrar'],
    ],
    seccion: 'Pendientes de revisión',
    contexto: 'Reportes recibidos que aún no han sido aprobados. Revisalos para que sean visibles al público.',
    vacio: 'No hay reportes pendientes de revisión. ¡Todo al día!',
    enlace: ['/moderacion', 'Abrir moderación'],
  },
  gestor: {
    titulo: 'Atención de incidencias',
    descripcion: 'Da seguimiento a los casos pendientes y registra su avance.',
    indicadores: [
      ['recibidos', 'Recibidos', 'Nuevas incidencias visibles', 'ubicacion'],
      ['enRevision', 'En revisión', 'Casos en evaluación', 'mostrar'],
      ['enAtencion', 'En atención', 'Casos con atención iniciada', 'via'],
      ['resueltos', 'Resueltos', 'Incidencias visibles finalizadas', 'exito'],
    ],
    seccion: 'Prioridades de atención',
    contexto: 'Incidencias abiertas ordenadas por respaldo comunitario; a igual respaldo, primero las más antiguas.',
    vacio: 'No hay incidencias visibles pendientes de atención.',
    enlace: ['/auditoria', 'Revisar antecedentes'],
  },
  admin: {
    titulo: 'Resumen del sistema',
    descripcion: 'Supervisa el estado global de los reportes y la actividad de la plataforma.',
    indicadores: [
      ['total', 'Reportes totales', 'Incluye visibles y ocultos', 'ubicacion'],
      ['pendientes', 'Pendientes globales', 'Recibidos, en revisión y en atención', 'aviso'],
      ['resueltos', 'Resueltos globales', 'Incluye visibles y ocultos', 'exito'],
      ['ocultos', 'Reportes ocultos', 'Fuera de la consulta pública', 'ocultar'],
    ],
    seccion: 'Últimos reportes visibles',
    contexto: 'Vista de supervisión de la actividad reciente de la comunidad.',
    vacio: 'Todavía no hay reportes visibles en el sistema.',
    enlace: ['/estadisticas', 'Consultar estadísticas'],
  },
}

function InicioPublico() {
  const reportes = [...reportesService.listar()].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id).slice(0, 4)
  return <Contenedor>
    <Portada titulo="Reporta lo que necesita atención en tu barrio"
      descripcion="Sube una foto, indica dónde ocurre y consulta el estado de tu reporte."
      imagen={imagenPortada} imagenAlt="Ciudadano fotografiando un bache en la calle para reportarlo.">
      <EnlaceBoton to="/nuevo">Crear reporte</EnlaceBoton>
      <EnlaceBoton to="/reportes" variante="secundario">Ver reportes</EnlaceBoton>
    </Portada>
    <section className={styles.seccionPublica} aria-labelledby="reportes-recientes">
      <h2 id="reportes-recientes" className={styles.seccionTitulo}>Reportes recientes</h2>
      <RejillaReportes etiqueta="Reportes recientes">{reportes.map((reporte) => <TarjetaIncidencia key={reporte.id} reporte={reporte} compacta />)}</RejillaReportes>
      {reportes.length === 0 && <p>Aún no hay reportes aprobados. Sé el primero en reportar un problema en tu barrio.</p>}
    </section>
  </Contenedor>
}

export default function Inicio() {
  const { usuario, puede } = useAuth()
  if (!usuario) return <InicioPublico />

  const perfil = PERFILES[usuario.rol]
  const resumen = reportesService.resumenInicio(usuario)
  const [, actualizar] = useState(0)

  return <Contenedor titulo={perfil.titulo} descripcion={`${usuario.nombre}. ${perfil.descripcion}`}
    acciones={<div className={styles.enlaces}>
      <Link to={perfil.enlace[0]}>{perfil.enlace[1]}</Link>
      <Link to="/reportes">Ver reportes</Link>
    </div>}>
    <section className={styles.indicadores} aria-label="Resumen de actividad">
      {perfil.indicadores.map(([clave, etiqueta, detalle, icono]) =>
        <TarjetaEstadistica key={clave} etiqueta={etiqueta} valor={resumen.indicadores[clave]}
          detalle={detalle} icono={icono} color={ROLES[usuario.rol].color} />)}
    </section>

    {usuario.rol === 'ciudadano' && <section className={styles.seguimiento} aria-labelledby="mi-seguimiento">
      <h2 id="mi-seguimiento" className={styles.seccionTitulo}>Mi seguimiento reciente</h2>
      {resumen.seguimiento.length === 0 ? <p>Aún no has creado reportes. Puedes crear el primero desde la navegación.</p> :
        <ul className={styles.listaSeguimiento}>{resumen.seguimiento.map((reporte) => <li key={reporte.id}>
          <div><EnlaceDetalle reporteId={reporte.id}>{reporte.titulo}</EnlaceDetalle><p>{reporte.direccion || 'Sin referencia de ubicación'}</p></div>
          <InsigniaEstado estado={reporte.estado} />
        </li>)}</ul>}
    </section>}

    <section className={styles.seccion} aria-labelledby="reportes-del-perfil">
      <div className={styles.encabezado}><div>
        <h2 id="reportes-del-perfil" className={styles.seccionTitulo}>{perfil.seccion}</h2>
        <p className={styles.contexto}>{perfil.contexto}</p>
      </div></div>
      {resumen.reportes.length === 0 ? <p className={styles.vacio}>{perfil.vacio}</p> :
        <RejillaReportes etiqueta={perfil.seccion}>{resumen.reportes.map((reporte) =>
          <TarjetaIncidencia key={reporte.id} reporte={reporte}
            compacta={false}
            onValidar={puede('validar_reporte') ? (id) => { try { reportesService.validar(id, usuario); actualizar(n => n + 1) } catch(_){} } : undefined}
          />)}</RejillaReportes>}
    </section>
  </Contenedor>
}
