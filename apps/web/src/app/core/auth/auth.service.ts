import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query';
import { del } from 'idb-keyval';
import { config } from '../config/config';
import { PERSIST_KEY } from '../offline/query-persister';
import {
  loadSupabaseClient,
  createAuthClient,
  type AuthClient,
  type AuthState,
} from '../../../lib/auth/auth-client';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly queryClient = inject(QueryClient);

  private readonly _state = signal<AuthState>({ status: 'loading', userId: null });
  readonly state = this._state.asReadonly();
  readonly status = computed(() => this._state().status);
  readonly userId = computed(() => this._state().userId);
  readonly isAuthenticated = computed(() => this.status() === 'signed-in');
  readonly isInitialized = computed(() => this.status() !== 'loading');

  private client: AuthClient | null = null;

  constructor() {
    this.init();
  }

  private init(): void {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const supabasePromise = loadSupabaseClient(origin, config.supabaseAnonKey);
    this.client = createAuthClient(supabasePromise);

    this.client.subscribe((next) => {
      this._state.set(next);
    });

    // D-23: Instant offline session check from local storage without network stall
    this._state.set(this.client.getState());
  }

  async getAccessToken(): Promise<string | null> {
    return this.client?.getAccessToken() ?? null;
  }

  async refreshAccessToken(): Promise<string | null> {
    return this.client?.refreshAccessToken() ?? null;
  }

  async purgeAndSignOut(): Promise<void> {
    // D-24: Deep cache purge & redirect
    this.queryClient.clear();
    await del(PERSIST_KEY);
    await this.client?.signOut();
    this._state.set({ status: 'signed-out', userId: null });
    await this.router.navigate(['/auth']);
  }
}
