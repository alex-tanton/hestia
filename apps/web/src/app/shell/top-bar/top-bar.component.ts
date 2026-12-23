import {
  Component,
  ChangeDetectionStrategy,
  inject,
  Input,
  signal,
  computed,
  type Signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { OfflineQueueService } from '../../core/offline/offline-queue.service';
import { HouseholdSwitcherSheetComponent } from './household-switcher-sheet.component';
import { OfflineStatusSheetComponent } from './offline-status-sheet.component';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <mat-toolbar class="top-bar" [class.elevated]="isElevated()">
      <!-- Single-<h1> Title per D-10 and NAV-02 -->
      <h1 class="mat-title-medium top-bar-title">{{ title() }}</h1>

      <span class="spacer"></span>

      <!-- Offline Status Pill (D-13, D-14, D-15) -->
      @if (offlineQueue.syncStatus() !== 'idle') {
        <button
          mat-button
          class="status-pill"
          [class.status-offline]="offlineQueue.isOffline()"
          [class.status-syncing]="offlineQueue.syncStatus() === 'syncing'"
          [class.status-synced]="offlineQueue.syncStatus() === 'synced'"
          (click)="openStatusSheet()"
          aria-label="View offline sync status"
        >
          @if (offlineQueue.syncStatus() === 'syncing') {
            <mat-progress-spinner
              mode="indeterminate"
              diameter="16"
              class="status-spinner"
            ></mat-progress-spinner>
          } @else if (offlineQueue.syncStatus() === 'synced') {
            <mat-icon svgIcon="check_circle" class="status-icon"></mat-icon>
          } @else {
            <mat-icon svgIcon="cloud_off" class="status-icon"></mat-icon>
          }

          @if (offlineQueue.syncStatus() === 'syncing') {
            @if (!isMobile()) {
              <span class="status-text">Syncing</span>
            }
          } @else if (offlineQueue.syncStatus() === 'synced') {
            <span class="status-text">Synced</span>
          } @else {
            @if (!isMobile()) {
              <span class="status-text">Offline</span>
            }
          }
        </button>
      }

      <!-- Household Switcher (D-03) -->
      @if (!isMobile()) {
        <button
          mat-button
          class="household-chip"
          [matMenuTriggerFor]="householdMenu"
          aria-label="Switch active household"
        >
          <mat-icon svgIcon="group" class="household-icon"></mat-icon>
          <span class="household-name">{{ displayHouseholdName() }}</span>
          <mat-icon svgIcon="expand_more" class="expand-icon"></mat-icon>
        </button>
        <mat-menu #householdMenu="matMenu">
          @if (otherHouseholds().length === 0) {
            <button mat-menu-item disabled>
              <span>No other households</span>
            </button>
          } @else {
            @for (hh of otherHouseholds(); track hh.householdId) {
              <button mat-menu-item (click)="switchToHousehold(hh.householdId, hh.name)">
                <mat-icon svgIcon="home"></mat-icon>
                <span>{{ hh.name }}</span>
              </button>
            }
          }
          <a mat-menu-item routerLink="/settings">
            <mat-icon svgIcon="settings"></mat-icon>
            <span>Manage Household Group</span>
          </a>
        </mat-menu>
      } @else {
        <button
          mat-button
          class="household-chip"
          (click)="openHouseholdSwitcher()"
          aria-label="Switch active household"
        >
          <mat-icon svgIcon="group" class="household-icon"></mat-icon>
          <span class="household-name">{{ displayHouseholdName() }}</span>
          <mat-icon svgIcon="expand_more" class="expand-icon"></mat-icon>
        </button>
        <!-- Mobile Settings shortcut icon in TopBar (D-01, D-11) -->
        <a mat-icon-button routerLink="/settings" aria-label="Open settings" class="settings-btn">
          <mat-icon svgIcon="settings"></mat-icon>
        </a>
      }
    </mat-toolbar>
  `,
  styles: [
    `
      .top-bar {
        display: flex;
        align-items: center;
        padding: 0 16px;
        height: 64px;
        background-color: var(--mat-sys-surface, #fff8f6);
        color: var(--mat-sys-on-surface, #231a17);
        transition:
          background-color 200ms ease,
          box-shadow 200ms ease;

        &.elevated {
          background-color: var(--mat-sys-surface-container, #faece7);
          box-shadow:
            0 1px 3px rgba(0, 0, 0, 0.12),
            0 1px 2px rgba(0, 0, 0, 0.24);
        }
      }

      .top-bar-title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        line-height: 1.2;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .spacer {
        flex: 1 1 auto;
        min-width: 8px;
      }

      .status-pill {
        border-radius: 9999px;
        height: 32px;
        padding: 0 12px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-right: 8px;

        &.status-offline {
          background-color: var(--mat-sys-tertiary-container, #ffdcc1);
          color: var(--mat-sys-on-tertiary-container, #2e1505);
        }

        &.status-synced {
          background-color: var(--mat-sys-primary-container, #ffdbcf);
          color: var(--mat-sys-on-primary-container, #3a0b00);
        }

        &.status-syncing {
          background-color: var(--mat-sys-surface-container-high, #f4e6e2);
          color: var(--mat-sys-on-surface, #231a17);
        }
      }

      .status-icon {
        width: 18px;
        height: 18px;
        font-size: 18px;
      }

      .status-spinner {
        margin: 0;
      }

      .status-text {
        font-size: 0.8125rem;
        font-weight: 500;
      }

      .household-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        border-radius: 9999px;
        height: 36px;
        padding: 0 12px;
      }

      .household-icon {
        width: 18px;
        height: 18px;
        font-size: 18px;
      }

      .household-name {
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.875rem;
      }

      .expand-icon {
        width: 18px;
        height: 18px;
        font-size: 18px;
      }

      .settings-btn {
        margin-left: 4px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBarComponent {
  private readonly bottomSheet = inject(MatBottomSheet);
  readonly activeHousehold = inject(ActiveHouseholdService);
  readonly offlineQueue = inject(OfflineQueueService);

  private readonly _title = signal<string>('Dashboard');
  @Input({ required: true })
  set title(val: string | Signal<string>) {
    this._title.set(typeof val === 'function' ? val() : val);
  }
  get title(): Signal<string> {
    return this._title.asReadonly();
  }

  private readonly _isMobile = signal<boolean>(false);
  @Input({ required: true })
  set isMobile(val: boolean | Signal<boolean>) {
    this._isMobile.set(typeof val === 'function' ? val() : val);
  }
  get isMobile(): Signal<boolean> {
    return this._isMobile.asReadonly();
  }

  private readonly _isElevated = signal<boolean>(false);
  @Input()
  set isElevated(val: boolean | Signal<boolean>) {
    this._isElevated.set(typeof val === 'function' ? val() : val);
  }
  get isElevated(): Signal<boolean> {
    return this._isElevated.asReadonly();
  }

  private readonly _householdName = signal<string | undefined>(undefined);
  @Input()
  set householdName(val: string | undefined | Signal<string | undefined>) {
    this._householdName.set(typeof val === 'function' ? val() : val);
  }
  get householdName(): Signal<string | undefined> {
    return this._householdName.asReadonly();
  }

  readonly displayHouseholdName: Signal<string> = computed<string>(() => {
    const custom = this.householdName();
    return custom ?? this.activeHousehold.activeHouseholdName();
  });

  readonly otherHouseholds = computed(() => {
    const currentId = this.activeHousehold.activeHouseholdId();
    const list = this.activeHousehold.memberships();
    return list.filter((m) => m.householdId !== currentId);
  });

  switchToHousehold(id: string, name: string): void {
    void this.activeHousehold.selectHousehold(id, name);
  }

  openHouseholdSwitcher(): void {
    if (this.isMobile()) {
      this.bottomSheet.open(HouseholdSwitcherSheetComponent);
    }
  }

  openStatusSheet(): void {
    this.bottomSheet.open(OfflineStatusSheetComponent);
  }
}
