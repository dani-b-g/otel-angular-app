import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

// Si estás en producción, habilita el modo producción para Angular.
if (environment.production) {
  enableProdMode();
}

// Inicializa la instrumentación de OpenTelemetry antes de arrancar la app Angular.
import('./otel').then(() => {
  platformBrowserDynamic()
    .bootstrapModule(AppModule)
    .catch((err) => console.error(err));
});