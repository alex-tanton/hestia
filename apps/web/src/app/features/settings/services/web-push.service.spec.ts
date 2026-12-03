import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { signal } from '@angular/core';
import { WebPushService } from './web-push.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { queryKeys } from '../../../../lib/api/keys';

describe('WebPushService', () => {
  let service: WebPushService;
  let queryClient: QueryClient;
  let invalidateSpy: ReturnType<typeof vi.spyOn>;
  const activeHouseholdIdSignal = signal<string | null>('11111111-1111-4111-8111-111111111111');
  let mockApiClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    request: ReturnType<typeof vi.fn>;
  };

  const originalNotification = globalThis.Notification;
  const originalPushManager = (globalThis as { PushManager?: unknown }).PushManager;
  const originalServiceWorker = navigator.serviceWorker;

  beforeEach(() => {
    mockApiClient = {
      get: vi.fn(),
      post: vi.fn().mockResolvedValue(undefined),
      request: vi.fn().mockResolvedValue({
        type: 'bill_due',
        householdId: null,
        enabled: true,
      }),
    };

    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue(undefined);

    Object.defineProperty(globalThis, 'Notification', {
      value: {
        permission: 'granted',
        requestPermission: vi.fn().mockResolvedValue('granted'),
      },
      configurable: true,
      writable: true,
    });

    Object.defineProperty(globalThis, 'PushManager', {
      value: () => undefined,
      configurable: true,
      writable: true,
    });

    Object.defineProperty(navigator, 'serviceWorker', {
      value: {
        ready: Promise.resolve({
          pushManager: {
            subscribe: vi.fn().mockResolvedValue({
              toJSON: () => ({
                endpoint: 'https://push.example.com/sub/123',
                keys: {
                  p256dh:
                    'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8',
                  auth: 'tBHItJI5svbpez7KI4CCXg',
                },
              }),
            }),
          },
        }),
      },
      configurable: true,
      writable: true,
    });

    TestBed.configureTestingModule({
      providers: [
        WebPushService,
        { provide: ApiClientService, useValue: mockApiClient },
        {
          provide: ActiveHouseholdService,
          useValue: {
            activeHouseholdId: activeHouseholdIdSignal.asReadonly(),
          },
        },
        { provide: QueryClient, useValue: queryClient },
      ],
    });

    service = TestBed.inject(WebPushService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(globalThis, 'Notification', {
      value: originalNotification,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'PushManager', {
      value: originalPushManager,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(navigator, 'serviceWorker', {
      value: originalServiceWorker,
      configurable: true,
      writable: true,
    });
  });

  it('detects granted push permission when browser supports PushManager', () => {
    expect(service.isPushSupported()).toBe(true);
    expect(service.pushPermissionStatus()).toBe('granted');
  });

  it('detects unsupported status when PushManager is unavailable', () => {
    // Remove PushManager from window
    Reflect.deleteProperty(globalThis, 'PushManager');
    expect(service.isPushSupported()).toBe(false);
    expect(service.refreshPermissionStatus()).toBe('unsupported');
  });

  it('subscribes to push via serviceWorker.ready and posts validated subscription', async () => {
    const sub = await service.subscribeToPush('VAPID-PUBLIC-KEY');
    expect(sub).toBeTruthy();
    expect(mockApiClient.post).toHaveBeenCalledWith('/api/users/me/push-subscriptions', {
      endpoint: 'https://push.example.com/sub/123',
      keys: {
        p256dh:
          'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8',
        auth: 'tBHItJI5svbpez7KI4CCXg',
      },
    });
  });

  it('dispatches test notification to /api/users/me/push-test', async () => {
    await service.sendTestNotification();
    expect(mockApiClient.post).toHaveBeenCalledWith('/api/users/me/push-test', {});
  });

  it('includes householdId strictly for weekly_meal_nudge and invalidates cache', async () => {
    const hhId = '11111111-1111-4111-8111-111111111111';
    activeHouseholdIdSignal.set(hhId);

    await service.updateNotificationPreference('weekly_meal_nudge', false);

    expect(mockApiClient.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'PATCH',
        path: '/api/users/me/notification-preferences',
        body: {
          type: 'weekly_meal_nudge',
          enabled: false,
          householdId: hhId,
        },
      }),
    );
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.notificationPreferences,
    });
  });

  it('omits householdId for global notification preference types (Pitfall 2)', async () => {
    await service.updateNotificationPreference('bill_due', true);

    const callArg = mockApiClient.request.mock.calls[0]?.[0] as { body: Record<string, unknown> };
    expect(callArg.body).toEqual({
      type: 'bill_due',
      enabled: true,
    });
    expect('householdId' in callArg.body && callArg.body['householdId'] !== undefined).toBe(false);
  });
});
