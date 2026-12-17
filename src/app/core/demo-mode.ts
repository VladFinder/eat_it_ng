import { InjectionToken } from '@angular/core';
import { Capacitor } from '@capacitor/core';

// Native WebViews load their bundled index at the root on both platforms.
export const demoUrl = Capacitor.isNativePlatform() ? '/?demo=1' : '/demo';
export const demoMode =
  /^\/demo\/?$/.test(location.pathname) ||
  (location.pathname === '/' && new URLSearchParams(location.search).get('demo') === '1');
export const DEMO_MODE = new InjectionToken<boolean>('Demo mode', {
  providedIn: 'root',
  factory: () => demoMode,
});
