import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { ListsService } from '../services/lists.service';

@Component({
  selector: 'app-list-switcher-sheet',
  standalone: true,
  imports: [CommonModule, MatListModule, MatButtonModule, MatIconModule, MatExpansionModule],
  template: `
    <div class="sheet-container">
      <div class="sheet-header">
        <h2 class="sheet-title" aria-label="Household Shopping Lists">Household Shopping Lists</h2>
      </div>

      <!-- Active Lists (D-01) -->
      <mat-nav-list class="lists-nav-list">
        @for (list of activeLists(); track list.id) {
          <mat-list-item
            class="list-nav-item"
            [class.selected-list]="list.id === currentListId()"
            (click)="selectList(list.id)"
          >
            <mat-icon matListItemIcon svgIcon="checklist"></mat-icon>
            <span matListItemTitle class="list-item-title">{{ list.name }}</span>
            <span matListItemLine class="list-item-subtitle">
              {{ list.itemCount }} {{ list.itemCount === 1 ? 'item' : 'items' }}
            </span>
            @if (list.id === currentListId()) {
              <mat-icon matListItemMeta svgIcon="check" class="selected-check"></mat-icon>
            }
          </mat-list-item>
        } @empty {
          <div class="empty-lists">
            <p class="empty-lists-text">No other lists found</p>
          </div>
        }
      </mat-nav-list>

      <!-- Expandable Archived Lists Section (D-07) -->
      @if (archivedLists().length > 0) {
        <mat-expansion-panel class="archived-panel">
          <mat-expansion-panel-header>
            <mat-panel-title class="archived-panel-title">
              Archived ({{ archivedLists().length }})
            </mat-panel-title>
          </mat-expansion-panel-header>

          <mat-nav-list>
            @for (archived of archivedLists(); track archived.id) {
              <mat-list-item class="archived-item" (click)="restoreList(archived.id)">
                <mat-icon matListItemIcon svgIcon="receipt_long"></mat-icon>
                <span matListItemTitle>{{ archived.name }}</span>
                <span matListItemLine class="restore-hint">
                  {{ archived.itemCount }} items • Tap to restore
                </span>
                <mat-icon matListItemMeta svgIcon="undo"></mat-icon>
              </mat-list-item>
            }
          </mat-nav-list>
        </mat-expansion-panel>
      }

      <!-- Bottom Primary CTA (D-01, UI-SPEC copywriting) -->
      <div class="sheet-footer">
        <button mat-flat-button color="primary" class="create-btn" (click)="createList()">
          <mat-icon svgIcon="add"></mat-icon>
          Create Shopping List
        </button>
      </div>
    </div>
  `,
  styles: `
    .sheet-container {
      padding: 16px 16px 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-height: 80vh;
      box-sizing: border-box;
    }

    .sheet-header {
      padding: 0 8px;
    }

    .sheet-title {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
      margin: 0;
    }

    .lists-nav-list {
      padding: 0;
    }

    .list-nav-item {
      border-radius: 8px;
      margin-bottom: 4px;
    }

    .list-nav-item.selected-list {
      background-color: var(--mat-sys-primary-container, #ffdbcf);
      color: var(--mat-sys-on-primary-container, #3a0b00);
    }

    .list-item-title {
      font-size: 16px;
      font-weight: 500;
    }

    .list-item-subtitle {
      font-size: 13px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .selected-check {
      color: var(--mat-sys-primary, #8e4c32);
    }

    .empty-lists {
      padding: 12px 16px;
      border-radius: 8px;
      background-color: var(--mat-sys-surface-container, #faece7);
    }

    .empty-lists-text {
      margin: 0;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .archived-panel {
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 12px;
      box-shadow: none;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
    }

    .archived-panel-title {
      font-size: 15px;
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .restore-hint {
      font-size: 12px;
      color: var(--mat-sys-primary, #8e4c32);
    }

    .sheet-footer {
      display: flex;
      margin-top: 8px;
    }

    .create-btn {
      width: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListSwitcherSheetComponent {
  readonly listsService = inject(ListsService);
  private readonly bottomSheetRef = inject(MatBottomSheetRef<ListSwitcherSheetComponent>, {
    optional: true,
  });

  readonly activeLists = computed(() => this.listsService.householdListsQuery.data() ?? []);

  readonly archivedLists = computed(() => this.listsService.archivedListsQuery.data() ?? []);

  readonly currentListId = this.listsService.activeListId;

  selectList(listId: string): void {
    void this.listsService.setActiveList(listId);
    this.bottomSheetRef?.dismiss(listId);
  }

  restoreList(listId: string): void {
    void this.listsService.unarchiveList(listId);
  }

  createList(): void {
    this.bottomSheetRef?.dismiss({ action: 'create' });
  }
}
