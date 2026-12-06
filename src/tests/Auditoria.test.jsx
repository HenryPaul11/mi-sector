import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react'
import App from '../App'
import { reportesService } from '../services/reportesService'

afterEach(cleanup)

function abrir(ruta) {
  window.history.replaceState({}, '', ruta)
  render(<App />)
}

function ingresar(rol) {
  fireEvent.click(screen.getByRole('button', { name: `Usar cuenta ${rol}` }))
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
}

describe('Auditoría de moderación', () => {
  it('registra una acción del moderador y permite al gestor consultarla al cambiar de cuenta', () => {
    abrir('/moderacion')
    ingresar('moderador')
    const fila = screen.getAllByRole('row')[1]
    const titulo = within(fila).getByRole('link').textContent
    fireEvent.click(within(fila).getByRole('button', { name: 'Ocultar' }))
    fireEvent.click(within(fila).getByRole('button', { name: 'Mostrar' }))
    expect(screen.queryByRole('link', { name: 'Auditoría' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    fireEvent.click(screen.getByRole('link', { name: 'Iniciar sesión' }))
    ingresar('gestor')
    fireEvent.click(screen.getByRole('link', { name: 'Auditoría' }))
    const filas = screen.getAllByRole('row')
    expect(within(filas[1]).getByText('Mostrar reporte')).toBeInTheDocument()
    expect(within(filas[1]).getByText('Oculto → Visible')).toBeInTheDocument()
    expect(within(filas[2]).getByText('Visible → Oculto')).toBeInTheDocument()
    expect(within(filas[1]).getByText('Mod. García')).toBeInTheDocument()
    expect(filas[1]).toHaveTextContent(titulo)
    expect(filas[1].querySelector('time')).toHaveAttribute('datetime')
    expect(screen.queryByRole('button', { name: /Ocultar|Mostrar/ })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Acción'), { target: { value: 'ocultar' } })
    expect(screen.getAllByRole('row')).toHaveLength(2)
    fireEvent.change(screen.getByLabelText('Buscar por responsable o reporte'), { target: { value: 'Sin coincidencias' } })
    expect(screen.getByText('No hay acciones que coincidan con los filtros.')).toBeInTheDocument()
  })

  it.each(['gestor', 'admin'])('permite consultar la auditoría al %s', (rol) => {
    abrir('/auditoria')
    ingresar(rol)
    expect(screen.getByRole('heading', { name: 'Auditoría de moderación' })).toBeInTheDocument()
  })

  it.each(['ciudadano', 'moderador'])('deniega acceso directo y oculta el enlace al %s', (rol) => {
    abrir('/auditoria')
    expect(window.location.pathname).toBe('/login')
    ingresar(rol)
    expect(screen.getByText(/No tienes permiso/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Auditoría' })).not.toBeInTheDocument()
  })

  it('no registra cambios fallidos o repetidos, ni permite alterar el registro devuelto', () => {
    const responsable = { id: 2, nombre: 'Mod. García', rol: 'moderador' }
    const antes = reportesService.auditoria().length
    expect(() => reportesService.ocultar(1)).toThrow(/responsable/)
    expect(() => reportesService.ocultar(1, { ...responsable, rol: 'gestor' })).toThrow(/permisos/)
    expect(() => reportesService.ocultar(-1, responsable)).toThrow('Reporte no encontrado.')
    expect(reportesService.auditoria()).toHaveLength(antes)
    expect(reportesService.obtenerPorId(1).oculto).toBe(false)
    reportesService.ocultar(1, responsable)
    reportesService.ocultar(1, responsable)
    expect(reportesService.auditoria()).toHaveLength(antes + 1)
    const eventos = reportesService.auditoria()
    eventos[0].responsableNombre = 'Alterado'
    expect(reportesService.auditoria()[0].responsableNombre).toBe('Mod. García')
    reportesService.mostrar(1, responsable)
  })

  it('conserva el título y responsable aunque se elimine el reporte', () => {
    const reporte = reportesService.crear({ titulo: 'Reporte para auditoría', descripcion: 'Descripción para comprobar el historial.', categoria: 'baches', zona: 'norte', autorId: 99, autor: 'Autor de prueba' })
    reportesService.ocultar(reporte.id, { id: 2, nombre: 'Mod. García', rol: 'moderador' })
    reportesService.eliminar(reporte.id, { id: 99, rol: 'ciudadano' })
    expect(reportesService.auditoria()[0]).toMatchObject({ reporteId: reporte.id, reporteTitulo: reporte.titulo, responsableRol: 'moderador', accion: 'ocultar' })
  })
})
