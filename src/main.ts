import { demoMode } from './app/core/demo-mode';
import { Capacitor } from '@capacitor/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

const infoPage = /^\/info\/?$/.test(location.pathname) && !Capacitor.isNativePlatform();

async function start() {
  if (infoPage) {
    const { InfoComponent } = await import('./app/info/info.component');
    return bootstrapApplication(InfoComponent);
  }
  return bootstrapApplication(App, await appConfig());
}

start().catch((err) => console.error(err));

if (!infoPage && !demoMode && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Service worker registration failed', error);
    });
  });
}
