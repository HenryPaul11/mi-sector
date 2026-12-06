# MiSector

SPA de reportes ciudadanos para el segundo parcial. Utiliza React, Vite y datos simulados en memoria, sin API ni base de datos real. Los cambios se reinician al recargar la página.

## Desarrollo

Usar Node.js 22.22.2 (ver `.node-version`).

```sh
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

## Alcance y ruta

La [ruta de implementación](docs/RUTA_IMPLEMENTACION.md) registra los cuatro roles acordados, los criterios de interfaz, las etapas y sus pendientes.

Las cuentas de demostración usan la contraseña `123456`:

| Cuenta | Responsabilidad |
| --- | --- |
| ciudadano@misector.com | Crear reportes y respaldar incidencias ajenas |
| moderador@misector.com | Calidad del contenido, clasificación y duplicados |
| gestor@misector.com | Atención y seguimiento de incidencias |
| admin@misector.com | Configuración y supervisión |

Las descripciones de responsabilidades expresan el alcance: consultar la ruta para distinguir las funciones terminadas de las pendientes. Los permisos del navegador son una simulación y deberán verificarse en el servidor en el tercer parcial.

## Datos mock e imágenes

`src/data/seed.js` expone `crearDatosMock()`: carga seis reportes con direcciones, imágenes e historial al iniciar la aplicación. Cada llamada devuelve datos independientes; no modifica los reportes ya creados durante la sesión.

Las imágenes son ilustraciones de demostración locales en `public/mock`, una por categoría. Se incluyen en el repositorio y funcionan sin servicios externos, también en despliegues con subdirectorio. Para regenerarlas: `npm run seed`. No representan evidencia de incidentes reales.

El detalle se abre en un modal azul sobre la página de origen; al cerrar desde el listado se conservan sus filtros. La creación y el login usan una distribución compacta en escritorio. En pantallas pequeñas o con zoom se mantiene disponible el desplazamiento cuando es necesario para no recortar campos.

## Despliegue

GitHub Actions ejecuta pruebas, lint y build. La ruta base se obtiene del nombre del repositorio mediante `VITE_BASE_PATH`. En desarrollo y compilaciones locales, la base es `/`.

Se genera `dist/404.html` para que GitHub Pages pueda cargar la SPA desde una ruta interna. GitHub Pages devuelve estado HTTP 404 para esas entradas directas, aunque la aplicación puede resolver la ruta; un hosting con reescritura SPA permite devolver HTTP 200.

Para alojar en otro subdirectorio, establecer `VITE_BASE_PATH` con barras inicial y final al compilar.
