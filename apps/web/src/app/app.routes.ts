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

@Component({
  standalone: true,
  template: '<p>Auth View</p>',
})
export class AuthPlaceholderComponent {
  readonly title = 'Auth';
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
    component: AuthPlaceholderComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
