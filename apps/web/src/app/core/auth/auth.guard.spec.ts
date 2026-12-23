import { describe, expect, it, vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  type ActivatedRouteSnapshot,
  Router,
  type RouterStateSnapshot,
  type UrlTree,
} from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  it('returns true when user is authenticated (D-22)', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { isAuthenticated: () => true, isInitialized: () => true },
        },
        {
          provide: Router,
          useValue: { createUrlTree: vi.fn() },
        },
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result).toBe(true);
  });

  it('redirects to /auth with clean URL when user is unauthenticated (D-22)', () => {
    const fakeUrlTree = { toString: () => '/auth' } as unknown as UrlTree;
    const createUrlTreeSpy = vi.fn(() => fakeUrlTree);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { isAuthenticated: () => false, isInitialized: () => true },
        },
        {
          provide: Router,
          useValue: { createUrlTree: createUrlTreeSpy },
        },
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(createUrlTreeSpy).toHaveBeenCalledWith(['/auth']);
    expect(result).toBe(fakeUrlTree);
  });

  it('activates dev session and returns true when dev=true query parameter is present', () => {
    const setDevSessionSpy = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: () => false,
            isInitialized: () => true,
            setDevSession: setDevSessionSpy,
          },
        },
        {
          provide: Router,
          useValue: { createUrlTree: vi.fn() },
        },
      ],
    });

    window.history.replaceState({}, '', '/?dev=true');

    try {
      const result = TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
      );
      expect(setDevSessionSpy).toHaveBeenCalled();
      expect(result).toBe(true);
    } finally {
      window.history.replaceState({}, '', '/');
    }
  });

  it('waits for isInitialized before resolving when auth state is loading', async () => {
    const isInitialized = signal(false);
    const isAuthenticated = signal(false);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            isInitialized,
            isAuthenticated,
            waitUntilInitialized: () => {
              isAuthenticated.set(true);
              isInitialized.set(true);
              return Promise.resolve();
            },
          },
        },
        {
          provide: Router,
          useValue: { createUrlTree: vi.fn() },
        },
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    await expect(Promise.resolve(result)).resolves.toBe(true);
  });
});
