import { Injectable, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { COMPACT_BREAKPOINT } from '../../../shell/shell.component';
import {
  DealFilterDialogComponent,
  type DealFilterData,
  type DealFilterResult,
} from '../dialogs/deal-filter-dialog.component';
import {
  DealDetailModalComponent,
  type DealDetailData,
  type DealDetailResult,
} from '../dialogs/deal-detail-modal.component';

export interface SubscribableResult<T> {
  subscribe(observer: (value: T) => void): { unsubscribe(): void };
}

@Injectable({ providedIn: 'root' })
export class DealModalService {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly dialog = inject(MatDialog);

  openFilterDialog(data: DealFilterData): SubscribableResult<DealFilterResult | undefined> {
    const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    if (isMobile) {
      const sheetRef = this.bottomSheet.open(DealFilterDialogComponent, {
        data,
        panelClass: 'deal-filter-bottom-sheet',
      });
      return sheetRef.afterDismissed();
    } else {
      const dialogRef = this.dialog.open(DealFilterDialogComponent, {
        data,
        width: '560px',
        maxWidth: '90vw',
        panelClass: 'deal-filter-dialog',
      });
      return dialogRef.afterClosed();
    }
  }

  openDealDetails(data: DealDetailData): SubscribableResult<DealDetailResult | undefined> {
    const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    if (isMobile) {
      const sheetRef = this.bottomSheet.open(DealDetailModalComponent, {
        data,
        panelClass: 'deal-detail-bottom-sheet',
      });
      return sheetRef.afterDismissed();
    } else {
      const dialogRef = this.dialog.open(DealDetailModalComponent, {
        data,
        width: '560px',
        maxWidth: '90vw',
        panelClass: 'deal-detail-dialog',
      });
      return dialogRef.afterClosed();
    }
  }
}
