import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface DangerZoneDialogData {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  isDestructive?: boolean;
}

@Component({
  selector: 'app-danger-zone-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title class="dialog-title">{{ data.title }}</h2>
    <mat-dialog-content class="dialog-content">
      <p class="dialog-message">{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="dialog-actions">
      <button mat-button type="button" (click)="dialogRef?.close(false)">
        {{ data.cancelLabel }}
      </button>
      <button
        mat-flat-button
        type="button"
        [color]="data.isDestructive ? 'warn' : 'primary'"
        (click)="dialogRef?.close(true)"
      >
        {{ data.confirmLabel }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .dialog-title {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
      margin: 0 0 16px;
    }

    .dialog-content {
      padding: 0;
      margin-bottom: 24px;
    }

    .dialog-message {
      font-size: 16px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface-variant, #53433e);
      margin: 0;
    }

    .dialog-actions {
      display: flex;
      gap: 8px;
      padding: 0;
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DangerZoneDialogComponent {
  readonly data: DangerZoneDialogData = inject<DangerZoneDialogData>(MAT_DIALOG_DATA, {
    optional: true,
  }) ?? {
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    isDestructive: true,
  };
  readonly dialogRef = inject(MatDialogRef<DangerZoneDialogComponent>, { optional: true });
}
