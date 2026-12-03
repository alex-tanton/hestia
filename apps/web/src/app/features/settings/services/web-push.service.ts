import { Injectable, Injector, inject, runInInjectionContext, signal } from '@angular/core';
import { QueryClient, injectQuery, type CreateQueryResult } from '@tanstack/angular-query';
import {
  householdNotificationType,
  notificationPreferenceSchema,
  notificationPreferencesResponseSchema,
  pushSubscriptionRequestSchema,
  updateNotificationPreferenceRequestSchema,
  type NotificationPreference,
  type NotificationType,
} from '@hestia/shared';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { queryKeys } from '../../../../lib/api/keys';

export type PushPermissionStatus = 'default' | 'granted' | 'denied' | 'unsupported';

@Injectable({ providedIn: 'root' })
export class WebPushService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly queryClient = inject(QueryClient);
  private readonly injector = inject(Injector);

  private readonly _pushPermissionStatus = signal<PushPermissionStatus>(
    this.detectPermissionStatus(),
  );
  readonly pushPermissionStatus = this._pushPermissionStatus.asReadonly();

  isPushSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window
    );
  }

  refreshPermissionStatus(): PushPermissionStatus {
    const status = this.detectPermissionStatus();
    this._pushPermissionStatus.set(status);
    return status;
  }

  async subscribeToPush(vapidPublicKey: string): Promise<PushSubscription | null> {
    if (!this.isPushSupported()) {
      this._pushPermissionStatus.set('unsupported');
      return null;
    }

    if (Notification.permission === 'default') {
      const result = await Notification.requestPermission();
      this._pushPermissionStatus.set(result);
      if (result !== 'granted') {
        return null;
      }
    } else if (Notification.permission === 'denied') {
      this._pushPermissionStatus.set('denied');
      return null;
    } else {
      this._pushPermissionStatus.set('granted');
    }

    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: vapidPublicKey,
    });

    const json = sub.toJSON();
    const keys = json.keys;
    if (!json.endpoint || !keys?.['p256dh'] || !keys['auth']) {
      throw new Error('Push subscription missing cryptographic keys');
    }

    const body = pushSubscriptionRequestSchema.parse({
      endpoint: json.endpoint,
      keys: {
        p256dh: keys['p256dh'],
        auth: keys['auth'],
      },
    });

    await this.api.post('/api/users/me/push-subscriptions', body);
    return sub;
  }

  async sendTestNotification(): Promise<void> {
    await this.api.post('/api/users/me/push-test', {});
  }

  getNotificationPreferencesQuery(): CreateQueryResult<NotificationPreference[]> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => ({
        queryKey: queryKeys.notificationPreferences,
        queryFn: async ({ signal }) => {
          const res = await this.api.get(
            '/api/users/me/notification-preferences',
            notificationPreferencesResponseSchema,
            signal,
          );
          return res.preferences;
        },
      })),
    );
  }

  async updateNotificationPreference(
    type: NotificationType,
    enabled: boolean,
  ): Promise<NotificationPreference> {
    const activeHouseholdId = this.household.activeHouseholdId();
    const isScoped = type === householdNotificationType;

    if (isScoped && !activeHouseholdId) {
      throw new Error('An active household is required for weekly meal nudge preferences.');
    }

    const body = updateNotificationPreferenceRequestSchema.parse({
      type,
      enabled,
      householdId: isScoped ? activeHouseholdId : undefined,
    });

    const updated = await this.api.request({
      method: 'PATCH',
      path: '/api/users/me/notification-preferences',
      schema: notificationPreferenceSchema,
      body,
    });

    await this.queryClient.invalidateQueries({ queryKey: queryKeys.notificationPreferences });
    return updated;
  }

  private detectPermissionStatus(): PushPermissionStatus {
    if (!this.isPushSupported()) {
      return 'unsupported';
    }
    return Notification.permission;
  }
}
