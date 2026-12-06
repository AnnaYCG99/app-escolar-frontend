# Sistema Escolar — Frontend (Angular 20)

Proyecto final de **Desarrollo de Aplicaciones Web** (BUAP, FCC — Otoño 2026).
Interfaz del Sistema Escolar: inicio de sesión por roles, gestión de administradores, maestros y alumnos (registro, consulta, edición y eliminación) y una sección de gráficas con estadísticas del sistema.

- **Aplicación en producción:** https://TU-FRONTEND.vercel.app
- **API (backend) en producción:** https://TU-BACKEND.onrender.com
- **Repositorio del backend:** https://github.com/TU-USUARIO/sistema_escolar_backend

> El backend está en el plan gratuito de Render: si estuvo inactivo, la **primera petición puede tardar alrededor de 1 minuto** mientras el servidor "despierta". Después responde normalmente.

## Credenciales de prueba (producción)

Cuentas creadas solo para revisar el proyecto:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin.prueba@sistemaescolar.mx` | `CAMBIA-ESTO` |
| Maestro | `maestro.prueba@sistemaescolar.mx` | `CAMBIA-ESTO` |
| Alumno | `alumno.prueba@sistemaescolar.mx` | `CAMBIA-ESTO` |

## Funcionalidades

- Login con token (Bearer) guardado en cookies, cierre de sesión y redirección al login.
- Guards: `authGuard` (sesión y rol), `publicGuard` (login), guard de registro y `editarUsuarioGuard` para la ruta de edición.
- Interceptor HTTP que agrega `Authorization: Bearer <token>` y cierra la sesión ante un 401.
- Validación de la sesión guardada al iniciar la app (`/verificar-sesion/`).
- Layouts con navbar y sidebar; el menú cambia según el rol.
- CRUD de administradores, maestros y alumnos con validaciones, tablas con búsqueda, orden y paginación, y modal de confirmación para eliminar.
- **Gráficas** (ng2-charts / Chart.js), solo para administrador y maestro: usuarios por rol (pastel), maestros por área (dona), materias más impartidas (barras) y alumnos por rango de edad (histograma).

| Permiso | Administrador | Maestro | Alumno |
|---|:-:|:-:|:-:|
| Registrar usuarios | ✔ | ✔ | — |
| Ver administradores | ✔ | — | — |
| Ver maestros | ✔ | ✔ | — |
| Ver alumnos | ✔ | ✔ | ✔ |
| Ver gráficas | ✔ | ✔ | — |

## Tecnologías

Angular 20.3.14 · Node.js 24.12.0 · Angular Material · Bootstrap 5 · ngx-cookie-service · ngx-mask · Chart.js + ng2-charts + chartjs-plugin-datalabels.

## Ejecutar en local

Requisitos: Node.js 24 y el backend corriendo en `http://127.0.0.1:8000` (ver el README del backend).

```bash
npm install
ng serve
```

Abrir http://localhost:4200

La URL del API está en:
- `src/environments/environment.ts` → desarrollo (`http://127.0.0.1:8000`)
- `src/environments/environment.prod.ts` → producción (URL de Render). `ng build` la usa automáticamente gracias a `fileReplacements` en `angular.json`.

## Compilar para producción

```bash
npm run build
```

La salida queda en `dist/app-escolar-frontend/browser`. Todas las rutas se dibujan en el navegador (`RenderMode.Client`), por eso la página de entrada es `index.csr.html`.

## Despliegue (Vercel)

- Se importa este repositorio en Vercel. `vercel.json` define el comando de compilación, la carpeta de salida y una regla `rewrites` que manda cualquier ruta (`/home`, `/graficas`, …) a `index.csr.html`, para que recargar la página no dé 404.
- Versión de Node: 24.x (campo `engines` de `package.json`).
- El frontend no guarda secretos: la URL del backend es pública porque el navegador la usa en cada petición.

## Estructura principal

```
src/app/
  guards/          authGuard, publicGuard, registrer-users, editar-usuario
  interceptors/    auth.interceptor (token Bearer y manejo de 401)
  layout/          layouts con y sin sidebar
  partials/        navbar, sidebar, page-header, formularios de registro
  screens/         login, home, admin, maestros, alumnos, registro-usuarios, graficas
  services/        auth, administradores, maestros, alumnos, graficas
  modals/          eliminar-usuario-modal
  app.routes.ts    rutas y protección por rol
```

## Declaración de uso de inteligencia artificial

Se utilizó **Claude (Anthropic)** como asistente para: comparar el proyecto con las guías del curso, explicar y depurar errores, implementar la sección de gráficas siguiendo la guía del profesor, preparar la configuración de despliegue y redactar esta documentación. Todo el código fue revisado, ejecutado y probado por el equipo. No se compartieron con la IA claves, contraseñas, cadenas de conexión ni archivos `.env`.

## Equipo

- Dulce María Hernández Cervantes
- Anna Yuruen Centeno Gámez
