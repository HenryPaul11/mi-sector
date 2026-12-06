# Ruta de implementación de MiSector

Objetivo: completar la interfaz del segundo parcial con datos simulados. En el tercer parcial se incorporarán API, autenticación y persistencia reales, conservando los contratos y los flujos de la interfaz.

## Alcance acordado

Se conservan los cuatro actores del avance original. El Word del segundo parcial no fija un mínimo de cuatro roles; el PDF sí los define como parte del alcance. La propuesta de fusionar moderador y gestor queda descartada.

| Perfil | Responsabilidad | Acciones propias | Límites |
| --- | --- | --- | --- |
| Visitante (sin cuenta) | Consulta pública | Explorar, buscar, filtrar y consultar detalles visibles | No crea ni respalda reportes |
| Ciudadano | Participación y seguimiento | Crear con evidencia y ubicación, corregir reportes propios recién recibidos, respaldar reportes ajenos una vez, consultar reportes y respaldos propios | No modera ni cambia estados de atención |
| Moderador | Calidad y organización de los reportes | Revisar, reclasificar, fusionar duplicados, ocultar y restaurar con motivo | No registra atención ni resoluciones, no administra cuentas |
| Gestor | Atención de incidencias | Revisar casos, cambiar estados, justificar rechazo, registrar actuaciones y resolución con evidencia | No fusiona ni oculta contenido, no administra usuarios |
| Administrador | Configuración y supervisión | Gestionar usuarios, roles, categorías y zonas; estadísticas globales y auditoría | No hereda automáticamente las acciones operativas de otros perfiles |

La consulta de auditoría del gestor se conserva como acceso de lectura para consultar antecedentes de moderación. La autorización real se aplicará en servidor en el tercer parcial; los permisos actuales son una simulación del contrato.

## Criterios de interfaz

- Contenedor compartido de hasta 1680 px con márgenes interiores de 12–16 px en móvil y 20–24 px en escritorio.
- Tarjetas con imagen principal, título, descripción, ubicación y acciones; rejilla de una a cuatro columnas según ancho útil; separación de 12–16 px.
- El reemplazo de una imagen ausente se identifica como tal, sin presentar fotografías genéricas como evidencia de un incidente.
- Modales para crear, editar y confirmar; pantalla completa en móvil, foco controlado, Escape y retorno al control de origen.
- El formulario conserva el borrador al volver desde similares y después de un error. Se limpia al completar la operación.
- Mapa, auditoría, estadísticas y listados administrativos conservan una vista propia. Los detalles mantienen una URL compartible.
- La portada de presentación con imagen y llamadas a crear o explorar se muestra únicamente sin sesión. Los cuatro roles tienen un inicio compacto con indicadores pertinentes: actividad propia del ciudadano, revisión del moderador, atención del gestor y supervisión global del administrador.
- Estados de carga, vacío, error, éxito y operación pendiente; controles accesibles y contraste de texto normal de al menos 4.5:1.

## Etapas y aceptación

| Etapa | Trabajo | Criterio de cierre |
| --- | --- | --- |
| 1. Estabilización | Formulario, efectos de render, validación de entradas y responsables, autores e historial coherentes; Node y despliegue | Pruebas y build exitosos; no hay pérdida de datos ni estados inexistentes |
| 2. Base visual | Contenedores y rejillas compartidos, tarjeta visual, modal accesible, creación y edición reutilizando formulario | Flujo ciudadano utilizable entre 360 y 1920 px, sin márgenes excesivos ni desbordamiento |
| 3. Preparación de servicios | Contratos documentados, autenticación separada, servicios asíncronos simulados, carga, error, reintento y cancelación | Cambiar a HTTP no obliga a rediseñar pantallas; los errores preservan los borradores |
| 4. Flujo ciudadano | Mapa y ubicación (RF01/RF03), evidencias (RF02), filtros (RF04), cercanía (RF05), respaldo único (RF06), prioridad (RF07), propios y respaldados (RF11) | Dos ciudadanos tienen respaldos independientes y solo uno por incidencia; lista y mapa comparten filtros |
| 5. Moderación y atención | Reclasificación y fusión sin duplicar respaldos (RF10), visibilidad con motivo; bandeja de gestor, estados y resolución con evidencia (RF08/RF09) | Cada rol tiene tareas distintas; cambios trazables y motivos consultables |
| 6. Administración | Usuarios y asignación de roles, categorías, zonas, auditoría global, estadísticas y tiempo de resolución (RF12) | Las operaciones se reflejan en formularios, listados e indicadores |
| 7. Verificación | Pruebas de reglas y flujos, responsive, teclado y contraste, dataset de 500 incidencias, rendimiento, compatibilidad y despliegue | Evidencias de los RNF y aplicación publicada con rutas directas funcionales |

## Reglas que deben conservarse

1. Los respaldos pertenecen a un ciudadano y un reporte. No se permite respaldar el reporte propio ni repetir el respaldo.
2. Ocultar contenido, rechazar una solicitud y fusionar un duplicado son operaciones diferentes.
3. La fusión conserva referencias al reporte principal, evidencias e historial; un ciudadano cuenta una sola vez tras la fusión.
4. Los cambios de estado verifican existencia, estado permitido y responsable; resolver requiere una explicación y evidencia.
5. Un reporte oculto no está disponible para consulta pública por su URL; autor y personal autorizado pueden consultar el contexto pertinente.
6. Se conservan fechas con hora y zona de presentación de Ecuador; los IDs no se reutilizan después de una eliminación.
7. No se incorpora API REST ni base de datos real durante este parcial.

## Registro de implementación

Esta sección se actualiza con la evidencia de cada entrega; una función pendiente no se considera completada por tener solamente un permiso, un botón o un comentario RF en el código.

- Alcance confirmado: cuatro roles con responsabilidades separadas.
- Primera entrega implementada: permisos centralizados para cuatro roles; contenedor y cuadrícula compartidos; tarjetas con imagen, título, descripción y dirección; detalle con galería e historial; creación y confirmaciones en modales nativos.
- Correcciones verificadas: conservación del formulario al volver desde similares o cancelar el descarte; publicación única sin similares bajo StrictMode; lectura de fotografías con límites y errores; respaldo único por ciudadano sin autorrespaldo; consulta de respaldos propios; restricción de reportes ocultos por URL; rechazo de estados y categorías inválidos; historial inicial completo; IDs sin reutilización y copias independientes de los reportes devueltos.
- Calidad actual: 77 pruebas automatizadas pasan en diez archivos, lint sin errores, compilación de producción y comprobación de rutas de recursos bajo `/mi-sector/`. CI usa Node 22.22.2 y ejecuta lint, pruebas y build.
- Inicio por rol implementado: cuatro tarjetas pequeñas calculadas desde los datos simulados para cada perfil; seguimiento personal del ciudadano; reportes recibidos del moderador; pendientes priorizados por respaldo para el gestor; resumen global del administrador. Se comprueba mediante pruebas que ningún rol autenticado muestra la portada pública, que los contadores ciudadanos son propios, que los ceros son reales y que los ocultos se excluyen de las colas públicas de atención. El componente de indicador es compartido y la rejilla pasa de cuatro a dos columnas en pantallas estrechas.
- Inspección visual: inicio y distribución de tarjetas revisados en Chrome de escritorio. La inspección del modal nativo quedó pendiente por un aviso del navegador sobre la contraseña de demostración. Las interacciones del modal sí están cubiertas por pruebas con jsdom.
- Las etapas 1 y 2 tienen implementación inicial, pero no se certifican completas hasta verificar los flujos de edición y todos los anchos requeridos.
- Pendiente de etapas posteriores: edición de reportes propios recibidos; contrato asíncrono y servicio de autenticación; mapa, coordenadas y cercanía; criterio mínimo de fotografías; fusión y reclasificación; motivos de moderación; bandeja de atención y resolución con evidencia; administración de usuarios y catálogos; tiempo de resolución; pruebas de 500 incidencias, Lighthouse, compatibilidad y publicación efectiva.
