import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { ApiService } from './core/api.service';
import { demoMode } from './core/demo-mode';

export async function appConfig(): Promise<ApplicationConfig> {
  // Choose once, before any service can request a session or read a token.
  const api = demoMode
    ? { provide: ApiService, useClass: (await import('./core/demo-api.service')).DemoApiService }
    : provideHttpClient();
  return { providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes), api] };
}
