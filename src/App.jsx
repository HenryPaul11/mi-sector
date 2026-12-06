import { BrowserRouter, Routes, Route } from 'react-router-dom'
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

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Consulta pública */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Inicio />} />
          <Route path="/reportes" element={<ListaReportes />} />
          <Route path="/reportes/:id" element={<DetalleReporte />} />

          {/* Requieren sesión */}
          <Route path="/nuevo" element={
            <RutaProtegida permiso="crear_reporte"><NuevoReporte /></RutaProtegida>
          } />
          <Route path="/mis-reportes" element={
            <RutaProtegida permiso="ver_mis_reportes"><MisReportes /></RutaProtegida>
          } />

          {/* Solo moderador / admin */}
          <Route path="/moderacion" element={
            <RutaProtegida permiso="moderar"><Moderacion /></RutaProtegida>
          } />

          {/* Solo admin */}
          <Route path="/auditoria" element={
            <RutaProtegida permiso="ver_auditoria"><Auditoria /></RutaProtegida>
          } />
          <Route path="/estadisticas" element={
            <RutaProtegida permiso="ver_estadisticas"><Estadisticas /></RutaProtegida>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
