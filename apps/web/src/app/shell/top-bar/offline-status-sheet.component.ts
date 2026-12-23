import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { OfflineQueueService } from '../../core/offline/offline-queue.service';

@Component({
  selector: 'app-offline-status-sheet',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="sheet-container">
      <div class="sheet-header">
        <h2 class="mat-title-medium sheet-title">Sync Status & Queue</h2>
        <div class="connection-status" [class.is-offline]="offlineQueue.isOffline()">
          <mat-icon
            [svgIcon]="offlineQueue.isOffline() ? 'cloud_off' : 'check_circle'"
            class="status-icon"
          ></mat-icon>
          <span class="status-label">
            {{ offlineQueue.isOffline() ? 'Offline Mode' : 'Connected to Server' }}
          </span>
        </div>
      </div>

      <div class="queue-status">
        @if (offlineQueue.pendingCount() === 0) {
          <div class="empty-queue">
            <mat-icon svgIcon="check" class="empty-icon"></mat-icon>
            <p class="mat-body-medium empty-text">All changes synchronized with server</p>
          </div>
        } @else {
          <div class="pending-queue">
            <p class="mat-body-medium pending-count">
              Pending mutations queued: <strong>{{ offlineQueue.pendingCount() }}</strong>
            </p>
          </div>
        }
      </div>

      <div class="sheet-actions">
        <button
          mat-flat-button
          color="primary"
          class="sync-btn"
          [disabled]="offlineQueue.syncStatus() === 'syncing' || offlineQueue.isOffline()"
          (click)="triggerSync()"
        >
          @if (offlineQueue.syncStatus() === 'syncing') {
            <mat-progress-spinner
              mode="indeterminate"
              diameter="18"
              class="btn-spinner"
            ></mat-progress-spinner>
          } @else {
            <mat-icon svgIcon="sync" class="btn-icon"></mat-icon>
          }
          <span>{{
            offlineQueue.syncStatus() === 'syncing' ? 'Syncing...' : 'Sync Queued Changes'
          }}</span>
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .sheet-container {
        padding: 16px 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .sheet-header {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .sheet-title {
        margin: 0;
        color: var(--mat-sys-on-surface);
      }
      .connection-status {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--mat-sys-primary);

        &.is-offline {
          color: var(--mat-sys-error, #ba1a1a);
        }
      }
      .status-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
      .status-label {
        font-size: 0.9rem;
        font-weight: 500;
      }
      .queue-status {
        padding: 12px 16px;
        border-radius: 8px;
        background-color: var(--mat-sys-surface-container);
      }
      .empty-queue {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--mat-sys-on-surface-variant);
      }
      .empty-icon {
        color: var(--mat-sys-primary);
      }
      .empty-text {
        margin: 0;
      }
      .pending-queue {
        margin: 0;
      }
      .pending-count {
        margin: 0;
        color: var(--mat-sys-on-surface);
      }
      .sheet-actions {
        display: flex;
        justify-content: flex-end;
      }
      .sync-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .btn-spinner {
        margin-right: 8px;
      }
      .btn-icon {
        margin-right: 8px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfflineStatusSheetComponent {
  readonly offlineQueue = inject(OfflineQueueService);
  private readonly bottomSheetRef = inject(MatBottomSheetRef<OfflineStatusSheetComponent>);

  async triggerSync(): Promise<void> {
    await this.offlineQueue.triggerSync();
    if (this.offlineQueue.pendingCount() === 0) {
      this.bottomSheetRef.dismiss();
    }
  }
}
