import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import App from '../App'
import { reportesService } from '../services/reportesService'

afterEach(cleanup)

function ingresar(rol) {
  window.history.replaceState({}, '', '/login')
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: `Usar cuenta ${rol}` }))
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
}

describe('Inicio según el rol', () => {
  it.each([
    ['ciudadano', 'Mi actividad en el sector', 'Mis reportes', 'Reportes de la comunidad', 'Ver mi actividad', '/mis-reportes'],
    ['moderador', 'Revisión de reportes', 'Sin fotografías', 'Pendientes de revisión', 'Abrir moderación', '/moderacion'],
    ['gestor', 'Atención de incidencias', 'En atención', 'Prioridades de atención', 'Revisar antecedentes', '/auditoria'],
    ['admin', 'Resumen del sistema', 'Pendientes globales', 'Últimos reportes visibles', 'Consultar estadísticas', '/estadisticas'],
  ])('muestra el panel de %s sin la portada pública', (rol, titulo, indicador, seccion, enlace, destino) => {
    ingresar(rol)
    expect(screen.getByRole('heading', { name: titulo, level: 1 })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Reporta lo que necesita atención en tu barrio' })).not.toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /Ciudadano fotografiando/ })).not.toBeInTheDocument()
    const resumen = screen.getByRole('region', { name: 'Resumen de actividad' })
    expect(within(resumen).getAllByRole('group')).toHaveLength(4)
    expect(within(resumen).getByRole('group', { name: indicador })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: seccion })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: enlace })).toHaveAttribute('href', destino)
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument()
  })

  it('los indicadores ciudadanos cuentan la actividad propia, incluyendo ceros reales', () => {
    ingresar('ciudadano')
    const resumen = within(screen.getByRole('region', { name: 'Resumen de actividad' }))
    expect(within(resumen.getByRole('group', { name: 'Mis reportes' })).getByRole('definition')).toHaveTextContent('1')
    expect(within(resumen.getByRole('group', { name: 'Mis resueltos' })).getByRole('definition')).toHaveTextContent('0')
    expect(within(resumen.getByRole('group', { name: 'Mis respaldos' })).getByRole('definition')).toHaveTextContent('0')
    expect(screen.getByRole('region', { name: 'Mi seguimiento reciente' })).toHaveTextContent('Hueco en Av. Quito frente al parque')
    expect(screen.getByRole('list', { name: 'Reportes de la comunidad' })).not.toHaveTextContent('Hueco en Av. Quito frente al parque')
  })

  it('vuelve a la presentación pública al cerrar sesión', () => {
    ingresar('gestor')
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    expect(screen.getByRole('heading', { name: 'Reporta lo que necesita atención en tu barrio' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Resumen de actividad' })).not.toBeInTheDocument()
  })

  it('el resumen exige una sesión y no inventa actividad para un ciudadano nuevo', () => {
    expect(() => reportesService.resumenInicio(null)).toThrow(/sesión válida/)
    const resumen = reportesService.resumenInicio({ id: 999, rol: 'ciudadano' })
    expect(resumen.indicadores).toEqual({ propios: 0, pendientes: 0, resueltos: 0, respaldados: 0 })
    expect(resumen.seguimiento).toHaveLength(0)
  })

  it('actualiza el resumen tras un respaldo y excluye los ocultos de las colas operativas', () => {
    const ciudadano = { id: 998, rol: 'ciudadano' }
    const moderador = { id: 2, nombre: 'Mod. García', rol: 'moderador' }
    // Reporte 4 (fuga de agua, en_revision) es público — lo usa el ciudadano para respaldar
    reportesService.validar(4, ciudadano)
    expect(reportesService.resumenInicio(ciudadano).indicadores.respaldados).toBe(1)
    reportesService.ocultar(4, moderador)
    try {
      expect(reportesService.resumenInicio(ciudadano).indicadores.respaldados).toBe(0)
      expect(reportesService.resumenInicio(moderador).indicadores.ocultos).toBe(1)
      expect(reportesService.resumenInicio({ id: 3, rol: 'gestor' }).reportes.some((r) => r.id === 4)).toBe(false)
      expect(reportesService.resumenInicio({ id: 4, rol: 'admin' }).indicadores.total).toBe(7)
    } finally { reportesService.mostrar(4, moderador) }
  })
})
