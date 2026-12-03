import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { ShellComponent } from './shell/shell.component';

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
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        data: { title: 'Dashboard' },
      },
      {
        path: 'lists',
        loadComponent: () =>
          import('./features/lists/lists.component').then((m) => m.ListsComponent),
        data: { title: 'Shopping Lists' },
      },
      {
        path: 'lists/:id',
        loadComponent: () =>
          import('./features/lists/lists.component').then((m) => m.ListsComponent),
        data: { title: 'Shopping Lists' },
      },
      {
        path: 'deals',
        loadComponent: () =>
          import('./features/deals/deals.component').then((m) => m.DealsComponent),
        data: { title: 'Grocery Deals & Flyers' },
      },
      {
        path: 'deals/flyers/:id',
        loadComponent: () =>
          import('./features/deals/flyer-detail/flyer-detail.component').then(
            (m) => m.FlyerDetailComponent,
          ),
        data: { title: 'Store Flyer Deals' },
      },
      {
        path: 'meals',
        loadComponent: () =>
          import('./features/meals/meals.component').then((m) => m.MealsComponent),
        data: { title: 'Meal Planner' },
      },
      {
        path: 'bills',
        loadComponent: () =>
          import('./features/bills/bills.component').then((m) => m.BillsComponent),
        data: { title: 'Bills & Subscriptions' },
      },
      {
        path: 'bills/:id',
        loadComponent: () =>
          import('./features/bills/bill-detail/bill-detail.component').then(
            (m) => m.BillDetailComponent,
          ),
        data: { title: 'Bill Details' },
      },
      {
        path: 'chores',
        loadComponent: () =>
          import('./features/chores/chores.component').then((m) => m.ChoresComponent),
        data: { title: 'Household Chores' },
      },
      {
        path: 'hub',
        loadComponent: () => import('./features/hub/hub.component').then((m) => m.HubComponent),
        data: { title: 'Household Hub' },
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
        data: { title: 'Household Settings' },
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
