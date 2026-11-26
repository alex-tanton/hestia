import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  type OnInit,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatExpansionModule } from '@angular/material/expansion';
import { COMPACT_BREAKPOINT } from '../../shell/shell.component';
import { ListsService } from './services/lists.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { StoreGroupPanelComponent } from './components/store-group-panel.component';
import type { ListItem, StoreGroup } from '@hestia/shared';

interface TeardownLogic {
  unsubscribe(): void;
}

@Component({
  selector: 'app-lists',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatExpansionModule,
    StoreGroupPanelComponent,
  ],
  template: `
    <div class="lists-container">
      <!-- List Header Chrome -->
      <header class="list-header">
        <button
          mat-button
          class="list-title-btn"
          aria-label="Switch active shopping list"
          (click)="onOpenListSwitcher()"
        >
          <span class="list-title-text">{{ activeListName() }}</span>
          <mat-icon svgIcon="expand_more"></mat-icon>
        </button>

        <div class="header-actions">
          <button mat-icon-button aria-label="Open barcode scanner" (click)="onOpenScanner()">
            <mat-icon svgIcon="qr_code_scanner"></mat-icon>
          </button>

          <button mat-icon-button aria-label="List options menu" (click)="onOpenHeaderMenu()">
            <mat-icon svgIcon="more_vert"></mat-icon>
          </button>
        </div>
      </header>

      <!-- Loading State -->
      @if (isLoading()) {
        <div class="loading-state" role="status" aria-label="Loading shopping list">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else {
        @if (listDetail(); as detail) {
          <div class="list-content">
            <!-- Store Group Accordion Panels (LIST-01, D-08, D-10) -->
            <div class="store-accordion-container">
              <mat-accordion multi>
                @for (group of sortedStoreGroups(); track group.merchantId ?? 'anywhere') {
                  <app-store-group-panel
                    [storeGroup]="group"
                    [listId]="detail.id"
                    (itemToggled)="onToggleItem(detail.id, $event)"
                    (itemEditRequested)="onEditItem()"
                  ></app-store-group-panel>
                }
              </mat-accordion>
            </div>
          </div>
        }
      }

      <!-- Bottom Right Primary FAB (D-12) -->
      <button
        mat-fab
        color="primary"
        class="primary-fab"
        [class.mobile-fab]="isMobile()"
        aria-label="Add grocery item"
        (click)="onAddItem()"
      >
        <mat-icon svgIcon="add"></mat-icon>
      </button>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100%;
    }

    .lists-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 16px;
      box-sizing: border-box;
    }

    @media (min-width: 600px) {
      .lists-container {
        padding: 24px;
      }
    }

    .list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      gap: 8px;
    }

    .list-title-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 0 8px;
      font-size: 20px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
      max-width: calc(100% - 100px);
    }

    .list-title-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .loading-state {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 200px;
    }

    .primary-fab {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 10;
    }

    .primary-fab.mobile-fab {
      right: 16px;
      bottom: 96px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListsComponent implements OnInit, OnDestroy {
  readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  readonly breakpointObserver = inject(BreakpointObserver);
  readonly listsService = inject(ListsService);
  readonly householdService = inject(ActiveHouseholdService);

  private readonly breakpointSub: TeardownLogic;
  private readonly routeParamSub: TeardownLogic;

  readonly isMobile = signal<boolean>(false);

  readonly listDetail = computed(() => this.listsService.activeListQuery.data());
  readonly isLoading = computed(
    () =>
      this.listsService.activeListQuery.isLoading() ||
      this.listsService.activeListQuery.isFetching(),
  );

  readonly activeListName = computed(() => {
    const detail = this.listDetail();
    if (detail?.name) return detail.name;
    const activeId = this.listsService.activeListId();
    if (activeId) {
      const lists = this.listsService.householdListsQuery.data();
      const match = lists?.find((l) => l.id === activeId);
      if (match) return match.name;
    }
    return 'Shopping List';
  });

  readonly sortedStoreGroups = computed<StoreGroup[]>(() => {
    const detail = this.listDetail();
    if (!detail?.storeGroups) return [];
    return [...detail.storeGroups].sort((a, b) => {
      // Pinned last: merchantId === null ("Anywhere") per D-10
      if (a.merchantId === null && b.merchantId !== null) return 1;
      if (a.merchantId !== null && b.merchantId === null) return -1;
      return (a.merchantName ?? '').localeCompare(b.merchantName ?? '');
    });
  });

  constructor() {
    this.isMobile.set(this.breakpointObserver.isMatched(COMPACT_BREAKPOINT));

    this.breakpointSub = this.breakpointObserver.observe(COMPACT_BREAKPOINT).subscribe((result) => {
      this.isMobile.set(result.matches);
    });

    this.routeParamSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        void this.listsService.setActiveList(id);
      } else {
        const hhId = this.householdService.activeHouseholdId();
        if (hhId) {
          void this.listsService.resolveActiveListId(hhId);
        }
      }
    });
  }

  ngOnInit(): void {
    // Initialized in constructor subscriptions
  }

  ngOnDestroy(): void {
    this.breakpointSub.unsubscribe();
    this.routeParamSub.unsubscribe();
  }

  onOpenListSwitcher(): void {
    // Handled in Task 3
  }

  onOpenScanner(): void {
    // Handled in Task 3 / Plan 03
  }

  onOpenHeaderMenu(): void {
    // Handled in Task 3
  }

  onAddItem(): void {
    // Handled in Plan 02
  }

  onToggleItem(listId: string, item: ListItem): void {
    this.listsService.toggleItemBought(listId, item);
  }

  onEditItem(): void {
    // Handled in Plan 02
  }
}
