# Sistema Escolar — Frontend

Interfaz del Sistema Escolar hecha con **Angular 20**. Proyecto final de Desarrollo de Aplicaciones Web (BUAP, FCC).

Incluye inicio de sesión con rutas protegidas por rol, CRUD de administradores, maestros y alumnos, y una sección de gráficas con ng2-charts.

- **Aplicación en producción:** https://app-escolar-frontend-eta.vercel.app
- **API en producción:** https://sistema-escolar-backend-j7tq.onrender.com
- **Repositorio del backend:** https://github.com/AnnaYCG99/sistema_escolar_backend

> El backend está en el plan gratuito de Render: la primera petición puede tardar alrededor de 1 minuto.

## Credenciales de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin_prueba@buap.mx` | `123456789` |
| Maestro | `maestro_prueba@buap.mx` | `987654321` |
| Alumno | `alumno_prueba@alumno.buap.mx` | `0123456789` |

## Ejecutar en local

Requisitos: Node.js 24 y el backend corriendo en http://127.0.0.1:8000

```powershell
npm install
ng serve
```

Abrir http://localhost:4200

## Despliegue

Publicado en **Vercel**. La configuración está en `vercel.json`, y la URL del backend de producción en `src/environments/environment.prod.ts`.

## Uso de inteligencia artificial

Se utilizó **Claude (Anthropic)** como apoyo para completar la edición y eliminación de alumnos siguiendo el patrón de maestros visto en clase, depurar errores, configurar el despliegue y confirmar resultados esperados. La base del proyecto sigue las guías del curso. Todo el código fue revisado y probado por el equipo.

## Equipo

- Dulce María Hernández Cervantes
- Anna Yuruen Centeno Gámez
- Samuel Naranjo Madrigal
