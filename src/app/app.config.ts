import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './services/auth-service';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
//Dependencia para el HTTP Client, que nos permite hacer peticiones HTTP a un servidor
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
//El interceptor agrega el token de sesión a cada petición
import { authInterceptor } from './interceptors/auth.interceptor';
//Textos del paginador en español
import { MatPaginatorIntl } from '@angular/material/paginator';
import { getSpanishPaginatorIntl } from './shared/spanish-paginator-intl';
//Agregamos el masking para los inputs de los formularios
import { provideNgxMask } from 'ngx-mask';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes), provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    // Se valida el token antes de la primera navegación para que una cookie vieja no abra el home
    provideAppInitializer(() => firstValueFrom(inject(AuthService).verificarSesionInicial())),
    // Esta es la nueva forma de injectar el mask para que no le de errores
    // al momento de crear los formularios
    provideNgxMask(),
    // Registramos globalmente los charts para las gráficas
    provideCharts(withDefaultRegisterables()),
    // Configuración para el paginator en idioma español
    { provide: MatPaginatorIntl, useValue: getSpanishPaginatorIntl() },
  ]
};
