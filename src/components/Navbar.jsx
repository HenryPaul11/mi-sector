import Icono from './Icono'
import { startTransition } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import styles from './Navbar.module.css'

const ROL_ETIQUETAS = {
  ciudadano: { label: 'Ciudadano', color: '#6366f1' },
  moderador: { label: 'Moderador', color: '#f59e0b' },
  gestor:    { label: 'Gestor',    color: '#3b82f6' },
  admin:     { label: 'Admin',     color: '#ef4444' },
}

export default function Navbar() {
  const { usuario, logout, puede } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    startTransition(() => {
      logout()
      navigate('/')
    })
  }

  return (
    <header className={styles.header} role="banner">
      <div className={styles.brand}>
        <span className={styles.logo} aria-hidden="true"><Icono nombre="ubicacion" /></span>
        <span className={styles.title}>MiSector</span>
      </div>

        <nav aria-label="Navegación principal">
          <ul className={styles.navList}>
            <li>
              <NavLink to="/" end className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                Inicio
              </NavLink>
            </li>
            <li>
              <NavLink to="/reportes" className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                Reportes
              </NavLink>
            </li>
            {(!usuario || puede('crear_reporte')) && <li>
              <NavLink to="/nuevo" className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                Crear reporte
              </NavLink>
            </li>}
            {puede('ver_mis_reportes') && <li>
              <NavLink to="/mis-reportes" className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                Mis reportes
              </NavLink>
            </li>}
            {(puede('moderar')) && (
              <li>
                <NavLink to="/moderacion" className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                  Moderación
                </NavLink>
              </li>
            )}
            {(puede('ver_estadisticas')) && (
              <li>
                <NavLink to="/estadisticas" className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                  Estadísticas
                </NavLink>
              </li>
            )}
            {puede('ver_auditoria') && (
              <li>
                <NavLink to="/auditoria" className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                  Auditoría
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

      <div className={styles.usuario}>
        {usuario ? (
          <>
            <span
              className={styles.rolBadge}
              style={{ background: ROL_ETIQUETAS[usuario.rol]?.color }}
              aria-label={`Rol: ${ROL_ETIQUETAS[usuario.rol]?.label}`}
            >
              {ROL_ETIQUETAS[usuario.rol]?.label}
            </span>
            <span className={styles.nombreUsuario}>{usuario.nombre}</span>
            <button className={styles.btnLogout} onClick={handleLogout} aria-label="Cerrar sesión">
              Salir
            </button>
          </>
        ) : (
          <NavLink to="/login" className={styles.btnLoginNav}>
            Iniciar sesión
          </NavLink>
        )}
      </div>
    </header>
  )
}
