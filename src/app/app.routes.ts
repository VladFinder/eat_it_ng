import { Routes } from '@angular/router';

export const routes: Routes = [
  // The root component renders the shared UI. Its API is selected before bootstrap.
  { path: 'demo', children: [] },
];
