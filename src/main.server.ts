import {
  BootstrapContext,
  bootstrapApplication,
  provideClientHydration,
} from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideServerRendering, RenderMode, withRoutes } from '@angular/ssr';
import { PublicPages, publicRoutes } from './app/info/public-pages';

// Only static public pages run at build time. Never bootstrap the session or native plugins here.
export default (context: BootstrapContext) =>
  bootstrapApplication(
    PublicPages,
    {
      providers: [
        provideRouter(publicRoutes),
        provideClientHydration(),
        provideServerRendering(
          withRoutes([
            { path: 'info', renderMode: RenderMode.Prerender },
            { path: 'recipes', renderMode: RenderMode.Prerender },
            { path: '**', renderMode: RenderMode.Client },
          ]),
        ),
      ],
    },
    context,
  );
