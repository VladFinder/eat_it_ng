import { Capacitor } from '@capacitor/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { demoMode } from './app/core/demo-mode';
import { installMetrika } from './app/core/metrika';

const publicPage = /^\/(info|recipes)\/?$/.test(location.pathname) && !Capacitor.isNativePlatform();

async function start() {
  if (publicPage) {
    const { PublicPages, publicRoutes } = await import('./app/info/public-pages');
    return bootstrapApplication(PublicPages, {
      providers: [
        provideRouter(publicRoutes),
        ...(document.querySelector('[ngh]') ? [provideClientHydration()] : []),
      ],
    });
  }
  const [{ App }, { appConfig }] = await Promise.all([
    import('./app/app'),
    import('./app/app.config'),
  ]);
  return bootstrapApplication(App, await appConfig());
}

start().catch((err) => console.error(err));

// Analytics must not block bootstrap, even if a browser extension rejects the tag.
try {
  installMetrika(window, Capacitor.isNativePlatform());
} catch {
  // The application works without analytics.
}

if (!publicPage && !demoMode && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Service worker registration failed', error);
    });
  });
}
