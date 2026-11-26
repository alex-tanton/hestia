import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { ShellComponent } from './shell/shell.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { HubComponent } from './features/hub/hub.component';

export const routes: Routes = [
  {
    path: 'onboarding',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/onboarding/onboarding.component').then((m) => m.OnboardingComponent),
    data: { title: 'Welcome to Hestia' },
  },
  {
    path: '',
    canActivate: [authGuard],
    component: ShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
        data: { title: 'Dashboard' },
      },
      {
        path: 'lists',
        component: DashboardComponent,
        data: { title: 'Shopping Lists' },
      },
      {
        path: 'deals',
        component: DashboardComponent,
        data: { title: 'Grocery Deals' },
      },
      {
        path: 'meals',
        component: DashboardComponent,
        data: { title: 'Meal Planner' },
      },
      {
        path: 'hub',
        component: HubComponent,
        data: { title: 'Hub' },
      },
      {
        path: 'settings',
        component: HubComponent,
        data: { title: 'Settings' },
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
