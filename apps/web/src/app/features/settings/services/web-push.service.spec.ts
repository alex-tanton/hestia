import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { signal } from '@angular/core';
import { WebPushService } from './web-push.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { queryKeys } from '../../../../lib/api/keys';
import {
  installNotificationMocks,
  type NotificationMockHandle,
} from '../../../testing/browser-apis.mock';

describe('WebPushService', () => {
  let service: WebPushService;
  let queryClient: QueryClient;
  let invalidateSpy: ReturnType<typeof vi.spyOn>;
  let notifMocks: NotificationMockHandle;
  const activeHouseholdIdSignal = signal<string | null>('11111111-1111-4111-8111-111111111111');
  let mockApiClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    request: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    notifMocks = installNotificationMocks({ permission: 'granted', supported: true });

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
    notifMocks.restore();
    vi.restoreAllMocks();
  });

  it('detects granted push permission when browser supports PushManager', () => {
    expect(service.isPushSupported()).toBe(true);
    expect(service.pushPermissionStatus()).toBe('granted');
  });

  it('detects unsupported status when PushManager is unavailable', () => {
    notifMocks.restore();
    notifMocks = installNotificationMocks({ supported: false });
    expect(service.isPushSupported()).toBe(false);
    expect(service.refreshPermissionStatus()).toBe('unsupported');
  });

  it('subscribes to push via serviceWorker.ready and posts validated subscription', async () => {
    const sub = await service.subscribeToPush('VAPID-PUBLIC-KEY');
    expect(sub).toBeTruthy();
    expect(notifMocks.subscribeMock).toHaveBeenCalledTimes(1);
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

  it('fetches notification preferences query and handles denied/unsupported push & missing household', async () => {
    mockApiClient.get.mockResolvedValueOnce({ preferences: [] });
    const q = service.getNotificationPreferencesQuery();
    await q.refetch();
    expect(mockApiClient.get).toHaveBeenCalledWith(
      '/api/users/me/notification-preferences',
      expect.anything(),
      expect.anything(),
    );

    activeHouseholdIdSignal.set(null);
    await expect(service.updateNotificationPreference('weekly_meal_nudge', true)).rejects.toThrow(
      'An active household is required for weekly meal nudge preferences.',
    );

    expect(service.refreshPermissionStatus()).toBeDefined();
    Object.defineProperty(Notification, 'permission', { value: 'denied', configurable: true });
    expect(await service.subscribeToPush('vapid')).toBeNull();
    expect(service.pushPermissionStatus()).toBe('denied');
  });
});
