import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { MatIconHarness } from '@angular/material/icon/testing';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { DomSanitizer } from '@angular/platform-browser';
import { QueryClient } from '@tanstack/angular-query';
import { expect, vi } from 'vitest';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { registerMaterialSymbols } from './core/icons/icon-registry';
import { AuthService } from './core/auth/auth.service';
import { createMockBreakpointObserver } from './testing/breakpoint.mock';

describe('AppComponent', () => {
  it('displays splash screen with MatIcon and indeterminate MatProgressSpinner when auth is not initialized', async () => {
    const mockAuth = {
      isInitialized: signal(false),
      isAuthenticated: signal(false),
    };

    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideNoopAnimations(),
        { provide: AuthService, useValue: mockAuth },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const status = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]');
    expect(status).not.toBeNull();

    const icon = await loader.getHarness(MatIconHarness);
    expect(await icon.getName()).toBe('dashboard');

    const spinner = await loader.getHarness(MatProgressSpinnerHarness);
    expect(await spinner.getMode()).toBe('indeterminate');
  });

  it('renders router-outlet and routes through authGuard to shell when authenticated', async () => {
    const mockAuth = {
      isInitialized: signal(true),
      isAuthenticated: signal(true),
    };

    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideNoopAnimations(),
        { provide: AuthService, useValue: mockAuth },
        { provide: QueryClient, useValue: new QueryClient() },
        { provide: MatBottomSheet, useValue: { open: vi.fn() } },
        { provide: BreakpointObserver, useValue: createMockBreakpointObserver('desktop') },
        provideRouter(routes),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    router.initialNavigation();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const heading = (fixture.nativeElement as HTMLElement).querySelector('h1');
    expect(heading?.textContent).toContain('Dashboard');
  });

  it('redirects unauthenticated users away from protected shell to /auth', async () => {
    const mockAuth = {
      isInitialized: signal(true),
      isAuthenticated: signal(false),
    };

    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideNoopAnimations(),
        { provide: AuthService, useValue: mockAuth },
        { provide: QueryClient, useValue: new QueryClient() },
        { provide: BreakpointObserver, useValue: createMockBreakpointObserver('desktop') },
        provideRouter(routes),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    router.initialNavigation();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Sign in to Hestia');
  });
});
