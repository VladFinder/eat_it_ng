import { Component } from '@angular/core';
import { RouterOutlet, Routes } from '@angular/router';

export const publicRoutes: Routes = [
  {
    path: 'recipes',
    loadComponent: () => import('./recipes.component').then((m) => m.RecipesComponent),
  },
  { path: 'info', loadComponent: () => import('./info.component').then((m) => m.InfoComponent) },
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class PublicPages {}
