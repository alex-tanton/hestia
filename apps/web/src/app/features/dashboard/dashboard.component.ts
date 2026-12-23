import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  effect,
  type OnInit,
  type OnDestroy,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatMenuModule } from '@angular/material/menu';
import type { ListItem } from '@hestia/shared';
import { COMPACT_BREAKPOINT } from '../../shell/shell.component';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { MealsService, formatCalendarDate, getWeekSunday } from '../meals/services/meals.service';
import { ChoresService, type ChoreView } from '../chores/services/chores.service';
import { BillsService } from '../bills/services/bills.service';
import { ListsService } from '../lists/services/lists.service';
import { FAB_QUICK_ACTIONS, type FabQuickAction } from './fab/fab-quick-actions';
import { FabQuickActionsSheetComponent } from './fab/fab-quick-actions-sheet.component';

export interface DashboardMeal {
  id: string;
  name: string;
  mealType: string;
}

export interface DashboardChore {
  id: string;
  name: string;
  dueText: string;
  raw: ChoreView;
}

export interface DashboardBill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
}

export interface DashboardGroceryItem {
  id: string;
  name: string;
  store: string;
  raw: ListItem;
}

interface TeardownLogic {
  unsubscribe(): void;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatChipsModule,
    MatListModule,
    MatButtonModule,
    MatCheckboxModule,
    MatMenuModule,
  ],
  template: `
    <div class="dashboard-canvas">
      <div
        class="dashboard-grid"
        [class.mobile-grid]="isMobile()"
        [class.desktop-grid]="!isMobile()"
      >
        <!-- Category 1: Today's Meals (D-09, D-10, D-11) -->
        <section class="dashboard-section" aria-label="Today's Meals Section">
          @if (mealsCount() === 0) {
            <a
              class="mini-status-banner"
              routerLink="/meals"
              aria-label="No meals scheduled today — tap to plan"
            >
              <mat-icon svgIcon="restaurant"></mat-icon>
              <span class="banner-text">No meals scheduled today — tap to plan</span>
              <mat-icon svgIcon="chevron_right" class="banner-arrow"></mat-icon>
            </a>
          } @else {
            <mat-card appearance="outlined" class="dashboard-card meals-card">
              <mat-card-header class="card-header">
                <div mat-card-avatar class="category-avatar">
                  <mat-icon svgIcon="restaurant"></mat-icon>
                </div>
                <mat-card-title>
                  <h2 class="card-heading">Today's Meals</h2>
                </mat-card-title>
                <div class="header-end-actions">
                  <mat-chip-set class="status-chip-set">
                    <mat-chip class="status-chip">{{ mealsCount() }} planned</mat-chip>
                  </mat-chip-set>
                  <a
                    mat-icon-button
                    routerLink="/meals"
                    aria-label="View all meals"
                    class="header-link-btn"
                  >
                    <mat-icon svgIcon="chevron_right"></mat-icon>
                  </a>
                </div>
              </mat-card-header>
              <mat-card-content class="card-content">
                <mat-list class="dashboard-list">
                  @for (meal of visibleMeals(); track meal.id) {
                    <mat-list-item class="dashboard-list-item">
                      <span matListItemTitle class="item-title">{{ meal.name }}</span>
                      <span matListItemLine class="item-subtitle">{{ meal.mealType }}</span>
                    </mat-list-item>
                  }
                </mat-list>
              </mat-card-content>
            </mat-card>
          }
        </section>

        <!-- Category 2: Urgent Chores (D-09, D-10, D-11, D-12) -->
        <section class="dashboard-section" aria-label="Urgent Chores Section">
          @if (choresCount() === 0) {
            <a
              class="mini-status-banner completed"
              [routerLink]="['/chores']"
              aria-label="All chores completed"
            >
              <mat-icon svgIcon="check_circle"></mat-icon>
              <span class="banner-text">All chores completed</span>
              <mat-icon svgIcon="chevron_right" class="banner-arrow"></mat-icon>
            </a>
          } @else {
            <mat-card appearance="outlined" class="dashboard-card chores-card">
              <mat-card-header class="card-header">
                <div mat-card-avatar class="category-avatar">
                  <mat-icon svgIcon="checklist"></mat-icon>
                </div>
                <mat-card-title>
                  <h2 class="card-heading">Urgent Chores</h2>
                </mat-card-title>
                <div class="header-end-actions">
                  <mat-chip-set class="status-chip-set">
                    <mat-chip class="status-chip">{{ choresCount() }} due</mat-chip>
                  </mat-chip-set>
                  <a
                    mat-icon-button
                    [routerLink]="['/chores']"
                    aria-label="View all urgent chores"
                    class="header-link-btn"
                  >
                    <mat-icon svgIcon="chevron_right"></mat-icon>
                  </a>
                </div>
              </mat-card-header>
              <mat-card-content class="card-content">
                <mat-list class="dashboard-list">
                  @for (chore of visibleChores(); track chore.id) {
                    <mat-list-item class="dashboard-list-item interactive-list-item">
                      <mat-checkbox
                        [checked]="false"
                        (change)="onCompleteChore(chore)"
                        [aria-label]="'Mark chore ' + chore.name + ' as complete'"
                        class="inline-checkbox"
                      >
                        <span class="checkbox-label-content">
                          <span class="item-title">{{ chore.name }}</span>
                          <span class="item-subtitle">{{ chore.dueText }}</span>
                        </span>
                      </mat-checkbox>
                    </mat-list-item>
                  }
                </mat-list>
              </mat-card-content>
            </mat-card>
          }
        </section>

        <!-- Category 3: Upcoming Bills (D-09, D-10, D-11) -->
        <section class="dashboard-section" aria-label="Upcoming Bills Section">
          @if (billsCount() === 0) {
            <a class="mini-status-banner" [routerLink]="['/bills']" aria-label="No upcoming bills">
              <mat-icon svgIcon="receipt_long"></mat-icon>
              <span class="banner-text">No upcoming bills</span>
              <mat-icon svgIcon="chevron_right" class="banner-arrow"></mat-icon>
            </a>
          } @else {
            <mat-card appearance="outlined" class="dashboard-card bills-card">
              <mat-card-header class="card-header">
                <div mat-card-avatar class="category-avatar">
                  <mat-icon svgIcon="receipt_long"></mat-icon>
                </div>
                <mat-card-title>
                  <h2 class="card-heading">Upcoming Bills</h2>
                </mat-card-title>
                <div class="header-end-actions">
                  <mat-chip-set class="status-chip-set">
                    <mat-chip class="status-chip">{{ billsCount() }} upcoming</mat-chip>
                  </mat-chip-set>
                  <a
                    mat-icon-button
                    [routerLink]="['/bills']"
                    aria-label="View upcoming bills"
                    class="header-link-btn"
                  >
                    <mat-icon svgIcon="chevron_right"></mat-icon>
                  </a>
                </div>
              </mat-card-header>
              <mat-card-content class="card-content">
                <mat-list class="dashboard-list">
                  @for (bill of visibleBills(); track bill.id) {
                    <mat-list-item class="dashboard-list-item">
                      <span matListItemTitle class="item-title">{{ bill.name }}</span>
                      <span matListItemLine class="item-subtitle"
                        >\${{ bill.amount.toFixed(2) }} • {{ bill.dueDate }}</span
                      >
                    </mat-list-item>
                  }
                </mat-list>
              </mat-card-content>
            </mat-card>
          }
        </section>

        <!-- Category 4: Grocery Shortcuts (D-09, D-10, D-11, D-12) -->
        <section class="dashboard-section" aria-label="Grocery Shortcuts Section">
          @if (groceriesCount() === 0) {
            <a class="mini-status-banner" routerLink="/lists" aria-label="Shopping list is empty">
              <mat-icon svgIcon="shopping_cart"></mat-icon>
              <span class="banner-text">Shopping list is empty</span>
              <mat-icon svgIcon="chevron_right" class="banner-arrow"></mat-icon>
            </a>
          } @else {
            <mat-card appearance="outlined" class="dashboard-card groceries-card">
              <mat-card-header class="card-header">
                <div mat-card-avatar class="category-avatar">
                  <mat-icon svgIcon="shopping_cart"></mat-icon>
                </div>
                <mat-card-title>
                  <h2 class="card-heading">Grocery Shortcuts</h2>
                </mat-card-title>
                <div class="header-end-actions">
                  <mat-chip-set class="status-chip-set">
                    <mat-chip class="status-chip">{{ groceriesCount() }} items</mat-chip>
                  </mat-chip-set>
                  <a
                    mat-icon-button
                    routerLink="/lists"
                    aria-label="View shopping lists"
                    class="header-link-btn"
                  >
                    <mat-icon svgIcon="chevron_right"></mat-icon>
                  </a>
                </div>
              </mat-card-header>
              <mat-card-content class="card-content">
                <mat-list class="dashboard-list">
                  @for (item of visibleGroceryItems(); track item.id) {
                    <mat-list-item class="dashboard-list-item interactive-list-item">
                      <mat-checkbox
                        [checked]="false"
                        (change)="onCheckoffItem(item)"
                        [aria-label]="'Check off ' + item.name + ' from grocery list'"
                        class="inline-checkbox"
                      >
                        <span class="checkbox-label-content">
                          <span class="item-title">{{ item.name }}</span>
                          <span class="item-subtitle">{{ item.store }}</span>
                        </span>
                      </mat-checkbox>
                    </mat-list-item>
                  }
                </mat-list>
              </mat-card-content>
            </mat-card>
          }
        </section>
      </div>

      <!-- Primary Floating Action Button (DASH-02, D-14, D-16) -->
      <button
        mat-fab
        color="primary"
        class="primary-fab"
        [class.mobile-fab]="isMobile()"
        [matMenuTriggerFor]="isMobile() ? null : desktopFabMenu"
        (click)="onFabClick()"
        aria-label="Open quick actions menu"
      >
        <mat-icon svgIcon="add"></mat-icon>
      </button>

      <!-- Desktop Quick Actions Dropdown Menu (D-14, D-15) -->
      <mat-menu
        #desktopFabMenu="matMenu"
        class="fab-desktop-menu"
        xPosition="before"
        yPosition="above"
      >
        @for (action of quickActions; track action.id) {
          <button mat-menu-item (click)="handleAction(action)">
            <mat-icon [svgIcon]="action.icon"></mat-icon>
            <span>{{ action.label }}</span>
          </button>
        }
      </mat-menu>
    </div>
  `,
  styles: [
    `
      .dashboard-canvas {
        width: 100%;
        max-width: 1200px;
        margin: 0 auto;
        box-sizing: border-box;
        position: relative;
      }

      .desktop-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 24px;
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px;
        box-sizing: border-box;
      }

      .mobile-grid {
        display: flex;
        flex-direction: column;
        gap: 16px;
        max-width: 100%;
        padding: 16px;
        box-sizing: border-box;
      }

      .dashboard-section {
        display: flex;
        flex-direction: column;
        width: 100%;
      }

      .dashboard-card {
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 16px;
        box-sizing: border-box;
        overflow: hidden;
      }

      .card-header {
        display: flex;
        align-items: center;
        padding: 16px 16px 8px;
        box-sizing: border-box;
      }

      .category-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 20px;
        background-color: var(--mat-sys-primary-container, #ffdbcf);
        color: var(--mat-sys-on-primary-container, #3a0b00);
      }

      .card-heading {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        line-height: 1.2;
        color: var(--mat-sys-on-surface, #231a17);
      }

      .header-end-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
      }

      .status-chip {
        font-size: 0.75rem;
        font-weight: 600;
      }

      .card-content {
        padding: 0 16px 16px;
      }

      .dashboard-list {
        padding: 0;
      }

      .dashboard-list-item {
        min-height: 48px;
      }

      .interactive-list-item {
        padding: 0;
      }

      .inline-checkbox {
        width: 100%;
        min-height: 48px;
        display: flex;
        align-items: center;

        .checkbox-label-content {
          display: flex;
          flex-direction: column;
          margin-left: 8px;
        }
      }

      .item-title {
        font-size: 0.95rem;
        font-weight: 500;
        color: var(--mat-sys-on-surface, #231a17);
      }

      .item-subtitle {
        font-size: 0.8rem;
        color: var(--mat-sys-on-surface-variant, #53433e);
      }

      .mini-status-banner {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        border-radius: 12px;
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        color: var(--mat-sys-on-surface, #231a17);
        text-decoration: none;
        min-height: 48px;
        box-sizing: border-box;
        transition: background-color 150ms ease;

        &:hover {
          background-color: var(--mat-sys-surface-container, #faece7);
        }

        &.completed {
          mat-icon:first-child {
            color: var(--mat-sys-primary, #8e4c32);
          }
        }

        .banner-text {
          flex: 1;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .banner-arrow {
          color: var(--mat-sys-on-surface-variant, #53433e);
        }
      }

      /* Primary FAB Positioning (DASH-02, D-16) */
      .primary-fab {
        position: fixed;
        right: 24px;
        bottom: 24px;
        z-index: 100;
        background-color: var(--mat-sys-primary, #8e4c32);
        color: var(--mat-sys-on-primary, #ffffff);

        &.mobile-fab {
          right: 16px;
          bottom: 96px; /* Clearance for 80px bottom nav bar + 16px buffer (D-16) */
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly router = inject(Router);
  private readonly household = inject(ActiveHouseholdService);
  private readonly mealsService = inject(MealsService);
  private readonly choresService = inject(ChoresService);
  private readonly billsService = inject(BillsService);
  private readonly listsService = inject(ListsService);

  readonly isMobile = signal<boolean>(false);
  private breakpointSub?: TeardownLogic;

  readonly quickActions = FAB_QUICK_ACTIONS;

  private readonly todayIso = (() => {
    const now = new Date();
    return formatCalendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
  })();
  private readonly currentWeek = getWeekSunday(this.todayIso);

  // Live HOUSEHOLD_SCOPE queries (DASH-01)
  private readonly mealPlanQuery = this.mealsService.getMealPlanQuery(this.currentWeek);
  private readonly choresQuery = this.choresService.getChoresQuery();
  private readonly billsQuery = this.billsService.getBillsQuery();

  constructor() {
    effect(() => {
      const hhId = this.household.activeHouseholdId();
      if (hhId && !this.listsService.activeListId()) {
        void this.listsService.resolveActiveListId(hhId);
      }
    });
  }

  // Computed live slices for category entities
  readonly meals = computed<DashboardMeal[]>(() => {
    const entries = this.mealPlanQuery.data()?.entries ?? [];
    return entries
      .filter((entry) => entry.plannedDate === this.todayIso)
      .map((entry) => ({
        id: entry.id,
        name: entry.recipeTitle ?? entry.customTitle ?? 'Planned meal',
        mealType: entry.mealType.charAt(0).toUpperCase() + entry.mealType.slice(1),
      }));
  });

  readonly chores = computed<DashboardChore[]>(() => {
    const urgent = [...this.choresService.overdueChores(), ...this.choresService.todayChores()];
    return urgent.map((chore) => ({
      id: chore.id,
      name: chore.name,
      dueText: chore.isOverdue ? 'Overdue' : 'Today',
      raw: chore,
    }));
  });

  readonly bills = computed<DashboardBill[]>(() => {
    const due = [...this.billsService.overdueBills(), ...this.billsService.upcomingBills()];
    return due.map((bill) => ({
      id: bill.id,
      name: bill.name,
      amount: bill.amountCents / 100,
      dueDate: bill.isOverdue ? 'Overdue' : `Due ${bill.currentOccurrenceDate}`,
    }));
  });

  readonly groceryItems = computed<DashboardGroceryItem[]>(() => {
    const detail = this.listsService.activeListQuery.data();
    if (!detail) return [];
    const items: DashboardGroceryItem[] = [];
    for (const group of detail.storeGroups) {
      for (const item of group.items) {
        if (item.status === 'needed') {
          items.push({
            id: item.id,
            name: item.itemName,
            store: group.merchantName ?? 'Anywhere',
            raw: item,
          });
        }
      }
    }
    return items;
  });

  // Expose query loading status for diagnostics / accessibility
  readonly isLoading = computed(
    () =>
      this.mealPlanQuery.isPending() ||
      this.choresQuery.isPending() ||
      this.billsQuery.isPending() ||
      this.listsService.activeListQuery.isPending(),
  );

  // Computed counts
  readonly mealsCount = computed(() => this.meals().length);
  readonly choresCount = computed(() => this.chores().length);
  readonly billsCount = computed(() => this.bills().length);
  readonly groceriesCount = computed(() => this.groceryItems().length);

  // Computed visible slices (capped at 3 items)
  readonly visibleMeals = computed(() => this.meals().slice(0, 3));
  readonly visibleChores = computed(() => this.chores().slice(0, 3));
  readonly visibleBills = computed(() => this.bills().slice(0, 3));
  readonly visibleGroceryItems = computed(() => this.groceryItems().slice(0, 3));

  ngOnInit(): void {
    this.isMobile.set(this.breakpointObserver.isMatched(COMPACT_BREAKPOINT));
    this.breakpointSub = this.breakpointObserver.observe(COMPACT_BREAKPOINT).subscribe((result) => {
      this.isMobile.set(result.matches);
    });
  }

  ngOnDestroy(): void {
    this.breakpointSub?.unsubscribe();
  }

  onCompleteChore(chore: DashboardChore): void {
    void this.choresService.completeChore(chore.raw);
  }

  onCheckoffItem(item: DashboardGroceryItem): void {
    const listId = this.listsService.activeListId();
    if (!listId) return;
    this.listsService.toggleItemBought(listId, item.raw);
  }

  onFabClick(): void {
    if (this.isMobile()) {
      this.bottomSheet.open(FabQuickActionsSheetComponent);
    }
  }

  async handleAction(action: FabQuickAction): Promise<void> {
    await this.router.navigate([action.route]);
  }
}
