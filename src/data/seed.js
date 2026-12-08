// Genera una copia nueva de los datos de ejemplo en cada inicializacion.
export function crearDatosMock() {
// RF09 - Historial de cambios de estado
const historialData = [
  { id: 1, reporteId: 1, estado: 'recibido',    fecha: '2026-10-15T12:00:00-05:00', responsable: 'Sistema',        encargado: null,            fechaEstimada: null,   fechaResolucion: null, notaGestor: null },
  { id: 2, reporteId: 1, estado: 'en_revision', fecha: '2026-10-16T09:30:00-05:00', responsable: 'Gest. Morales', encargado: 'Gest. Morales', fechaEstimada: null,   fechaResolucion: null, notaGestor: 'Se verificó la ubicación exacta del hueco. Requiere intervención de asfalto en frío.' },
  { id: 3, reporteId: 1, estado: 'en_atencion', fecha: '2026-10-18T08:00:00-05:00', responsable: 'Gest. Morales', encargado: 'Cuadrilla Vial Norte', fechaEstimada: '2026-10-20', fechaResolucion: null, notaGestor: 'El trabajo se realizará el viernes 20 de octubre con bacheo en frío. Se solicitaron materiales.' },
  { id: 4, reporteId: 4, estado: 'recibido',    fecha: '2026-10-22T12:00:00-05:00', responsable: 'Sistema',        encargado: null,            fechaEstimada: null,   fechaResolucion: null, notaGestor: null },
  { id: 5, reporteId: 4, estado: 'en_revision', fecha: '2026-10-23T10:15:00-05:00', responsable: 'Gest. Morales', encargado: 'Gest. Morales', fechaEstimada: null,   fechaResolucion: null, notaGestor: 'Fuga confirmada. Se midió el caudal de pérdida: aproximadamente 2 litros por minuto. Se escala a empresa de agua.' },
  { id: 6, reporteId: 6, estado: 'recibido',    fecha: '2026-10-10T12:00:00-05:00', responsable: 'Sistema',        encargado: null,            fechaEstimada: null,   fechaResolucion: null, notaGestor: null },
  { id: 7, reporteId: 6, estado: 'resuelto',    fecha: '2026-10-14T16:00:00-05:00', responsable: 'Gest. Morales', encargado: 'Empresa de Obras Públicas', fechaEstimada: null, fechaResolucion: '2026-10-14', notaGestor: 'Rampa reconstruida con hormigón reforzado. Se verificó el acceso con silla de ruedas. Caso cerrado.' },
]

let reportesData = [
  {
    id: 1,
    titulo: 'Hueco en Av. Quito frente al parque',
    descripcion: 'Existe un hueco de aproximadamente 50cm de diámetro que representa peligro para los conductores y peatones.',
    categoria: 'baches',
    zona: 'centro',
    estado: 'en_atencion',
    fecha: '2026-10-15',
    validaciones: 12,
    autor: 'Juan Pérez',
    autorId: 1,
    oculto: false,
    // Las evidencias locales se asignan al preparar los datos mock.
    evidencias: [],
  },
  {
    id: 2,
    titulo: 'Luminaria apagada en calle Ibarra',
    descripcion: 'Tres postes de luz llevan más de dos semanas apagados, generando inseguridad en el sector.',
    categoria: 'luminarias',
    zona: 'norte',
    estado: 'recibido',
    fecha: '2026-10-18',
    validaciones: 7,
    autor: 'María Gómez',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 3,
    titulo: 'Acumulación de basura en esquina de la 29 de Mayo',
    descripcion: 'Los residentes del sector han acumulado basura en la esquina y no es retirada desde hace más de una semana.',
    categoria: 'basura',
    zona: 'sur',
    estado: 'recibido',
    fecha: '2026-10-20',
    validaciones: 5,
    autor: 'Carlos López',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 4,
    titulo: 'Fuga de agua en tubería principal',
    descripcion: 'Se observa fuga constante de agua en la tubería principal de la calle Latacunga. Se desperdicia agua hace varios días.',
    categoria: 'agua',
    zona: 'este',
    estado: 'en_revision',
    fecha: '2026-10-22',
    validaciones: 9,
    autor: 'Ana Morales',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 5,
    titulo: 'Señal de tránsito caída',
    descripcion: 'La señal de PARE en la intersección de las calles principales se encuentra caída desde la semana pasada.',
    categoria: 'senalizacion',
    zona: 'oeste',
    estado: 'recibido',
    fecha: '2026-10-24',
    validaciones: 3,
    autor: 'Pedro Ruiz',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 6,
    titulo: 'Rampa de accesibilidad dañada',
    descripcion: 'La rampa para personas con movilidad reducida frente al mercado municipal está completamente dañada.',
    categoria: 'accesibilidad',
    zona: 'centro',
    estado: 'resuelto',
    fecha: '2026-10-10',
    validaciones: 15,
    autor: 'Lucía Vera',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 7,
    titulo: 'Señalización vial borrada en Av. Los Álamos',
    descripcion: 'Las líneas de cruce peatonal están completamente borradas, poniendo en riesgo a los peatones que cruzan la avenida.',
    categoria: 'senalizacion',
    zona: 'norte',
    estado: 'en_revision',
    fecha: '2026-10-25',
    validaciones: 6,
    autor: 'Rosa Medina',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
]

const direcciones = ['Av. Quito, frente al parque', 'Calle Ibarra, sector norte', 'Esquina de la calle 29 de Mayo', 'Calle Latacunga, tubería principal', 'Intersección de calles principales, sector oeste', 'Frente al mercado municipal', 'Av. Los Álamos, cruce peatonal']
reportesData = reportesData.map((reporte, index) => ({ ...reporte, autorId: index === 0 ? 1 : index + 4, direccion: direcciones[index], respaldos: [], evidencias: [`${import.meta.env.BASE_URL}mock/${reporte.categoria}.svg`] }))
// Todo reporte incluye la entrada de recepción, también en los datos de prueba.
for (const reporte of reportesData) {
  if (!historialData.some((evento) => evento.reporteId === reporte.id)) {
    historialData.push({ id: historialData.length + 1, reporteId: reporte.id, estado: 'recibido', fecha: `${reporte.fecha}T12:00:00-05:00`, responsable: reporte.autor })
  }
}

return { reportes: reportesData, historial: historialData }
}
