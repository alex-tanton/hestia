import { Component, ChangeDetectionStrategy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-empty-list-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="empty-list-wrapper">
      <mat-card appearance="outlined" class="empty-card">
        <mat-card-content class="empty-content">
          <div class="icon-avatar">
            <mat-icon svgIcon="shopping_cart" class="empty-icon"></mat-icon>
          </div>

          <h2 class="empty-title">Shopping list is empty</h2>

          <p class="empty-description">
            No items marked for purchase. Tap "Add Grocery Item" to start your grocery list or "Scan
            Barcode" to add products with your camera.
          </p>

          <div class="empty-actions">
            <button
              mat-flat-button
              color="primary"
              aria-label="Add Grocery Item"
              (click)="addItem.emit()"
            >
              <mat-icon svgIcon="add"></mat-icon>
              Add Grocery Item
            </button>

            <button mat-button aria-label="Scan Barcode" (click)="scanBarcode.emit()">
              <mat-icon svgIcon="qr_code_scanner"></mat-icon>
              Scan Barcode
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: `
    .empty-list-wrapper {
      max-width: 480px;
      margin: 48px auto;
      padding: 0 16px;
      box-sizing: border-box;
    }

    .empty-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 16px;
      padding: 24px 16px;
      text-align: center;
    }

    .empty-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 0;
    }

    .icon-avatar {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 72px;
      height: 72px;
      border-radius: 36px;
      background-color: var(--mat-sys-surface-container, #faece7);
    }

    .empty-icon {
      width: 48px;
      height: 48px;
      font-size: 48px;
      color: var(--mat-sys-primary, #8e4c32);
    }

    .empty-title {
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
      margin: 0;
    }

    .empty-description {
      font-size: 16px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface-variant, #53433e);
      margin: 0;
      max-width: 380px;
    }

    .empty-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;
      max-width: 260px;
      margin-top: 8px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyListCardComponent {
  @Output() readonly addItem = new EventEmitter<void>();
  @Output() readonly scanBarcode = new EventEmitter<void>();
}
