import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { formatFlyerDateRange } from '../components/flyer-card.component';
import type { Deal } from '@hestia/shared';

export interface DealDetailData {
  deal: Deal;
  isAdded?: boolean | undefined;
}

export interface DealDetailResult {
  action: 'add' | 'remove' | 'dismiss';
  deal: Deal;
}

@Component({
  selector: 'app-deal-detail-modal',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    @if (deal(); as item) {
      <div class="deal-detail-container">
        <!-- Close Button (D-08) -->
        <button
          mat-icon-button
          (click)="onDismiss()"
          aria-label="Dismiss deal details"
          class="close-button"
        >
          <mat-icon svgIcon="close"></mat-icon>
        </button>

        <!-- Product Image Preview (D-07) -->
        <div class="detail-image-container">
          @if (item.imageUrl && !imageFailed()) {
            <img
              [src]="item.imageUrl"
              [alt]="item.name"
              class="detail-image"
              (error)="imageFailed.set(true)"
            />
          } @else {
            <div class="detail-image-placeholder">
              <mat-icon svgIcon="sell" class="placeholder-icon"></mat-icon>
            </div>
          }
        </div>

        <!-- Merchant Header Row -->
        <div class="merchant-row">
          <div class="merchant-avatar">
            <span class="merchant-initial">{{ merchantInitial() }}</span>
          </div>
          <div class="merchant-info">
            <span class="merchant-name">{{ item.merchantName }}</span>
            <span class="validity-dates">{{ dateRangeText() }}</span>
          </div>
        </div>

        <!-- Product Title -->
        <h2 class="deal-title">{{ item.name }}</h2>

        <!-- Pricing Hierarchy (D-06, UI-SPEC) -->
        <div class="pricing-card">
          <div class="price-main-line">
            <span class="sale-price">{{ salePriceText() }}</span>
            @if (item.originalPrice) {
              <span class="original-price">{{ originalPriceText() }}</span>
            }
            @if (item.discountPercent) {
              <span class="discount-badge">-{{ item.discountPercent }}% OFF</span>
            }
          </div>

          @if (item.displayPrice && item.displayPrice !== salePriceText()) {
            <div class="display-price-note">
              Advertised as: <strong>{{ item.displayPrice }}</strong>
            </div>
          }

          @if (conditionalTerms()) {
            <div class="conditional-terms-pill">
              <mat-icon svgIcon="info" class="terms-icon"></mat-icon>
              <span>{{ conditionalTerms() }}</span>
            </div>
          }
        </div>

        <!-- External Circular Link (A1, T-26-05) -->
        @if (item.sourceUrl) {
          <div class="external-link-section">
            <a
              mat-stroked-button
              [href]="item.sourceUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="flipp-link-btn"
              aria-label="View on Flipp website (opens in new tab)"
            >
              <mat-icon svgIcon="sell"></mat-icon>
              <span>View on Flipp</span>
            </a>
          </div>
        }

        <!-- Actions -->
        <div class="detail-actions">
          <button
            mat-button
            (click)="onDismiss()"
            class="dismiss-btn"
            aria-label="Dismiss deal details"
          >
            Dismiss
          </button>
          <button
            mat-flat-button
            color="primary"
            (click)="onToggleList(item)"
            class="toggle-list-btn"
            [class.is-added]="isAdded()"
            [attr.aria-label]="isAdded() ? 'Remove from shopping list' : 'Add to shopping list'"
          >
            <mat-icon [svgIcon]="isAdded() ? 'check' : 'add'"></mat-icon>
            <span>{{ isAdded() ? 'Remove from List' : 'Add to Shopping List' }}</span>
          </button>
        </div>
      </div>
    }
  `,
  styles: `
    .deal-detail-container {
      position: relative;
      display: flex;
      flex-direction: column;
      padding: 24px;
      box-sizing: border-box;
      background-color: var(--mat-sys-surface, #fff8f6);
      color: var(--mat-sys-on-surface, #231a17);
      border-radius: 16px;
      max-width: 560px;
    }

    .close-button {
      position: absolute;
      top: 16px;
      right: 16px;
      color: var(--mat-sys-on-surface-variant, #53433e);
      z-index: 2;
    }

    .detail-image-container {
      width: 100%;
      height: 200px;
      border-radius: 12px;
      overflow: hidden;
      background-color: var(--mat-sys-surface-container, #faece7);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
    }

    .detail-image {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .detail-image-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    .placeholder-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--mat-sys-outline, #85736e);
    }

    .merchant-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .merchant-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background-color: var(--mat-sys-surface-container-high, #f5e2dc);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      flex-shrink: 0;
    }

    .merchant-initial {
      font-size: 16px;
      font-weight: 700;
      color: var(--mat-sys-primary, #9c4123);
    }

    .merchant-info {
      display: flex;
      flex-direction: column;
    }

    .merchant-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .validity-dates {
      font-size: 12px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .deal-title {
      margin: 0 0 16px;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.3;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .pricing-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .price-main-line {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 12px;
    }

    .sale-price {
      font-size: 24px;
      font-weight: 700;
      color: var(--mat-sys-primary, #9c4123);
    }

    .original-price {
      font-size: 16px;
      text-decoration: line-through;
      color: var(--mat-sys-outline, #85736e);
      opacity: 0.6;
    }

    .discount-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
      background-color: var(--mat-sys-tertiary-container, #ffdcc1);
      color: var(--mat-sys-on-tertiary-container, #2e1500);
    }

    .display-price-note {
      font-size: 13px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .conditional-terms-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: var(--mat-sys-secondary, #77574e);
      font-weight: 500;
      margin-top: 4px;
    }

    .terms-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .external-link-section {
      margin-bottom: 20px;
    }

    .flipp-link-btn {
      width: 100%;
    }

    .detail-actions {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 12px;
    }

    .toggle-list-btn.is-added {
      background-color: var(--mat-sys-secondary-container, #ffdbd0);
      color: var(--mat-sys-on-secondary-container, #3a0b02);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealDetailModalComponent {
  private readonly dialogRef = inject(MatDialogRef<DealDetailModalComponent>, {
    optional: true,
  });
  private readonly bottomSheetRef = inject(MatBottomSheetRef<DealDetailModalComponent>, {
    optional: true,
  });
  private readonly dialogData = inject<DealDetailData>(MAT_DIALOG_DATA, { optional: true });
  private readonly sheetData = inject<DealDetailData>(MAT_BOTTOM_SHEET_DATA, { optional: true });

  readonly initialData = this.dialogData ?? this.sheetData;

  readonly deal = signal<Deal | null>(this.initialData?.deal ?? null);
  readonly isAdded = signal<boolean>(this.initialData?.isAdded ?? false);
  readonly imageFailed = signal<boolean>(false);

  readonly merchantInitial = computed(() => {
    return this.deal()?.merchantName.charAt(0).toUpperCase() ?? '';
  });

  readonly dateRangeText = computed(() => {
    const d = this.deal();
    if (!d) return '';
    return formatFlyerDateRange(d.validFrom, d.validTo);
  });

  readonly salePriceText = computed(() => {
    const d = this.deal();
    if (!d) return '';
    const formatted = `$${(d.unitPrice / 100).toFixed(2)}`;
    return d.priceUnit !== 'each' ? `${formatted} /${d.priceUnit}` : formatted;
  });

  readonly originalPriceText = computed(() => {
    const d = this.deal();
    if (!d?.originalPrice) return null;
    return `$${(d.originalPrice / 100).toFixed(2)}`;
  });

  readonly conditionalTerms = computed(() => {
    const d = this.deal();
    if (!d?.conditionalPrice) return null;
    if (d.conditionalReason === 'loyalty_card') return 'With loyalty card';
    if (d.conditionalReason === 'coupon') return 'Coupon required';
    return 'Special conditions apply';
  });

  onToggleList(deal: Deal): void {
    const action = this.isAdded() ? 'remove' : 'add';
    const result: DealDetailResult = {
      action,
      deal,
    };
    this.close(result);
  }

  onDismiss(): void {
    this.close();
  }

  private close(result?: DealDetailResult): void {
    if (this.dialogRef) {
      this.dialogRef.close(result);
    } else if (this.bottomSheetRef) {
      this.bottomSheetRef.dismiss(result);
    }
  }
}
