import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';

export interface ListPickerOption {
  id: string;
  name: string;
}

export interface ListPickerData {
  lists: ListPickerOption[];
  title?: string;
}

@Component({
  selector: 'app-list-picker-dialog',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatListModule],
  template: `
    <div class="list-picker-container">
      <div class="picker-header">
        <h2 class="picker-title">{{ initialData?.title ?? 'Choose Shopping List' }}</h2>
        <button mat-icon-button type="button" (click)="close()" aria-label="Close list picker">
          <mat-icon svgIcon="close"></mat-icon>
        </button>
      </div>

      <p class="picker-subtitle">Select which shopping list should receive these ingredients.</p>

      <mat-action-list class="picker-list">
        @for (list of initialData?.lists ?? []; track list.id) {
          <button
            mat-list-item
            type="button"
            (click)="selectList(list.id)"
            [attr.aria-label]="'Add ingredients to ' + list.name"
          >
            <mat-icon matListItemIcon svgIcon="shopping_cart"></mat-icon>
            <span matListItemTitle>{{ list.name }}</span>
          </button>
        }
      </mat-action-list>

      <div class="picker-actions">
        <button mat-button type="button" (click)="close()">Cancel</button>
      </div>
    </div>
  `,
  styles: `
    .list-picker-container {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .picker-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .picker-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .picker-subtitle {
      margin: 0;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }

    .picker-list {
      padding: 0;
    }

    .picker-actions {
      display: flex;
      justify-content: flex-end;
      padding-top: 8px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListPickerDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ListPickerDialogComponent>, {
    optional: true,
  });
  private readonly bottomSheetRef = inject(MatBottomSheetRef<ListPickerDialogComponent>, {
    optional: true,
  });
  private readonly dialogData = inject<ListPickerData>(MAT_DIALOG_DATA, { optional: true });
  private readonly sheetData = inject<ListPickerData>(MAT_BOTTOM_SHEET_DATA, { optional: true });

  readonly initialData = this.dialogData ?? this.sheetData;

  selectList(listId: string): void {
    this.close(listId);
  }

  close(result?: string): void {
    if (this.dialogRef) {
      this.dialogRef.close(result);
    } else if (this.bottomSheetRef) {
      this.bottomSheetRef.dismiss(result);
    }
  }
}
