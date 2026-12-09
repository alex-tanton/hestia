import { inject, provideAppInitializer } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { MatIconHarness } from '@angular/material/icon/testing';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { QueryClient } from '@tanstack/angular-query';
import { expect, vi } from 'vitest';
import { OfflineQueueService } from './offline-queue.service';
import { OfflineStatusSheetComponent } from '../../shell/top-bar/offline-status-sheet.component';
import { registerMaterialSymbols } from '../icons/icon-registry';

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
      imports: [OfflineStatusSheetComponent],
      providers: [
        provideNoopAnimations(),
        OfflineQueueService,
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: MatBottomSheetRef, useValue: { dismiss: vi.fn() } },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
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

    vi.advanceTimersByTime(2999);
    expect(service.syncStatus()).toBe('synced');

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

    await vi.advanceTimersByTimeAsync(0);
    expect(service.syncStatus()).toBe('synced');

    vi.advanceTimersByTime(3000);
    expect(service.syncStatus()).toBe('idle');
  });

  it('handles errors during resumePausedMutations gracefully', async () => {
    mockQueryClient.resumePausedMutations.mockRejectedValueOnce(new Error('Sync failed'));

    await service.triggerSync();

    expect(service.syncStatus()).toBe('idle');
  });

  it('renders OfflineStatusSheetComponent state transitions via Material harnesses', async () => {
    vi.useRealTimers();
    const fixture = TestBed.createComponent(OfflineStatusSheetComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    service.handleNetworkChange(false);
    fixture.detectChanges();

    const syncBtn = await loader.getHarness(MatButtonHarness);
    expect(await syncBtn.isDisabled()).toBe(true);
    const offlineIcons = await loader.getAllHarnesses(MatIconHarness);
    expect(await offlineIcons[0]!.getName()).toBe('cloud_off');

    service.isOnline.set(true);
    service.syncStatus.set('syncing');
    fixture.detectChanges();

    const spinner = await loader.getHarness(MatProgressSpinnerHarness);
    expect(await spinner.getMode()).toBe('indeterminate');
    expect(await syncBtn.isDisabled()).toBe(true);

    service.syncStatus.set('idle');
    fixture.detectChanges();
    expect(await syncBtn.isDisabled()).toBe(false);
    await syncBtn.click();
    expect(mockQueryClient.resumePausedMutations).toHaveBeenCalled();

    // Window online/offline events, active timer cancellation, and offline error fallback
    vi.useFakeTimers();
    await service.triggerSync();
    await service.triggerSync();
    window.dispatchEvent(new Event('offline'));
    expect(service.isOnline()).toBe(false);
    mockQueryClient.resumePausedMutations.mockRejectedValueOnce(new Error('offline fail'));
    await service.triggerSync();
    expect(service.syncStatus()).toBe('offline');
    window.dispatchEvent(new Event('online'));
    await Promise.resolve();
    TestBed.resetTestingModule();
  });
});
