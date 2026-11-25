import { Injectable, signal, computed, inject, DestroyRef, type Signal } from '@angular/core';
import { QueryClient } from '@tanstack/angular-query';

export type SyncStatus = 'idle' | 'offline' | 'syncing' | 'synced';

/**
 * Singleton service monitoring browser network connectivity and orchestrating
 * offline mutation queue synchronization with TanStack Query.
 *
 * Implements NAV-04, D-13, D-14, D-15, and STRIDE mitigation T-23-01.
 */
@Injectable({ providedIn: 'root' })
export class OfflineQueueService {
  private readonly queryClient = inject(QueryClient);
  private readonly destroyRef = inject(DestroyRef, { optional: true });

  readonly isOnline = signal<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  readonly syncStatus = signal<SyncStatus>(this.isOnline() ? 'idle' : 'offline');
  readonly pendingCount = signal<number>(0);
  readonly isOffline: Signal<boolean> = computed(() => !this.isOnline());
  // Alias for backwards/patterns compatibility
  readonly pendingMutationCount: Signal<number> = computed(() => this.pendingCount());

  private syncTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly onOnline = () => {
    this.handleNetworkChange(true);
  };
  private readonly onOffline = () => {
    this.handleNetworkChange(false);
  };

  constructor() {
    this.updatePendingCount();

    const mutationCache = this.queryClient.getMutationCache();
    const unsubscribe = mutationCache.subscribe(() => {
      this.updatePendingCount();
    });

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('online', this.onOnline);
      window.addEventListener('offline', this.onOffline);
    }

    if (this.destroyRef) {
      this.destroyRef.onDestroy(() => {
        unsubscribe();
        if (this.syncTimer) {
          clearTimeout(this.syncTimer);
        }
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          window.removeEventListener('online', this.onOnline);
          window.removeEventListener('offline', this.onOffline);
        }
      });
    }
  }

  /**
   * Responds to network connectivity transitions.
   * Offline sets status to 'offline'; online triggers automatic queue synchronization.
   */
  handleNetworkChange(online: boolean): void {
    this.isOnline.set(online);
    if (!online) {
      if (this.syncTimer) {
        clearTimeout(this.syncTimer);
        this.syncTimer = null;
      }
      this.syncStatus.set('offline');
    } else {
      void this.triggerSync();
    }
  }

  /**
   * Triggers synchronization of paused mutations (D-14, D-15).
   * Transitions state: syncing -> synced (held for 3000ms) -> idle.
   */
  async triggerSync(): Promise<void> {
    if (this.syncTimer) {
      clearTimeout(this.syncTimer);
      this.syncTimer = null;
    }

    this.syncStatus.set('syncing');

    try {
      // T-23-01: TanStack Query automatically resumes paused mutations safely
      await this.queryClient.resumePausedMutations();
      this.updatePendingCount();

      // D-15: Gentle 3s transition to check_circle / 'synced' upon reconnect
      this.syncStatus.set('synced');
      this.syncTimer = setTimeout(() => {
        if (this.syncStatus() === 'synced') {
          this.syncStatus.set('idle');
        }
        this.syncTimer = null;
      }, 3000);
    } catch {
      this.updatePendingCount();
      this.syncStatus.set(this.isOnline() ? 'idle' : 'offline');
    }
  }

  /**
   * Updates the pending mutation count from the TanStack Query mutation cache.
   */
  private updatePendingCount(): void {
    try {
      const cache = this.queryClient.getMutationCache();
      const all = cache.getAll();
      const count = all.filter(
        (m: { state: { status: string; isPaused?: boolean } }) =>
          m.state.status === 'pending' || Boolean(m.state.isPaused),
      ).length;
      this.pendingCount.set(count);
    } catch {
      // If mutation cache is uninitialized or mocked simply
    }
  }
}
