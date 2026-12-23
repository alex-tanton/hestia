import { Injectable, InjectionToken, Injector, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query';
import { del } from 'idb-keyval';
import { config } from '../config/config';
import { PERSIST_KEY } from '../offline/query-persister';
import { SnackbarService } from '../feedback/snackbar.service';
import {
  ACTIVE_HOUSEHOLD_STORAGE_KEY,
  ActiveHouseholdService,
} from '../household/active-household.service';
import {
  loadSupabaseClient,
  createAuthClient,
  type AuthClient,
  type AuthState,
} from '../../../lib/auth/auth-client';
import type { SignupRequest } from '@hestia/shared';

export const AUTH_CLIENT = new InjectionToken<AuthClient>('AUTH_CLIENT');
export { ACTIVE_HOUSEHOLD_STORAGE_KEY };
export const DEV_AUTH_STORAGE_KEY = 'hestia-dev-auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly queryClient = inject(QueryClient);
  private readonly snackbar = inject(SnackbarService);
  private readonly injector = inject(Injector);
  private readonly injectedClient = inject(AUTH_CLIENT, { optional: true });

  private readonly _state = signal<AuthState>({ status: 'loading', userId: null });
  readonly state = this._state.asReadonly();
  readonly status = computed(() => this._state().status);
  readonly userId = computed(() => this._state().userId);
  readonly isAuthenticated = computed(() => this.status() === 'signed-in');
  readonly isInitialized = computed(() => this.status() !== 'loading');

  private client: AuthClient | null = null;
  private readonly initWaiters: (() => void)[] = [];

  constructor() {
    this.init();
  }

  waitUntilInitialized(): Promise<void> {
    if (this.isInitialized()) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      this.initWaiters.push(resolve);
    });
  }

  private resolveInitWaiters(): void {
    while (this.initWaiters.length > 0) {
      this.initWaiters.shift()?.();
    }
  }

  private init(): void {
    if (this.injectedClient) {
      this.client = this.injectedClient;
    } else {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const supabasePromise = loadSupabaseClient(origin, config.supabaseAnonKey);
      this.client = createAuthClient(supabasePromise);
    }

    this.client.subscribe((next) => {
      this._state.set(next);
      if (next.status !== 'loading') {
        this.resolveInitWaiters();
      }
    });

    // D-23: Instant offline session check from local storage without network stall
    const clientState = this.client.getState();
    if (clientState.status === 'signed-in') {
      this._state.set(clientState);
    } else {
      try {
        if (typeof localStorage !== 'undefined') {
          const devRaw = localStorage.getItem(DEV_AUTH_STORAGE_KEY);
          if (devRaw) {
            const parsed = JSON.parse(devRaw) as { userId?: unknown };
            if (typeof parsed.userId === 'string') {
              this._state.set({ status: 'signed-in', userId: parsed.userId });
              return;
            }
          }
        }
      } catch {
        // Safe fallback
      }
      this._state.set(clientState);
    }
  }

  setDevSession(userId = 'dev-preview-user'): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(DEV_AUTH_STORAGE_KEY, JSON.stringify({ userId }));
      }
    } catch {
      // Safe fallback
    }
    this._state.set({ status: 'signed-in', userId });
    void this.router.navigate(['/dashboard']);
  }

  async signInWithPassword(email: string, password: string): Promise<void> {
    await this.client?.signIn(email, password);
  }

  async signUp(input: SignupRequest): Promise<void> {
    await this.client?.signUp(input);
  }

  async signInWithOtp(email: string): Promise<void> {
    await this.client?.sendSignInLink(email);
  }

  async verifyOtp(email: string, token: string): Promise<void> {
    await this.client?.verifySignInCode(email, token);
  }

  async getAccessToken(): Promise<string | null> {
    return (await this.client?.getAccessToken()) ?? null;
  }

  async refreshAccessToken(): Promise<string | null> {
    return (await this.client?.refreshAccessToken()) ?? null;
  }

  async onUnauthorized(): Promise<void> {
    await this.client?.onUnauthorized();
  }

  async purgeAndSignOut(): Promise<void> {
    // D-24: Deep cache purge, household signal reset & redirect
    const activeHousehold = this.injector.get(ActiveHouseholdService, null, { optional: true });
    activeHousehold?.clearHousehold();
    this.queryClient.clear();
    await del(PERSIST_KEY);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(ACTIVE_HOUSEHOLD_STORAGE_KEY);
        localStorage.removeItem(DEV_AUTH_STORAGE_KEY);
      }
    } catch {
      // Safe fallback for restricted storage environments
    }
    await this.client?.signOut({ scope: 'local' });
    this._state.set({ status: 'signed-out', userId: null });
    this.snackbar.show('Signed out successfully.');
    await this.router.navigate(['/auth']);
  }
}
