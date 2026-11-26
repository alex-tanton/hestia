import { inject, provideAppInitializer, signal } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { DomSanitizer } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query';
import { render, screen } from '@testing-library/angular';
import { describe, expect, it, vi } from 'vitest';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { registerMaterialSymbols } from './core/icons/icon-registry';
import { AuthService } from './core/auth/auth.service';

describe('AppComponent', () => {
  it('displays splash screen when auth is not initialized', async () => {
    const mockAuth = {
      isInitialized: signal(false),
      isAuthenticated: signal(false),
    };
    await render(AppComponent, {
      providers: [
        { provide: AuthService, useValue: mockAuth },
        provideAppInitializer(() => {
          const registry = inject(MatIconRegistry);
          const sanitizer = inject(DomSanitizer);
          registerMaterialSymbols(registry, sanitizer);
        }),
      ],
    });
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders router-outlet and routes through authGuard to shell when authenticated', async () => {
    const mockAuth = {
      isInitialized: signal(true),
      isAuthenticated: signal(true),
    };
    const { container } = await render(AppComponent, {
      providers: [
        { provide: AuthService, useValue: mockAuth },
        { provide: QueryClient, useValue: new QueryClient() },
        { provide: MatBottomSheet, useValue: { open: vi.fn() } },
        provideRouter(routes),
        provideAppInitializer(() => {
          const registry = inject(MatIconRegistry);
          const sanitizer = inject(DomSanitizer);
          registerMaterialSymbols(registry, sanitizer);
        }),
      ],
    });
    expect(container).toBeDefined();
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument();
  });

  it('redirects unauthenticated users away from protected shell to /auth', async () => {
    const mockAuth = {
      isInitialized: signal(true),
      isAuthenticated: signal(false),
    };
    await render(AppComponent, {
      providers: [
        { provide: AuthService, useValue: mockAuth },
        { provide: QueryClient, useValue: new QueryClient() },
        provideRouter(routes),
        provideAppInitializer(() => {
          const registry = inject(MatIconRegistry);
          const sanitizer = inject(DomSanitizer);
          registerMaterialSymbols(registry, sanitizer);
        }),
      ],
    });
    expect(await screen.findByText('Sign in to Hestia')).toBeInTheDocument();
  });
});
