import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query';
import * as idb from 'idb-keyval';
import {
  AuthService,
  AUTH_CLIENT,
  ACTIVE_HOUSEHOLD_STORAGE_KEY,
  DEV_AUTH_STORAGE_KEY,
} from './auth.service';
import { ActiveHouseholdService } from '../household/active-household.service';
import { SnackbarService } from '../feedback/snackbar.service';
import type { AuthClient, AuthState } from '../../../lib/auth/auth-client';
import { PERSIST_KEY } from '../offline/query-persister';

vi.mock('idb-keyval', () => ({
  del: vi.fn(() => Promise.resolve()),
  get: vi.fn(),
  set: vi.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockQueryClient: { clear: ReturnType<typeof vi.fn> };
  let mockSnackbar: { show: ReturnType<typeof vi.fn> };
  let mockAuthClient: AuthClient;
  let subscriberCallback: ((state: AuthState) => void) | null = null;

  beforeEach(() => {
    subscriberCallback = null;
    mockRouter = { navigate: vi.fn(() => Promise.resolve(true)) };
    mockQueryClient = { clear: vi.fn() };
    mockSnackbar = { show: vi.fn() };

    mockAuthClient = {
      getState: vi.fn((): AuthState => ({ status: 'loading', userId: null })),
      subscribe: vi.fn((listener: (state: AuthState) => void) => {
        subscriberCallback = listener;
        return () => {
          subscriberCallback = null;
        };
      }),
      signIn: vi.fn(() => Promise.resolve()),
      signUp: vi.fn(() => Promise.resolve()),
      signOut: vi.fn(() => Promise.resolve()),
      sendSignInLink: vi.fn(() => Promise.resolve()),
      verifySignInCode: vi.fn(() => Promise.resolve()),
      getAccessToken: vi.fn(() => Promise.resolve('mock-access-token')),
      refreshAccessToken: vi.fn(() => Promise.resolve('mock-refreshed-token')),
      onUnauthorized: vi.fn(() => Promise.resolve()),
    };

    localStorage.clear();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('hydrates initial signal state from client.getState() immediately (D-23 offline session trust)', () => {
    // Simulate cached offline session in client
    vi.mocked(mockAuthClient.getState).mockReturnValue({
      status: 'signed-in',
      userId: 'user-cached-123',
    });

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AUTH_CLIENT, useValue: mockAuthClient },
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    service = TestBed.inject(AuthService);

    expect(service.status()).toBe('signed-in');
    expect(service.userId()).toBe('user-cached-123');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isInitialized()).toBe(true);
    expect(mockAuthClient.getState).toHaveBeenCalled();
  });

  it('updates signals reactively when auth state changes via client subscription', async () => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AUTH_CLIENT, useValue: mockAuthClient },
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    service = TestBed.inject(AuthService);

    expect(service.isInitialized()).toBe(false);
    expect(service.isAuthenticated()).toBe(false);

    const waitPromise = service.waitUntilInitialized();

    // Simulate session resolution
    expect(subscriberCallback).not.toBeNull();
    subscriberCallback!({ status: 'signed-in', userId: 'user-789' });

    await expect(waitPromise).resolves.toBeUndefined();
    await expect(service.waitUntilInitialized()).resolves.toBeUndefined();

    expect(service.status()).toBe('signed-in');
    expect(service.userId()).toBe('user-789');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isInitialized()).toBe(true);

    // Simulate sign out via subscription
    subscriberCallback!({ status: 'signed-out', userId: null });
    expect(service.status()).toBe('signed-out');
    expect(service.userId()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isInitialized()).toBe(true);
  });

  it('delegates sign-in and token operations to AuthClient', async () => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AUTH_CLIENT, useValue: mockAuthClient },
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    service = TestBed.inject(AuthService);

    await service.signInWithPassword('test@example.com', 'password123');
    expect(mockAuthClient.signIn).toHaveBeenCalledWith('test@example.com', 'password123');

    await service.signUp({ email: 'new@example.com', password: 'Password123!' });
    expect(mockAuthClient.signUp).toHaveBeenCalledWith({
      email: 'new@example.com',
      password: 'Password123!',
    });

    await service.signInWithOtp('test@example.com');
    expect(mockAuthClient.sendSignInLink).toHaveBeenCalledWith('test@example.com');

    await service.verifyOtp('test@example.com', '123456');
    expect(mockAuthClient.verifySignInCode).toHaveBeenCalledWith('test@example.com', '123456');

    const token = await service.getAccessToken();
    expect(token).toBe('mock-access-token');

    const refreshed = await service.refreshAccessToken();
    expect(refreshed).toBe('mock-refreshed-token');

    await service.onUnauthorized();
    expect(mockAuthClient.onUnauthorized).toHaveBeenCalled();
  });

  it('executes complete deep cache purge, household clear, sign-out, and redirect (D-24)', async () => {
    const clearHouseholdSpy = vi.fn();
    vi.mocked(mockAuthClient.getState).mockReturnValue({
      status: 'signed-in',
      userId: 'user-active-456',
    });
    localStorage.setItem(ACTIVE_HOUSEHOLD_STORAGE_KEY, JSON.stringify({ id: 'h-1', name: 'Home' }));

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AUTH_CLIENT, useValue: mockAuthClient },
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
        {
          provide: ActiveHouseholdService,
          useValue: { clearHousehold: clearHouseholdSpy },
        },
      ],
    });

    service = TestBed.inject(AuthService);
    expect(service.isAuthenticated()).toBe(true);

    await service.purgeAndSignOut();

    // 0. Resets in-memory ActiveHouseholdService signals
    expect(clearHouseholdSpy).toHaveBeenCalledTimes(1);

    // 1. Clears in-memory query cache
    expect(mockQueryClient.clear).toHaveBeenCalledTimes(1);

    // 2. Deletes persistent IndexedDB query cache
    expect(idb.del).toHaveBeenCalledWith(PERSIST_KEY);

    // 3. Clears active household from localStorage
    expect(localStorage.getItem(ACTIVE_HOUSEHOLD_STORAGE_KEY)).toBeNull();

    // 4. Revokes GoTrue session tokens with local scope
    expect(mockAuthClient.signOut).toHaveBeenCalledWith({ scope: 'local' });

    // 5. Resets auth signals
    expect(service.status()).toBe('signed-out');
    expect(service.userId()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);

    // 6. Confirms via snackbar toast
    expect(mockSnackbar.show).toHaveBeenCalledWith('Signed out successfully.');

    // 7. Navigates cleanly to /auth
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/auth']);
  });

  it('persists and restores dev preview session from localStorage', async () => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AUTH_CLIENT, useValue: mockAuthClient },
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    service = TestBed.inject(AuthService);
    service.setDevSession('custom-dev-user');

    expect(service.status()).toBe('signed-in');
    expect(service.userId()).toBe('custom-dev-user');
    expect(service.isAuthenticated()).toBe(true);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/dashboard']);
    expect(localStorage.getItem(DEV_AUTH_STORAGE_KEY)).toContain('custom-dev-user');

    // Restores dev session from localStorage on fresh init
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AUTH_CLIENT, useValue: mockAuthClient },
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });
    const restored = TestBed.inject(AuthService);
    expect(restored.userId()).toBe('custom-dev-user');

    // Invalid JSON in localStorage falls back cleanly
    localStorage.setItem(DEV_AUTH_STORAGE_KEY, '{bad-json');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AUTH_CLIENT, useValue: mockAuthClient },
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });
    const fallback = TestBed.inject(AuthService);
    expect(fallback.status()).toBe('loading');

    // Non-string userId in localStorage, default setDevSession, null tokens
    localStorage.setItem(DEV_AUTH_STORAGE_KEY, JSON.stringify({ userId: 123 }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AUTH_CLIENT, useValue: mockAuthClient },
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });
    const nonStringSvc = TestBed.inject(AuthService);
    expect(nonStringSvc.status()).toBe('loading');
    nonStringSvc.setDevSession();
    expect(nonStringSvc.userId()).toBe('dev-preview-user');

    vi.mocked(mockAuthClient.getAccessToken).mockResolvedValueOnce(null);
    vi.mocked(mockAuthClient.refreshAccessToken).mockResolvedValueOnce(null);
    expect(await nonStringSvc.getAccessToken()).toBeNull();
    expect(await nonStringSvc.refreshAccessToken()).toBeNull();
  });
});
