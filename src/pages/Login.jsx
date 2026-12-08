import Icono from '../components/Icono'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import styles from './Login.module.css'
import { ROLES } from '../data/roles'

const CUENTAS_DEMO = [
  { email: 'ciudadano@misector.com', rol: 'ciudadano' },
  { email: 'moderador@misector.com', rol: 'moderador' },
  { email: 'gestor@misector.com',    rol: 'gestor'    },
  { email: 'admin@misector.com',     rol: 'admin'     },
]

const PARTICULAS = [
  { tipo: 'pin',     x: 8,  y: 15, escala: 1.1, duracion: 14, retardo: 0   },
  { tipo: 'circulo', x: 18, y: 70, escala: 0.7, duracion: 18, retardo: 2   },
  { tipo: 'pin',     x: 30, y: 40, escala: 0.8, duracion: 12, retardo: 4   },
  { tipo: 'estrella',x: 45, y: 20, escala: 0.6, duracion: 20, retardo: 1   },
  { tipo: 'circulo', x: 60, y: 80, escala: 0.9, duracion: 16, retardo: 3   },
  { tipo: 'pin',     x: 72, y: 55, escala: 1.2, duracion: 11, retardo: 5   },
  { tipo: 'estrella',x: 85, y: 30, escala: 0.7, duracion: 22, retardo: 2.5 },
  { tipo: 'circulo', x: 92, y: 65, escala: 0.5, duracion: 17, retardo: 0.5 },
  { tipo: 'pin',     x: 50, y: 90, escala: 0.9, duracion: 13, retardo: 6   },
  { tipo: 'estrella',x: 25, y: 85, escala: 0.6, duracion: 19, retardo: 3.5 },
  { tipo: 'circulo', x: 78, y: 10, escala: 0.8, duracion: 15, retardo: 1.5 },
  { tipo: 'pin',     x: 5,  y: 50, escala: 0.6, duracion: 21, retardo: 7   },
]

function Particula({ tipo, x, y, escala, duracion, retardo }) {
  const estilo = { left: `${x}%`, top: `${y}%`, animationDuration: `${duracion}s`, animationDelay: `${retardo}s`, transform: `scale(${escala})` }
  if (tipo === 'pin') return (
    <svg className={styles.particula} style={estilo} width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z" fill="currentColor"/>
    </svg>
  )
  if (tipo === 'estrella') return (
    <svg className={styles.particula} style={estilo} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.46 4.73L5.82 21z" fill="currentColor"/>
    </svg>
  )
  return (
    <svg className={styles.particula} style={estilo} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2.5"/>
    </svg>
  )
}

export default function Login() {
  const { login, registro, error, setError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = location.state?.from || '/'
  const [pestaña, setPestaña] = useState('login') // 'login' | 'registro'
  const [formLogin, setFormLogin] = useState({ email: '', password: '' })
  const [formReg, setFormReg] = useState({ nombre: '', email: '', password: '', confirmar: '' })

  const cambioLogin = (e) => { setFormLogin(f => ({ ...f, [e.target.name]: e.target.value })); if (error) setError('') }
  const cambioReg   = (e) => { setFormReg(f => ({ ...f, [e.target.name]: e.target.value })); if (error) setError('') }

  const cambiarPestaña = (p) => { setPestaña(p); setError('') }

  const handleLogin = (e) => {
    e.preventDefault()
    const ok = login(formLogin.email, formLogin.password)
    if (ok) navigate(destino, { replace: true })
  }

  const handleRegistro = (e) => {
    e.preventDefault()
    const ok = registro(formReg)
    if (ok) navigate('/', { replace: true })
  }

  const usarCuenta = (email) => { setFormLogin({ email, password: '123456' }); setError(''); setPestaña('login') }

  return (
    <main id="contenido-principal" className={styles.page}>
      <div className={styles.fondo} aria-hidden="true">
        {PARTICULAS.map((p, i) => <Particula key={i} {...p} />)}
      </div>

      <div className={styles.card}>
        <div className={styles.logoWrap} aria-hidden="true">
          <div className={styles.logoIcono}><Icono nombre="ubicacion" /></div>
        </div>
        <h1 className={styles.titulo}>MiSector</h1>
        <p className={styles.subtitulo}>Plataforma de reportes ciudadanos</p>

        {/* Pestañas */}
        <div className={styles.pestañas} role="tablist">
          <button role="tab" aria-selected={pestaña === 'login'} className={pestaña === 'login' ? styles.pestañaActiva : styles.pestaña} onClick={() => cambiarPestaña('login')}>
            Iniciar sesión
          </button>
          <button role="tab" aria-selected={pestaña === 'registro'} className={pestaña === 'registro' ? styles.pestañaActiva : styles.pestaña} onClick={() => cambiarPestaña('registro')}>
            Registrarse
          </button>
        </div>

        {/* Login */}
        {pestaña === 'login' && (
          <>
            <form className={styles.form} onSubmit={handleLogin} noValidate>
              {error && <div className={styles.errorMsg} role="alert">{error}</div>}
              <div className={styles.campo}>
                <label htmlFor="email">Correo electrónico</label>
                <input id="email" name="email" type="email" value={formLogin.email} onChange={cambioLogin} className={styles.input} placeholder="correo@ejemplo.com" autoComplete="email" aria-required="true" />
              </div>
              <div className={styles.campo}>
                <label htmlFor="password">Contraseña</label>
                <input id="password" name="password" type="password" value={formLogin.password} onChange={cambioLogin} className={styles.input} placeholder="••••••" autoComplete="current-password" aria-required="true" />
              </div>
              <button type="submit" className={styles.btnLogin}>Ingresar</button>
            </form>
            <div className={styles.cuentas}>
              <p className={styles.cuentasLabel}>Acceso rápido de prueba</p>
              <div className={styles.cuentasBtns}>
                {CUENTAS_DEMO.map((c) => (
                  <button key={c.email} type="button" className={styles.rolBadge} style={{ background: ROLES[c.rol]?.color || '#475569' }}
                    onClick={() => usarCuenta(c.email)} aria-label={`Usar cuenta ${c.rol}`}>
                    {ROLES[c.rol]?.nombre || c.rol}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Registro */}
        {pestaña === 'registro' && (
          <form className={styles.form} onSubmit={handleRegistro} noValidate>
            <p className={styles.indicacion}>Crea tu cuenta para reportar incidencias en tu barrio.</p>
            {error && <div className={styles.errorMsg} role="alert">{error}</div>}
            <div className={styles.campo}>
              <label htmlFor="reg-nombre">Nombre completo</label>
              <input id="reg-nombre" name="nombre" type="text" value={formReg.nombre} onChange={cambioReg} className={styles.input} placeholder="Tu nombre" autoComplete="name" aria-required="true" />
            </div>
            <div className={styles.campo}>
              <label htmlFor="reg-email">Correo electrónico</label>
              <input id="reg-email" name="email" type="email" value={formReg.email} onChange={cambioReg} className={styles.input} placeholder="correo@ejemplo.com" autoComplete="email" aria-required="true" />
            </div>
            <div className={styles.campo}>
              <label htmlFor="reg-password">Contraseña</label>
              <input id="reg-password" name="password" type="password" value={formReg.password} onChange={cambioReg} className={styles.input} placeholder="Mínimo 6 caracteres" autoComplete="new-password" aria-required="true" />
            </div>
            <div className={styles.campo}>
              <label htmlFor="reg-confirmar">Confirmar contraseña</label>
              <input id="reg-confirmar" name="confirmar" type="password" value={formReg.confirmar} onChange={cambioReg} className={styles.input} placeholder="Repite tu contraseña" autoComplete="new-password" aria-required="true" />
            </div>
            <button type="submit" className={styles.btnLogin}>Crear cuenta</button>
          </form>
        )}
      </div>
    </main>
  )
}
