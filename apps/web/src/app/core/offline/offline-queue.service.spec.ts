import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { OfflineQueueService } from './offline-queue.service';

interface MockMutation {
  state: {
    status: 'idle' | 'pending' | 'success' | 'error';
    isPaused?: boolean;
  };
}

describe('OfflineQueueService', () => {
  let service: OfflineQueueService;
  let mockMutations: MockMutation[];
  let mutationListeners: (() => void)[];
  let mockQueryClient: {
    resumePausedMutations: ReturnType<typeof vi.fn>;
    getMutationCache: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    mockMutations = [];
    mutationListeners = [];

    mockQueryClient = {
      resumePausedMutations: vi.fn(() => Promise.resolve()),
      getMutationCache: vi.fn(() => ({
        getAll: () => mockMutations,
        subscribe: (cb: () => void) => {
          mutationListeners.push(cb);
          return () => {
            const idx = mutationListeners.indexOf(cb);
            if (idx !== -1) {
              mutationListeners.splice(idx, 1);
            }
          };
        },
      })),
    };

    TestBed.configureTestingModule({
      providers: [OfflineQueueService, { provide: QueryClient, useValue: mockQueryClient }],
    });

    service = TestBed.inject(OfflineQueueService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('initializes with online status and zero pending mutations', () => {
    expect(service.isOnline()).toBe(true);
    expect(service.isOffline()).toBe(false);
    expect(service.syncStatus()).toBe('idle');
    expect(service.pendingCount()).toBe(0);
    expect(service.pendingMutationCount()).toBe(0);
  });

  it('updates status to offline upon network disconnection', () => {
    service.handleNetworkChange(false);

    expect(service.isOnline()).toBe(false);
    expect(service.isOffline()).toBe(true);
    expect(service.syncStatus()).toBe('offline');
  });

  it('transitions through syncing -> synced (3000ms hold) -> idle upon reconnection (D-15, NAV-04)', async () => {
    service.handleNetworkChange(false);
    expect(service.syncStatus()).toBe('offline');

    const syncPromise = service.triggerSync();
    expect(service.syncStatus()).toBe('syncing');

    await syncPromise;
    expect(service.syncStatus()).toBe('synced');
    expect(mockQueryClient.resumePausedMutations).toHaveBeenCalledTimes(1);

    // Fast-forward 2999ms: status is still 'synced'
    vi.advanceTimersByTime(2999);
    expect(service.syncStatus()).toBe('synced');

    // Fast-forward 1ms (total 3000ms): transitions to 'idle'
    vi.advanceTimersByTime(1);
    expect(service.syncStatus()).toBe('idle');
  });

  it('tracks pending and paused mutations via MutationCache listener', () => {
    expect(service.pendingCount()).toBe(0);

    mockMutations = [
      { state: { status: 'pending' } },
      { state: { status: 'idle', isPaused: true } },
      { state: { status: 'success' } },
    ];

    // Notify listeners
    for (const listener of mutationListeners) {
      listener();
    }

    expect(service.pendingCount()).toBe(2);
    expect(service.pendingMutationCount()).toBe(2);
  });

  it('responds to browser window online and offline events', async () => {
    window.dispatchEvent(new Event('offline'));
    expect(service.isOnline()).toBe(false);
    expect(service.syncStatus()).toBe('offline');

    window.dispatchEvent(new Event('online'));
    expect(service.isOnline()).toBe(true);
    expect(service.syncStatus()).toBe('syncing');

    // Complete the triggered async sync
    await Promise.resolve();
    await Promise.resolve();
    expect(service.syncStatus()).toBe('synced');

    vi.advanceTimersByTime(3000);
    expect(service.syncStatus()).toBe('idle');
  });

  it('handles errors during resumePausedMutations gracefully', async () => {
    mockQueryClient.resumePausedMutations.mockRejectedValueOnce(new Error('Sync failed'));

    await service.triggerSync();

    // Reverts to idle (when online) or offline
    expect(service.syncStatus()).toBe('idle');
  });
});
