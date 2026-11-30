import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    // Client: la app se dibuja en el navegador, donde están las cookies de sesión.
    // Con Prerender, los guards se ejecutaban al compilar sin cookies y redirigían al login.
    renderMode: RenderMode.Client
  }
];
