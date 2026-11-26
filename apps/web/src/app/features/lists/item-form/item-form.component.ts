import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import type { ListItem } from '@hestia/shared';

export interface ItemFormData {
  listId: string;
  initialStoreId?: string | null | undefined;
  preselectedStoreId?: string | null | undefined;
  item?: ListItem | null | undefined;
  itemId?: string | undefined;
  initialName?: string | undefined;
  initialQuantityNote?: string | undefined;
  initialPriceCents?: number | null | undefined;
  initialNotes?: string | undefined;
}

@Component({
  selector: 'app-item-form',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemFormComponent {
  private readonly dialogRef = inject(MatDialogRef<ItemFormComponent>, { optional: true });
  private readonly bottomSheetRef = inject(MatBottomSheetRef<ItemFormComponent>, {
    optional: true,
  });
  private readonly dialogData = inject<ItemFormData>(MAT_DIALOG_DATA, { optional: true });
  private readonly sheetData = inject<ItemFormData>(MAT_BOTTOM_SHEET_DATA, { optional: true });

  readonly data = this.dialogData ?? this.sheetData;

  dismiss(result?: unknown): void {
    if (this.dialogRef) this.dialogRef.close(result);
    if (this.bottomSheetRef) this.bottomSheetRef.dismiss(result);
  }
}
