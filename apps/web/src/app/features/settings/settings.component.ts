import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import type { Merchant } from '@hestia/shared';
import { COMPACT_BREAKPOINT } from '../../shell/shell.component';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { ThemeService, type ThemePreference } from '../../core/theme/theme.service';
import { SettingsService } from './services/settings.service';
import { PushPreferencesComponent } from './components/push-preferences.component';
import { MemberRosterComponent } from './components/member-roster.component';
import { MemberInviteDialogComponent } from './components/member-invite-dialog.component';
import {
  DangerZoneDialogComponent,
  type DangerZoneDialogData,
} from './components/danger-zone-dialog.component';

const DEFAULT_TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Vancouver',
  'Europe/London',
  'UTC',
];

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    PushPreferencesComponent,
    MemberRosterComponent,
  ],
  template: `
    <div class="settings-view">
      <div class="settings-canvas">
        <header class="settings-header">
          <h2 class="settings-title">Household Settings</h2>
        </header>

        <div class="settings-cards">
          <!-- Card 1: Household Profile -->
          <mat-card class="surface-card" appearance="outlined" data-testid="card-household-profile">
            <mat-card-header>
              <mat-card-title class="card-title">Household Profile</mat-card-title>
              <mat-card-subtitle>
                Manage your household name, postal code for local flyers, and time zone.
              </mat-card-subtitle>
            </mat-card-header>
            <mat-card-content class="card-body">
              <div class="profile-form-grid">
                <mat-form-field appearance="outline">
                  <mat-label>Household Name</mat-label>
                  <input
                    matInput
                    [value]="householdName()"
                    (input)="onNameInput($event)"
                    placeholder="e.g., Maple House"
                  />
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Postal Code</mat-label>
                  <input
                    matInput
                    [value]="postalCode()"
                    (input)="onPostalCodeInput($event)"
                    placeholder="e.g., 10001"
                    maxlength="5"
                  />
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Timezone</mat-label>
                  <mat-select
                    [value]="timezone()"
                    (selectionChange)="onTimezoneChange($event.value)"
                  >
                    @for (tz of timezoneOptions(); track tz) {
                      <mat-option [value]="tz">{{ tz }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>
            </mat-card-content>
            <mat-card-actions class="card-actions">
              <button
                mat-flat-button
                color="primary"
                type="button"
                [disabled]="savingProfile()"
                (click)="onSaveProfile()"
              >
                @if (savingProfile()) {
                  <mat-spinner diameter="18"></mat-spinner>
                } @else {
                  Save Household Settings
                }
              </button>
            </mat-card-actions>
          </mat-card>

          <!-- Card 2: Appearance -->
          <mat-card class="surface-card" appearance="outlined" data-testid="card-appearance">
            <mat-card-header>
              <mat-card-title class="card-title">Appearance</mat-card-title>
              <mat-card-subtitle>
                Choose whether Hestia matches your device or always uses light or dark mode.
              </mat-card-subtitle>
            </mat-card-header>
            <mat-card-content class="card-body">
              <mat-button-toggle-group
                class="appearance-toggle-group"
                aria-label="Appearance theme"
                [value]="themeService.preference()"
                (change)="onThemePreferenceChange($event.value)"
                data-testid="appearance-toggle-group"
              >
                <mat-button-toggle value="auto">System</mat-button-toggle>
                <mat-button-toggle value="light">Light</mat-button-toggle>
                <mat-button-toggle value="dark">Dark</mat-button-toggle>
              </mat-button-toggle-group>
            </mat-card-content>
          </mat-card>

          <!-- Card 3: Favorite Stores -->
          <mat-card class="surface-card" appearance="outlined" data-testid="card-favorite-stores">
            <mat-card-header>
              <mat-card-title class="card-title">Favorite Stores</mat-card-title>
              <mat-card-subtitle>
                Prioritize weekly grocery flyers and deals from your preferred stores.
              </mat-card-subtitle>
            </mat-card-header>
            <mat-card-content class="card-body">
              @if (favoriteStores().length > 0) {
                <mat-chip-set aria-label="Favorite stores" class="stores-chip-set">
                  @for (store of favoriteStores(); track store.merchantId) {
                    <mat-chip (removed)="onRemoveStore(store.merchantId)">
                      {{ store.merchantName }}
                      <button
                        matChipRemove
                        type="button"
                        [attr.aria-label]="'Remove ' + store.merchantName + ' from favorite stores'"
                      >
                        <mat-icon svgIcon="close"></mat-icon>
                      </button>
                    </mat-chip>
                  }
                </mat-chip-set>
              } @else {
                <p class="empty-stores-copy">
                  No favorite stores selected yet. Add a nearby store to filter weekly flyers.
                </p>
              }

              <div class="add-store-row">
                <button mat-stroked-button type="button" [matMenuTriggerFor]="addStoreMenu">
                  <mat-icon svgIcon="add"></mat-icon>
                  + Add Store
                </button>
                <mat-menu #addStoreMenu="matMenu">
                  @if (availableMerchants().length > 0) {
                    @for (merchant of availableMerchants(); track merchant.merchantId) {
                      <button mat-menu-item type="button" (click)="onAddStore(merchant)">
                        {{ merchant.name }}
                      </button>
                    }
                  } @else {
                    <button mat-menu-item type="button" disabled>
                      No additional stores available
                    </button>
                  }
                </mat-menu>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Card 3: Push Notifications (D-14) -->
          <mat-card
            class="surface-card"
            appearance="outlined"
            data-testid="card-push-notifications"
          >
            <mat-card-header>
              <mat-card-title class="card-title">Push Notifications</mat-card-title>
              <mat-card-subtitle>
                Manage device Web Push registration and per-category household alerts.
              </mat-card-subtitle>
            </mat-card-header>
            <mat-card-content class="card-body">
              <app-push-preferences />
            </mat-card-content>
          </mat-card>

          <!-- Card 4: Members & Invites (D-15) -->
          <mat-card class="surface-card" appearance="outlined" data-testid="card-members-invites">
            <mat-card-header>
              <mat-card-title class="card-title">Members &amp; Invites</mat-card-title>
              <mat-card-subtitle>
                View active household members and generate invite links or 8-character codes.
              </mat-card-subtitle>
            </mat-card-header>
            <mat-card-content class="card-body">
              <app-member-roster (inviteRequested)="openInviteModal()" />
            </mat-card-content>
          </mat-card>

          <!-- Card 5: Danger Zone (D-16) -->
          <mat-card
            class="surface-card danger-zone-card"
            appearance="outlined"
            data-testid="card-danger-zone"
          >
            <mat-card-header>
              <mat-card-title class="card-title danger-title">Danger Zone</mat-card-title>
              <mat-card-subtitle>
                Irreversible household membership and deletion actions.
              </mat-card-subtitle>
            </mat-card-header>
            <mat-card-content class="card-body">
              <p class="danger-copy">
                Leaving a household removes your access to shared grocery lists, meal plans, bills,
                and chores. Deleting a household permanently erases all household data.
              </p>
              <div class="danger-actions">
                <button
                  mat-stroked-button
                  color="warn"
                  type="button"
                  [disabled]="!profileQuery.data()"
                  (click)="confirmLeaveHousehold()"
                >
                  Leave Household
                </button>
                <button
                  mat-flat-button
                  color="warn"
                  type="button"
                  [disabled]="!profileQuery.data()"
                  (click)="confirmDeleteHousehold()"
                >
                  Delete Household
                </button>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: `
    .settings-view {
      min-height: 100%;
      background-color: var(--mat-sys-surface, #fff8f6);
      padding: 16px;
    }

    @media (min-width: 600px) {
      .settings-view {
        padding: 24px;
      }
    }

    .settings-canvas {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .settings-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .settings-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .settings-cards {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .surface-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border-color: var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 16px;
      padding: 8px;
    }

    .card-title {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .card-body {
      padding-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .card-actions {
      padding: 8px 16px 16px;
      display: flex;
      justify-content: flex-end;
    }

    .profile-form-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
    }

    @media (min-width: 600px) {
      .profile-form-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .stores-chip-set {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .empty-stores-copy {
      margin: 0;
      font-size: 14px;
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .add-store-row {
      display: flex;
      align-items: center;
    }

    .appearance-toggle-group {
      align-self: flex-start;
    }

    .danger-zone-card {
      border-color: var(--mat-sys-error, #ba1a1a);
      background-color: var(--mat-sys-error-container, #ffdad6);
      color: var(--mat-sys-on-error-container, #410002);
    }

    .danger-title {
      font-size: 24px;
      color: var(--mat-sys-on-error-container, #410002);
    }

    .danger-copy {
      margin: 0;
      font-size: 16px;
      line-height: 1.5;
      color: var(--mat-sys-on-error-container, #410002);
    }

    .danger-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  private readonly settingsService = inject(SettingsService);
  readonly themeService = inject(ThemeService);
  private readonly snackbar = inject(SnackbarService);
  private readonly dialog = inject(MatDialog);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);

  readonly profileQuery = this.settingsService.getHouseholdProfileQuery();
  readonly favoriteStoresQuery = this.settingsService.getFavoriteStoresQuery();
  readonly merchantsQuery = this.settingsService.getMerchantsQuery();

  readonly householdName = signal('');
  readonly postalCode = signal('');
  readonly timezone = signal('America/New_York');
  readonly savingProfile = signal(false);
  private formDirty = false;

  readonly timezoneOptions = computed(() => {
    const current = this.timezone();
    return DEFAULT_TIMEZONES.includes(current)
      ? DEFAULT_TIMEZONES
      : [current, ...DEFAULT_TIMEZONES];
  });

  readonly favoriteStores = computed(() => this.favoriteStoresQuery.data() ?? []);
  readonly availableMerchants = computed(() => {
    const favorites = new Set(this.favoriteStores().map((s) => s.merchantId));
    return (this.merchantsQuery.data()?.merchants ?? []).filter(
      (m) => !favorites.has(m.merchantId),
    );
  });

  constructor() {
    effect(() => {
      const profile = this.profileQuery.data();
      if (profile && !this.formDirty) {
        this.householdName.set(profile.name);
        this.postalCode.set(profile.postalCode);
        this.timezone.set(profile.timezone);
      }
    });
  }

  onNameInput(event: Event): void {
    this.formDirty = true;
    this.householdName.set((event.target as HTMLInputElement).value);
  }

  onPostalCodeInput(event: Event): void {
    this.formDirty = true;
    this.postalCode.set((event.target as HTMLInputElement).value);
  }

  onTimezoneChange(value: string): void {
    this.formDirty = true;
    this.timezone.set(value);
  }

  onThemePreferenceChange(preference: ThemePreference): void {
    this.themeService.setPreference(preference);
  }

  async onSaveProfile(): Promise<void> {
    if (this.savingProfile()) return;
    this.savingProfile.set(true);
    try {
      await this.settingsService.updateHouseholdProfile({
        name: this.householdName().trim(),
        postalCode: this.postalCode().trim(),
        timezone: this.timezone(),
      });
      this.formDirty = false;
      this.snackbar.show('Household profile settings updated successfully.');
    } catch {
      this.snackbar.show('Failed to save profile: Could not update household settings.');
    } finally {
      this.savingProfile.set(false);
    }
  }

  async onAddStore(merchant: Merchant): Promise<void> {
    try {
      await this.settingsService.addFavoriteStore({
        merchantId: merchant.merchantId,
        merchantName: merchant.name,
      });
    } catch {
      this.snackbar.show(`Failed to add ${merchant.name} to favorite stores.`);
    }
  }

  async onRemoveStore(merchantId: string): Promise<void> {
    try {
      await this.settingsService.removeFavoriteStore(merchantId);
    } catch {
      this.snackbar.show('Failed to remove store from favorite stores.');
    }
  }

  openInviteModal(): void {
    const isCompact = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    if (isCompact) {
      this.bottomSheet.open(MemberInviteDialogComponent);
    } else {
      this.dialog.open(MemberInviteDialogComponent, {
        width: '560px',
        maxWidth: '95vw',
      });
    }
  }

  confirmLeaveHousehold(): void {
    const profile = this.profileQuery.data();
    const name = profile?.name ?? this.householdName();
    if (!profile || !name) {
      this.snackbar.show('Household profile is still loading. Please try again.');
      return;
    }
    const ref = this.dialog.open<DangerZoneDialogComponent, DangerZoneDialogData, boolean>(
      DangerZoneDialogComponent,
      {
        width: '480px',
        maxWidth: '95vw',
        data: {
          title: 'Leave Household',
          message: `Leave household: Are you sure you want to leave "${name}"? You will lose access to all shared grocery lists, meal plans, bills, and chores. Tap "Leave Household" to confirm.`,
          confirmLabel: 'Leave Household',
          cancelLabel: 'Cancel',
          isDestructive: true,
        },
      },
    );

    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        void this.executeLeaveHousehold();
      }
    });
  }

  confirmDeleteHousehold(): void {
    const profile = this.profileQuery.data();
    const name = profile?.name ?? this.householdName();
    if (!profile || !name) {
      this.snackbar.show('Household profile is still loading. Please try again.');
      return;
    }
    const ref = this.dialog.open<DangerZoneDialogComponent, DangerZoneDialogData, boolean>(
      DangerZoneDialogComponent,
      {
        width: '480px',
        maxWidth: '95vw',
        data: {
          title: 'Delete Household',
          message: `Delete household: Are you sure you want to permanently delete "${name}"? All data across meals, bills, chores, and grocery lists will be irreversibly erased. Tap "Delete Household" to confirm.`,
          confirmLabel: 'Delete Household',
          cancelLabel: 'Cancel',
          isDestructive: true,
        },
      },
    );

    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        void this.executeDeleteHousehold(name);
      }
    });
  }

  private async executeLeaveHousehold(): Promise<void> {
    try {
      await this.settingsService.leaveHousehold();
      void this.router.navigate(['/onboarding']);
    } catch {
      this.snackbar.show('Failed to leave household. Please check your connection.');
    }
  }

  private async executeDeleteHousehold(name: string): Promise<void> {
    try {
      await this.settingsService.deleteHousehold(name);
      void this.router.navigate(['/onboarding']);
    } catch {
      this.snackbar.show('Failed to delete household. Please check your connection.');
    }
  }
}
