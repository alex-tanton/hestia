import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSlideToggleModule, type MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { householdNotificationType, type NotificationType } from '@hestia/shared';
import { WebPushService } from '../services/web-push.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';

interface NotificationPreferenceMeta {
  type: NotificationType;
  label: string;
  description: string;
}

interface NotificationPreferenceGroup {
  domain: string;
  items: NotificationPreferenceMeta[];
}

const PREFERENCE_GROUPS: NotificationPreferenceGroup[] = [
  {
    domain: 'Bills',
    items: [
      {
        type: 'bill_due',
        label: 'Bills due alerts',
        description: 'Receive reminders before household bills are due',
      },
    ],
  },
  {
    domain: 'Chores',
    items: [
      {
        type: 'chore_due',
        label: 'Chore due alerts',
        description: 'Get notified when scheduled chores are due',
      },
      {
        type: 'chore_rotation',
        label: 'Chore rotation turn alerts',
        description: 'Notify when a rotating chore advances to your turn',
      },
    ],
  },
  {
    domain: 'Shopping',
    items: [
      {
        type: 'list_activity',
        label: 'Shopping list item updates',
        description: 'Alerts when household members update shared lists',
      },
    ],
  },
  {
    domain: 'Meals',
    items: [
      {
        type: 'meal_reminder',
        label: 'Daily meal reminder',
        description: 'Daily reminder for tonight’s planned meal',
      },
      {
        type: 'weekly_meal_nudge',
        label: 'Weekly meal planning nudge',
        description: 'Weekly prompt for this household to plan upcoming meals',
      },
    ],
  },
  {
    domain: 'Deals',
    items: [
      {
        type: 'flyer_refresh',
        label: 'New grocery circular alerts',
        description: 'Notify when new weekly flyers arrive near your postal code',
      },
    ],
  },
];

@Component({
  selector: 'app-push-preferences',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="push-preferences">
      <!-- Device Status Banner (D-14) -->
      <div
        class="device-status-banner"
        [class.status-active]="isPushActive()"
        [class.status-inactive]="!isPushActive()"
        role="status"
      >
        <div class="status-copy">
          <mat-icon
            [svgIcon]="isPushActive() ? 'check_circle' : 'notification_important'"
            class="status-icon"
          ></mat-icon>
          <div class="status-text">
            <span class="status-title">
              {{
                isPushActive() ? 'Push active on this device' : 'Push disabled in browser settings'
              }}
            </span>
            <span class="status-subtitle">
              {{
                isPushActive()
                  ? 'This browser is authorized to receive household Web Push alerts.'
                  : 'Enable notifications in your browser settings to receive alerts on this device.'
              }}
            </span>
          </div>
        </div>

        <button
          mat-flat-button
          color="primary"
          class="test-push-btn"
          [disabled]="sendingTest()"
          (click)="onSendTestNotification()"
        >
          @if (sendingTest()) {
            <mat-spinner diameter="18" class="btn-spinner"></mat-spinner>
          } @else {
            Send Test Notification
          }
        </button>
      </div>

      <!-- Categorized Notification Preference Toggles (D-14) -->
      <div class="preference-groups">
        @for (group of groups; track group.domain) {
          <div class="preference-group">
            <h3 class="group-heading">{{ group.domain }}</h3>
            <mat-list class="preference-list" role="list">
              @for (item of group.items; track item.type) {
                <div class="preference-row" role="listitem">
                  <div class="preference-info">
                    <span class="preference-label">{{ item.label }}</span>
                    <span class="preference-description">{{ item.description }}</span>
                  </div>
                  <mat-slide-toggle
                    color="primary"
                    [checked]="isEnabled(item.type)"
                    [disabled]="pendingType() === item.type"
                    [aria-label]="'Toggle notifications for ' + item.label"
                    (change)="onTogglePreference(item.type, $event)"
                  ></mat-slide-toggle>
                </div>
              }
            </mat-list>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .push-preferences {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .device-status-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 16px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container, #faece7);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .device-status-banner.status-active {
      background-color: var(--mat-sys-primary-container, #ffdbcf);
      color: var(--mat-sys-on-primary-container, #3a0b00);
    }

    .status-copy {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      flex: 1 1 240px;
    }

    .status-icon {
      flex-shrink: 0;
      margin-top: 2px;
    }

    .status-text {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .status-title {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
    }

    .status-subtitle {
      font-size: 14px;
      line-height: 1.4;
      opacity: 0.85;
    }

    .test-push-btn {
      min-height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .btn-spinner {
      display: inline-block;
    }

    .preference-groups {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .preference-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .group-heading {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .preference-list {
      padding: 0;
    }

    .preference-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 56px;
      padding: 8px 0;
    }

    .preference-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1;
      min-width: 0;
    }

    .preference-label {
      font-size: 16px;
      font-weight: 400;
      line-height: 1.5;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .preference-description {
      font-size: 14px;
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PushPreferencesComponent {
  private readonly webPush = inject(WebPushService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly snackbar = inject(SnackbarService);

  readonly groups = PREFERENCE_GROUPS;
  readonly preferencesQuery = this.webPush.getNotificationPreferencesQuery();
  readonly permissionStatus = this.webPush.pushPermissionStatus;
  readonly isPushActive = computed(() => this.permissionStatus() === 'granted');
  readonly sendingTest = signal(false);
  readonly pendingType = signal<NotificationType | null>(null);

  isEnabled(type: NotificationType): boolean {
    const prefs = this.preferencesQuery.data();
    const activeHouseholdId = this.household.activeHouseholdId();
    const match = prefs?.find(
      (p) =>
        p.type === type &&
        (type !== householdNotificationType || p.householdId === activeHouseholdId),
    );
    return match ? match.enabled : false;
  }

  async onSendTestNotification(): Promise<void> {
    if (this.sendingTest()) return;
    this.sendingTest.set(true);
    try {
      await this.webPush.sendTestNotification();
      this.snackbar.show('Test notification dispatched to your registered devices.');
    } catch {
      this.snackbar.show(
        'Failed to send test notification: Web Push service was unable to deliver test alert.',
      );
    } finally {
      this.sendingTest.set(false);
    }
  }

  async onTogglePreference(type: NotificationType, event: MatSlideToggleChange): Promise<void> {
    this.pendingType.set(type);
    try {
      await this.webPush.updateNotificationPreference(type, event.checked);
    } catch {
      event.source.checked = !event.checked;
      this.snackbar.show(`Failed to update notification: Could not save preference for "${type}".`);
    } finally {
      this.pendingType.set(null);
    }
  }
}
