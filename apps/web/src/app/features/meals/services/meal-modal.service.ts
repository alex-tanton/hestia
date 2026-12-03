import { Injectable, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { COMPACT_BREAKPOINT } from '../../../shell/shell.component';
import {
  MealPlacementDialogComponent,
  type MealPlacementData,
  type MealPlacementResult,
} from '../components/meal-placement-dialog.component';
import {
  ListPickerDialogComponent,
  type ListPickerData,
} from '../components/list-picker-dialog.component';

export interface SubscribableResult<T> {
  subscribe(observer: (value: T) => void): { unsubscribe(): void };
}

@Injectable({ providedIn: 'root' })
export class MealModalService {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly dialog = inject(MatDialog);

  openMealPlacement(data: MealPlacementData): SubscribableResult<MealPlacementResult | undefined> {
    const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    if (isMobile) {
      const sheetRef = this.bottomSheet.open(MealPlacementDialogComponent, {
        data,
        panelClass: 'meal-placement-bottom-sheet',
      });
      return sheetRef.afterDismissed();
    }

    const dialogRef = this.dialog.open(MealPlacementDialogComponent, {
      data,
      width: '560px',
      maxWidth: '90vw',
      panelClass: 'meal-placement-dialog',
    });
    return dialogRef.afterClosed();
  }

  openListPicker(data: ListPickerData): SubscribableResult<string | undefined> {
    const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    if (isMobile) {
      const sheetRef = this.bottomSheet.open(ListPickerDialogComponent, {
        data,
        panelClass: 'list-picker-bottom-sheet',
      });
      return sheetRef.afterDismissed();
    }

    const dialogRef = this.dialog.open(ListPickerDialogComponent, {
      data,
      width: '480px',
      maxWidth: '90vw',
      panelClass: 'list-picker-dialog',
    });
    return dialogRef.afterClosed();
  }
}
