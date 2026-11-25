import { Routes } from '@angular/router';
import { Component } from '@angular/core';
import { authGuard } from './core/auth/auth.guard';

@Component({
  standalone: true,
  template: '<p>Dashboard View</p>',
})
export class DashboardPlaceholderComponent {
  readonly title = 'Dashboard';
}

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shell/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        component: DashboardPlaceholderComponent,
      },
    ],
  },
  {
    path: 'auth',
    loadComponent: () => import('./features/auth/auth.component').then((m) => m.AuthComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
