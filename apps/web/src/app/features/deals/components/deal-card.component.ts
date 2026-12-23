import {
  Component,
  ChangeDetectionStrategy,
  computed,
  signal,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import type { Deal } from '@hestia/shared';

@Component({
  selector: 'app-deal-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    @if (dealData(); as item) {
      <div
        class="deal-card"
        (click)="onCardClick(item)"
        role="button"
        tabindex="0"
        (keydown.enter)="onCardClick(item)"
        (keydown.space)="onCardClick(item)"
        [attr.aria-label]="'Inspect deal: ' + item.name + ' at ' + item.merchantName"
      >
        <!-- Product Image Thumbnail (D-07) -->
        <div class="deal-thumbnail-container">
          @if (item.imageUrl && !imageFailed()) {
            <img
              [src]="item.imageUrl"
              [alt]="item.name"
              class="deal-thumbnail-img"
              (error)="imageFailed.set(true)"
            />
          } @else {
            <div class="deal-thumbnail-placeholder">
              <mat-icon svgIcon="sell" class="placeholder-icon"></mat-icon>
            </div>
          }
        </div>

        <!-- Deal Content Body (D-05, D-06) -->
        <div class="deal-content">
          <div class="merchant-badge-row">
            <span class="merchant-tag">{{ item.merchantName }}</span>
          </div>

          <h3 class="deal-title">{{ item.name }}</h3>

          <div class="pricing-row">
            <span class="sale-price">{{ formattedSalePrice() }}</span>
            @if (formattedOriginalPrice()) {
              <span class="original-price">{{ formattedOriginalPrice() }}</span>
            }
            @if (item.discountPercent) {
              <span class="discount-badge">-{{ item.discountPercent }}%</span>
            }
          </div>

          @if (conditionalTerms()) {
            <div class="terms-row">
              <span class="conditional-tag">{{ conditionalTerms() }}</span>
            </div>
          }
        </div>

        <!-- Action Add / Added Toggle (D-09, D-10, D-11, D-12) -->
        <div class="deal-actions">
          <button
            mat-flat-button
            [color]="isAdded() ? 'primary' : ''"
            class="deal-toggle-btn"
            [class.is-added]="isAdded()"
            (click)="onToggleClick($event, item)"
            [attr.aria-label]="
              isAdded()
                ? 'Remove ' + item.name + ' from shopping list'
                : 'Add ' + item.name + ' from ' + item.merchantName + ' to shopping list'
            "
          >
            <mat-icon [svgIcon]="isAdded() ? 'check' : 'add'"></mat-icon>
            <span class="btn-label">{{ isAdded() ? 'Added' : 'Add' }}</span>
          </button>
        </div>
      </div>
    }
  `,
  styles: `
    .deal-card {
      position: relative;
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 16px;
      min-height: 88px;
      padding: 16px;
      border-radius: 16px;
      box-sizing: border-box;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      cursor: pointer;
      user-select: none;
      transition:
        box-shadow 200ms ease,
        transform 200ms ease,
        background-color 200ms ease;
    }

    .deal-card:hover {
      box-shadow: var(--mat-sys-level1, 0px 1px 3px 1px rgba(0, 0, 0, 0.15));
      transform: translateY(-2px);
    }

    .deal-card:focus-visible {
      outline: 2px solid var(--mat-sys-primary, #9c4123);
      outline-offset: 2px;
    }

    /* Thumbnail (72x72px fixed on mobile) */
    .deal-thumbnail-container {
      width: 72px;
      height: 72px;
      border-radius: 12px;
      overflow: hidden;
      flex-shrink: 0;
      background-color: var(--mat-sys-surface-container, #faece7);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .deal-thumbnail-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .deal-thumbnail-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    .placeholder-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: var(--mat-sys-outline, #85736e);
    }

    /* Content Body */
    .deal-content {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
      gap: 4px;
    }

    .merchant-badge-row {
      display: flex;
      align-items: center;
    }

    .merchant-tag {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .deal-title {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      line-height: 1.3;
      color: var(--mat-sys-on-surface, #231a17);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .pricing-row {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 2px;
    }

    .sale-price {
      font-size: 17px;
      font-weight: 700;
      color: var(--mat-sys-primary, #9c4123);
    }

    .original-price {
      font-size: 13px;
      text-decoration: line-through;
      color: var(--mat-sys-outline, #85736e);
      opacity: 0.6;
    }

    .discount-badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      background-color: var(--mat-sys-tertiary-container, #ffdcc1);
      color: var(--mat-sys-on-tertiary-container, #2e1500);
    }

    .terms-row {
      margin-top: 2px;
    }

    .conditional-tag {
      font-size: 11px;
      font-weight: 500;
      color: var(--mat-sys-secondary, #77574e);
    }

    /* Actions */
    .deal-actions {
      display: flex;
      align-items: center;
      flex-shrink: 0;
    }

    .deal-toggle-btn {
      min-width: 80px;
      height: 36px;
      border-radius: 18px;
      font-size: 13px;
      font-weight: 600;
      background-color: var(--mat-sys-surface-container-high, #f5e2dc);
      color: var(--mat-sys-on-surface, #231a17);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .deal-toggle-btn.is-added {
      background-color: var(--mat-sys-primary, #9c4123);
      color: var(--mat-sys-on-primary, #ffffff);
      border-color: transparent;
    }

    .btn-label {
      margin-left: 4px;
    }

    /* Desktop Viewport Adaptation (>=600px) */
    @media (min-width: 600px) {
      .deal-card {
        flex-direction: column;
        align-items: stretch;
        justify-content: space-between;
        height: 100%;
        min-height: 280px;
      }

      .deal-thumbnail-container {
        width: 100%;
        height: 140px;
      }

      .deal-actions {
        margin-top: 12px;
        justify-content: flex-end;
      }

      .deal-toggle-btn {
        width: 100%;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealCardComponent {
  private readonly _deal = signal<Deal | null>(null);
  readonly dealData = this._deal.asReadonly();

  @Input({ required: true })
  set deal(val: Deal | null) {
    this._deal.set(val);
  }
  get deal(): Deal | null {
    return this._deal();
  }

  private readonly _isAdded = signal<boolean>(false);
  readonly isAdded = this._isAdded.asReadonly();

  @Input()
  set added(val: boolean) {
    this._isAdded.set(val);
  }
  get added(): boolean {
    return this._isAdded();
  }

  @Output() readonly toggleAdd = new EventEmitter<Deal>();
  @Output() readonly inspect = new EventEmitter<Deal>();

  readonly imageFailed = signal<boolean>(false);

  readonly formattedSalePrice = computed(() => {
    const d = this._deal();
    if (!d) return '';
    const formatted = `$${(d.unitPrice / 100).toFixed(2)}`;
    return d.priceUnit !== 'each' ? `${formatted} /${d.priceUnit}` : formatted;
  });

  readonly formattedOriginalPrice = computed(() => {
    const d = this._deal();
    if (!d?.originalPrice) return null;
    return `$${(d.originalPrice / 100).toFixed(2)}`;
  });

  readonly conditionalTerms = computed(() => {
    const d = this._deal();
    if (!d?.conditionalPrice) return null;
    if (d.conditionalReason === 'loyalty_card') return 'With loyalty card';
    if (d.conditionalReason === 'coupon') return 'Coupon required';
    return 'Special terms apply';
  });

  onCardClick(deal: Deal): void {
    this.inspect.emit(deal);
  }

  onToggleClick(event: MouseEvent, deal: Deal): void {
    event.stopPropagation();
    this.toggleAdd.emit(deal);
  }
}
