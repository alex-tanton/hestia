import { Component, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { ActiveHouseholdService } from '../../core/household/active-household.service';

@Component({
  selector: 'app-household-switcher-sheet',
  standalone: true,
  imports: [MatListModule, MatButtonModule, MatIconModule],
  template: `
    <div class="sheet-container">
      <div class="sheet-header">
        <h2 class="mat-title-medium sheet-title">Active Household</h2>
        <span class="active-name">{{ householdService.activeHouseholdName() }}</span>
      </div>

      @if (otherHouseholds().length === 0) {
        <div class="empty-guidance">
          <p class="mat-body-medium guidance-text">No other households</p>
        </div>
      } @else {
        <mat-action-list>
          @for (hh of otherHouseholds(); track hh.householdId) {
            <button mat-list-item (click)="switchToHousehold(hh.householdId, hh.name)">
              <mat-icon matListItemIcon svgIcon="home"></mat-icon>
              <span matListItemTitle>{{ hh.name }}</span>
            </button>
          }
        </mat-action-list>
      }

      <div class="sheet-actions">
        <button
          mat-stroked-button
          color="primary"
          class="manage-btn"
          (click)="navigateToSettings()"
        >
          <mat-icon svgIcon="settings" class="btn-icon"></mat-icon>
          Manage Household Group
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .sheet-container {
        padding: 16px 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .sheet-header {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .sheet-title {
        margin: 0;
        color: var(--mat-sys-on-surface);
      }
      .active-name {
        font-weight: 500;
        color: var(--mat-sys-primary);
      }
      .empty-guidance {
        padding: 12px 16px;
        border-radius: 8px;
        background-color: var(--mat-sys-surface-container);
      }
      .guidance-text {
        margin: 0;
        color: var(--mat-sys-on-surface-variant);
      }
      .sheet-actions {
        display: flex;
        justify-content: flex-end;
      }
      .manage-btn {
        width: 100%;
      }
      .btn-icon {
        margin-right: 8px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HouseholdSwitcherSheetComponent {
  readonly householdService = inject(ActiveHouseholdService);
  private readonly bottomSheetRef = inject(MatBottomSheetRef<HouseholdSwitcherSheetComponent>);
  private readonly router = inject(Router);

  readonly otherHouseholds = computed(() => {
    const currentId = this.householdService.activeHouseholdId();
    const list = this.householdService.memberships();
    return list.filter((m) => m.householdId !== currentId);
  });

  switchToHousehold(id: string, name: string): void {
    void this.householdService.selectHousehold(id, name);
    this.bottomSheetRef.dismiss();
  }

  async navigateToSettings(): Promise<void> {
    this.bottomSheetRef.dismiss();
    await this.router.navigate(['/settings']);
  }
}
