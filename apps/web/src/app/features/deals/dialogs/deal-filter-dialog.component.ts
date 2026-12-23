import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule, type MatChipSelectionChange } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import type { DealScope, DealSort } from '@hestia/shared';

export interface DealFilterData {
  sort?: DealSort | undefined;
  scope?: DealScope | undefined;
  minPrice?: number | null | undefined;
  maxPrice?: number | null | undefined;
}

export interface DealFilterResult {
  action: 'apply' | 'reset';
  sort: DealSort;
  scope: DealScope;
  minPrice: number | null;
  maxPrice: number | null;
}

@Component({
  selector: 'app-deal-filter-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="filter-dialog-container">
      <div class="filter-dialog-header">
        <h2 class="filter-dialog-title">Filter & Sort Deals</h2>
        <button
          mat-icon-button
          (click)="onDismiss()"
          aria-label="Close deal filter options"
          class="close-button"
        >
          <mat-icon svgIcon="close"></mat-icon>
        </button>
      </div>

      <div class="filter-dialog-content">
        <!-- Sort Order (D-04) -->
        <section class="filter-section">
          <label class="section-label">Sort By</label>
          <mat-chip-listbox class="filter-chip-set" aria-label="Sort deals by">
            <mat-chip-option
              [selected]="selectedSort() === 'relevance'"
              (selectionChange)="onSortChange('relevance', $event)"
            >
              Relevance
            </mat-chip-option>
            <mat-chip-option
              [selected]="selectedSort() === 'price'"
              (selectionChange)="onSortChange('price', $event)"
            >
              Price: Low to High
            </mat-chip-option>
          </mat-chip-listbox>
        </section>

        <!-- Store Scope (D-04, D-14) -->
        <section class="filter-section">
          <label class="section-label">Stores</label>
          <mat-chip-listbox class="filter-chip-set" aria-label="Filter stores by scope">
            <mat-chip-option
              [selected]="selectedScope() === 'favorites'"
              (selectionChange)="onScopeChange('favorites', $event)"
            >
              Favorite Stores
            </mat-chip-option>
            <mat-chip-option
              [selected]="selectedScope() === 'all'"
              (selectionChange)="onScopeChange('all', $event)"
            >
              All Stores
            </mat-chip-option>
          </mat-chip-listbox>
        </section>

        <!-- Price Bounds (D-04) -->
        <section class="filter-section">
          <label class="section-label">Price Range ($)</label>
          <div class="price-inputs-row">
            <mat-form-field appearance="outline" class="price-field">
              <mat-label>Min Price</mat-label>
              <input
                matInput
                type="number"
                min="0"
                step="0.50"
                [value]="minPrice() ?? ''"
                (input)="onMinPriceInput($any($event.target).value)"
                placeholder="0.00"
                aria-label="Minimum price in dollars"
              />
              <span matTextPrefix>$&nbsp;</span>
            </mat-form-field>

            <span class="price-separator">–</span>

            <mat-form-field appearance="outline" class="price-field">
              <mat-label>Max Price</mat-label>
              <input
                matInput
                type="number"
                min="0"
                step="0.50"
                [value]="maxPrice() ?? ''"
                (input)="onMaxPriceInput($any($event.target).value)"
                placeholder="20.00"
                aria-label="Maximum price in dollars"
              />
              <span matTextPrefix>$&nbsp;</span>
            </mat-form-field>
          </div>
          @if (isPriceRangeInvalid()) {
            <p class="price-error-text" role="alert">Lowest price must not exceed highest price.</p>
          }
        </section>
      </div>

      <div class="filter-dialog-actions">
        <button
          mat-button
          (click)="onReset()"
          class="reset-btn"
          aria-label="Reset all deal filters"
        >
          Reset Filters
        </button>
        <button
          mat-flat-button
          color="primary"
          [disabled]="isPriceRangeInvalid()"
          (click)="onApply()"
          class="apply-btn"
          aria-label="Apply deal filters"
        >
          Apply Filters
        </button>
      </div>
    </div>
  `,
  styles: `
    .filter-dialog-container {
      display: flex;
      flex-direction: column;
      padding: 24px;
      box-sizing: border-box;
      background-color: var(--mat-sys-surface, #fff8f6);
      color: var(--mat-sys-on-surface, #231a17);
      border-radius: 16px;
      max-width: 560px;
    }

    .filter-dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .filter-dialog-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .close-button {
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .filter-dialog-content {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .filter-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .section-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .filter-chip-set {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .price-inputs-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .price-field {
      flex: 1;
    }

    .price-separator {
      font-size: 18px;
      font-weight: 500;
      color: var(--mat-sys-outline, #85736e);
      margin-bottom: 16px;
    }

    .price-error-text {
      margin: -8px 0 0;
      font-size: 12px;
      color: var(--mat-sys-error, #ba1a1a);
      font-weight: 500;
    }

    .filter-dialog-actions {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 12px;
      margin-top: 24px;
    }

    .reset-btn {
      color: var(--mat-sys-primary, #9c4123);
    }

    .apply-btn {
      min-width: 120px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealFilterDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<DealFilterDialogComponent>, {
    optional: true,
  });
  private readonly bottomSheetRef = inject(MatBottomSheetRef<DealFilterDialogComponent>, {
    optional: true,
  });
  private readonly dialogData = inject<DealFilterData>(MAT_DIALOG_DATA, { optional: true });
  private readonly sheetData = inject<DealFilterData>(MAT_BOTTOM_SHEET_DATA, { optional: true });

  readonly initialData = this.dialogData ?? this.sheetData;

  readonly selectedSort = signal<DealSort>(this.initialData?.sort ?? 'relevance');
  readonly selectedScope = signal<DealScope>(this.initialData?.scope ?? 'favorites');
  readonly minPrice = signal<number | null>(this.initialData?.minPrice ?? null);
  readonly maxPrice = signal<number | null>(this.initialData?.maxPrice ?? null);

  readonly isPriceRangeInvalid = computed(() => {
    const min = this.minPrice();
    const max = this.maxPrice();
    if (min !== null && max !== null && min > max) {
      return true;
    }
    return false;
  });

  onSortChange(sort: DealSort, event: MatChipSelectionChange): void {
    if (event.isUserInput && event.selected) {
      this.selectedSort.set(sort);
    }
  }

  onScopeChange(scope: DealScope, event: MatChipSelectionChange): void {
    if (event.isUserInput && event.selected) {
      this.selectedScope.set(scope);
    }
  }

  onMinPriceInput(val: string): void {
    const parsed = parseFloat(val);
    this.minPrice.set(isNaN(parsed) || val.trim() === '' ? null : parsed);
  }

  onMaxPriceInput(val: string): void {
    const parsed = parseFloat(val);
    this.maxPrice.set(isNaN(parsed) || val.trim() === '' ? null : parsed);
  }

  onReset(): void {
    const result: DealFilterResult = {
      action: 'reset',
      sort: 'relevance',
      scope: 'favorites',
      minPrice: null,
      maxPrice: null,
    };
    this.close(result);
  }

  onApply(): void {
    if (this.isPriceRangeInvalid()) return;
    const result: DealFilterResult = {
      action: 'apply',
      sort: this.selectedSort(),
      scope: this.selectedScope(),
      minPrice: this.minPrice(),
      maxPrice: this.maxPrice(),
    };
    this.close(result);
  }

  onDismiss(): void {
    this.close();
  }

  private close(result?: DealFilterResult): void {
    if (this.dialogRef) {
      this.dialogRef.close(result);
    } else if (this.bottomSheetRef) {
      this.bottomSheetRef.dismiss(result);
    }
  }
}
