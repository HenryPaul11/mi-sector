import Icono from './Icono'
import { startTransition } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { ROLES } from '../data/roles'
import { useAuth } from '../context/useAuth'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { usuario, logout, puede } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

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
              <NavLink to="/nuevo" state={{ fondo: location }} className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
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
            {puede('admin') && (
              <>
                <li>
                  <NavLink to="/admin/usuarios" className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                    Usuarios
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/roles" className={({ isActive }) => isActive ? styles.linkActive : styles.link}>
                    Roles
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>

      <div className={styles.usuario}>
        {usuario ? (
          <>
            <span
              className={styles.rolBadge}
              style={{ background: ROLES[usuario.rol]?.color }}
              aria-label={`Rol: ${ROLES[usuario.rol]?.nombre}`}
            >
              {ROLES[usuario.rol]?.nombre}
            </span>
            <span className={styles.nombreUsuario}>{usuario.nombre}</span>
            <button className={styles.btnLogout} onClick={handleLogout} aria-label="Cerrar sesión">
              Salir
            </button>
          </>
        ) : (
          location.pathname !== '/login' && (
            <NavLink to="/login" className={styles.btnLoginNav}>
              Iniciar sesión
            </NavLink>
          )
        )}
      </div>
    </header>
  )
}
