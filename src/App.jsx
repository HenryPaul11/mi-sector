import { BrowserRouter, Routes, Route, useLocation, matchPath } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import RutaProtegida from './components/RutaProtegida'
import Login from './pages/Login'
import Inicio from './pages/Inicio'
import ListaReportes from './pages/ListaReportes'
import NuevoReporte from './pages/NuevoReporte'
import DetalleReporte from './pages/DetalleReporte'
import MisReportes from './pages/MisReportes'
import Moderacion from './pages/Moderacion'
import Estadisticas from './pages/Estadisticas'
import Auditoria from './pages/Auditoria'
import AdminUsuarios from './pages/AdminUsuarios'
import AdminRoles from './pages/AdminRoles'
import Contenedor from './components/Contenedor'
import { useAuth } from './context/useAuth'
import { useEffect } from 'react'

function Aplicacion() {
  const location = useLocation()
  const { usuario, puede } = useAuth()

  // Sincroniza el fondo del body con la ruta activa para evitar el flash blanco/gris
  useEffect(() => {
    const esLogin = location.pathname === '/login'
    document.body.style.background = esLogin
      ? 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 45%, #60a5fa 100%)'
      : ''
    document.body.style.transition = 'background 0.3s ease'
    return () => {
      document.body.style.background = ''
      document.body.style.transition = ''
    }
  }, [location.pathname])
  const creando = location.pathname === '/nuevo' && (!usuario || puede('crear_reporte'))
  const viendoDetalle = !!matchPath('/reportes/:id', location.pathname)
  const fondo = creando || viendoDetalle ? location.state?.fondo || { ...location, pathname: '/reportes' } : location

  return <>
    <Navbar />
    <Routes location={fondo}>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Inicio />} />
      <Route path="/reportes" element={<ListaReportes />} />
      <Route path="/reportes/:id" element={<DetalleReporte />} />
      <Route path="/nuevo" element={<RutaProtegida permiso="crear_reporte"><NuevoReporte /></RutaProtegida>} />
      <Route path="/mis-reportes" element={<RutaProtegida permiso="ver_mis_reportes"><MisReportes /></RutaProtegida>} />
      <Route path="/moderacion" element={<RutaProtegida permiso="moderar"><Moderacion /></RutaProtegida>} />
      <Route path="/auditoria" element={<RutaProtegida permiso="ver_auditoria"><Auditoria /></RutaProtegida>} />
      <Route path="/estadisticas" element={<RutaProtegida permiso="ver_estadisticas"><Estadisticas /></RutaProtegida>} />
      <Route path="/admin/usuarios" element={<RutaProtegida permiso="admin"><AdminUsuarios /></RutaProtegida>} />
      <Route path="/admin/roles" element={<RutaProtegida permiso="admin"><AdminRoles /></RutaProtegida>} />
      <Route path="*" element={<Contenedor titulo="Página no encontrada"><p>Utiliza la navegación para volver a los reportes de tu comunidad.</p></Contenedor>} />
    </Routes>
    {creando && <RutaProtegida permiso="crear_reporte"><NuevoReporte /></RutaProtegida>}
    {viendoDetalle && <Routes><Route path="/reportes/:id" element={<DetalleReporte />} /></Routes>}
  </>
}

export default function App() {
  return <AuthProvider><BrowserRouter basename={import.meta.env.BASE_URL}><Aplicacion /></BrowserRouter></AuthProvider>
}
