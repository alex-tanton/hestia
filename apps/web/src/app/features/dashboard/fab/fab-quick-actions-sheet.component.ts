import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { FAB_QUICK_ACTIONS, type FabQuickAction } from './fab-quick-actions';

@Component({
  selector: 'app-fab-quick-actions-sheet',
  standalone: true,
  imports: [MatListModule, MatIconModule],
  template: `
    <div class="sheet-container" role="dialog" aria-label="Quick Actions">
      <div class="sheet-header">
        <h2 class="mat-title-medium sheet-title">Quick Actions</h2>
      </div>

      <mat-nav-list class="actions-list">
        @for (action of actions; track action.id) {
          <a
            mat-list-item
            (click)="selectAction(action)"
            (keydown.enter)="selectAction(action)"
            tabindex="0"
            class="action-item"
            [attr.aria-label]="action.label"
          >
            <mat-icon matListItemIcon [svgIcon]="action.icon" class="action-icon"></mat-icon>
            <span matListItemTitle class="action-label">{{ action.label }}</span>
            <span matListItemLine class="action-subtitle">{{ action.subtitle }}</span>
          </a>
        }
      </mat-nav-list>
    </div>
  `,
  styles: [
    `
      .sheet-container {
        padding: 16px 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        box-sizing: border-box;
      }

      .sheet-header {
        padding: 0 8px 8px;
      }

      .sheet-title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--mat-sys-on-surface, #231a17);
      }

      .actions-list {
        padding: 0;
      }

      .action-item {
        min-height: 56px;
        cursor: pointer;
        border-radius: 12px;
        transition: background-color 150ms ease;

        &:hover {
          background-color: var(--mat-sys-surface-container, #faece7);
        }
      }

      .action-icon {
        color: var(--mat-sys-primary, #8e4c32);
        margin-right: 16px;
      }

      .action-label {
        font-weight: 500;
        color: var(--mat-sys-on-surface, #231a17);
      }

      .action-subtitle {
        font-size: 0.8rem;
        color: var(--mat-sys-on-surface-variant, #53433e);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabQuickActionsSheetComponent {
  private readonly bottomSheetRef = inject(MatBottomSheetRef<FabQuickActionsSheetComponent>);
  private readonly router = inject(Router);

  readonly actions = FAB_QUICK_ACTIONS;

  async selectAction(action: FabQuickAction): Promise<void> {
    this.bottomSheetRef.dismiss();
    await this.router.navigate([action.route]);
  }
}
