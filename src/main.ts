import { demoMode } from './app/core/demo-mode';
import { Capacitor } from '@capacitor/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

appConfig()
  .then((config) => bootstrapApplication(App, config))
  .catch((err) => console.error(err));

if (!demoMode && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Service worker registration failed', error);
    });
  });
}
