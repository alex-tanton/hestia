import {
  Component,
  ChangeDetectionStrategy,
  computed,
  Input,
  Output,
  EventEmitter,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DragDropModule } from '@angular/cdk/drag-drop';
import type { ListItem } from '@hestia/shared';

@Component({
  selector: 'app-list-item-row',
  standalone: true,
  imports: [CommonModule, MatCheckboxModule, MatIconModule, MatButtonModule, DragDropModule],
  template: `
    @if (itemData(); as item) {
      <div class="list-item-row" [class.item-bought]="item.status === 'bought'">
        <!-- Drag Handle (D-11) -->
        <div
          class="drag-handle"
          cdkDragHandle
          [attr.aria-label]="dragAriaLabel()"
          role="button"
          tabindex="0"
        >
          <mat-icon svgIcon="drag_indicator"></mat-icon>
        </div>

        <!-- Item Checkbox (LIST-02, D-09) -->
        <mat-checkbox
          [checked]="item.status === 'bought'"
          [attr.aria-label]="checkboxAriaLabel()"
          (change)="onCheckboxToggled()"
        >
        </mat-checkbox>

        <!-- Item Content -->
        <div class="item-content">
          <div class="name-line">
            <span class="item-name-text" [class.text-strikethrough]="item.status === 'bought'">
              {{ item.itemName }}
            </span>

            <!-- Source Badges (D-06) -->
            @if (isFromRecipe()) {
              <mat-icon
                class="source-badge"
                svgIcon="restaurant"
                aria-label="From meal plan recipe"
              ></mat-icon>
            }
            @if (isFromDeal()) {
              <mat-icon
                class="source-badge sale-badge"
                svgIcon="sell"
                aria-label="From grocery deal"
              ></mat-icon>
            }
          </div>

          @if (quantityDisplay()) {
            <span class="quantity-note">{{ quantityDisplay() }}</span>
          }
        </div>

        <!-- Price Chip -->
        @if (priceDisplay()) {
          <span class="price-chip">{{ priceDisplay() }}</span>
        }

        <!-- Edit Action Button -->
        <button
          mat-icon-button
          class="edit-btn"
          aria-label="Edit item"
          (click)="editItem.emit(item)"
        >
          <mat-icon svgIcon="edit"></mat-icon>
        </button>
      </div>
    }
  `,
  styles: `
    .list-item-row {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 48px;
      padding: 4px 8px;
      border-radius: 8px;
      box-sizing: border-box;
      transition:
        opacity 150ms ease,
        background-color 150ms ease;
    }

    .list-item-row.item-bought {
      opacity: 0.5;
    }

    .drag-handle {
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
      color: var(--mat-sys-outline, #85736e);
      width: 24px;
      height: 24px;
      user-select: none;
    }

    .drag-handle:active {
      cursor: grabbing;
    }

    .item-content {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
      gap: 2px;
    }

    .name-line {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .item-name-text {
      font-size: 16px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface, #231a17);
      word-break: break-word;
    }

    .item-name-text.text-strikethrough {
      text-decoration: line-through;
    }

    .source-badge {
      width: 18px;
      height: 18px;
      font-size: 18px;
      color: var(--mat-sys-secondary, #77574e);
    }

    .source-badge.sale-badge {
      color: var(--mat-sys-primary, #8e4c32);
    }

    .quantity-note {
      font-size: 13px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .price-chip {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface, #231a17);
      padding: 2px 8px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container, #faece7);
      white-space: nowrap;
    }

    .edit-btn {
      color: var(--mat-sys-outline, #85736e);
      flex-shrink: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListItemRowComponent {
  private readonly _item = signal<ListItem | null>(null);
  readonly itemData = this._item.asReadonly();

  @Input({ required: true })
  set item(val: ListItem | null) {
    this._item.set(val);
  }
  get item(): ListItem | null {
    return this._item();
  }

  @Output() readonly toggleBought = new EventEmitter<ListItem>();
  @Output() readonly editItem = new EventEmitter<ListItem>();

  readonly isFromRecipe = computed(() => {
    const it = this._item();
    if (!it) return false;
    return it.source === 'from_recipe' || it.contributingRecipeIds.length > 0;
  });

  readonly isFromDeal = computed(() => {
    const it = this._item();
    if (!it) return false;
    return it.source === 'from_deal' || it.dealExternalId !== null;
  });

  readonly quantityDisplay = computed(() => {
    const it = this._item();
    if (!it) return null;
    if (it.quantityNote) return it.quantityNote;
    if (it.quantity !== null) {
      return String(it.quantity);
    }
    return null;
  });

  readonly priceDisplay = computed(() => {
    const it = this._item();
    if (!it) return null;
    const cents = it.priceCents;
    if (cents !== null) {
      const priceStr = `$${(cents / 100).toFixed(2)}`;
      const unit = it.priceUnit;
      if (unit !== 'each') {
        return `${priceStr}/${unit}`;
      }
      return priceStr;
    }
    return null;
  });

  readonly checkboxAriaLabel = computed(() => {
    const it = this._item();
    return it ? `Check off '${it.itemName}' from list` : 'Check off item from list';
  });

  readonly dragAriaLabel = computed(() => {
    const it = this._item();
    return it ? `Reorder '${it.itemName}'` : 'Reorder item';
  });

  onCheckboxToggled(): void {
    const it = this._item();
    if (it) {
      this.toggleBought.emit(it);
    }
  }
}
