import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule, type MatChipSelectionChange } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCardModule } from '@angular/material/card';
import { DealsService } from '../services/deals.service';
import { DealModalService } from '../services/deal-modal.service';
import { DealCardComponent } from './deal-card.component';
import type { Deal, DealScope, DealSort } from '@hestia/shared';

const SEARCH_CATEGORIES = [
  'All',
  'Produce',
  'Meat & Seafood',
  'Dairy & Eggs',
  'Pantry',
  'Bakery',
  'Frozen',
  'Beverages',
] as const;

@Component({
  selector: 'app-deal-search',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatProgressBarModule,
    MatCardModule,
    DealCardComponent,
  ],
  template: `
    <div class="deal-search-container">
      <!-- Embedded Persistent Search Bar (DEAL-02, D-03) -->
      <div class="search-bar-row">
        <mat-form-field appearance="outline" class="search-input-field">
          <mat-icon matPrefix svgIcon="search" class="search-prefix-icon"></mat-icon>
          <input
            matInput
            type="text"
            [value]="rawInputValue()"
            (input)="onInputChange($any($event.target).value)"
            placeholder="Search deals across stores..."
            aria-label="Search deals across stores"
          />
          @if (rawInputValue().length > 0) {
            <button
              mat-icon-button
              matSuffix
              (click)="onClearSearch()"
              aria-label="Clear deal search query"
              class="clear-button"
            >
              <mat-icon svgIcon="close"></mat-icon>
            </button>
          }
        </mat-form-field>
      </div>

      <!-- Indeterminate Progress Indicator (UI-SPEC loading) -->
      @if (searchQuery.isFetching() || searchQuery.isLoading()) {
        <mat-progress-bar mode="indeterminate" class="search-progress-bar"></mat-progress-bar>
      }

      <!-- Filter Controls Row (DEAL-02, D-04) -->
      <div class="filter-controls-row">
        <div class="chips-scroll-container">
          <mat-chip-listbox [multiple]="true" class="search-chip-set" aria-label="Deal filters">
            <!-- Store Scope Chips -->
            <mat-chip-option
              [selected]="scope() === 'favorites'"
              (selectionChange)="onScopeChange('favorites', $event)"
            >
              Favorites
            </mat-chip-option>
            <mat-chip-option
              [selected]="scope() === 'all'"
              (selectionChange)="onScopeChange('all', $event)"
            >
              All Stores
            </mat-chip-option>

            <!-- Category Chips -->
            @for (cat of categories; track cat) {
              <mat-chip-option
                [selected]="selectedCategory() === cat"
                (selectionChange)="onCategoryChange(cat, $event)"
              >
                {{ cat }}
              </mat-chip-option>
            }
          </mat-chip-listbox>
        </div>

        <!-- Tune Button with Active Filters Badge (D-04) -->
        <button
          mat-icon-button
          (click)="openFilterModal()"
          class="tune-button"
          [matBadge]="activeFilterCount() > 0 ? activeFilterCount() : null"
          matBadgeColor="primary"
          aria-label="Open deal filter and sort options"
        >
          <mat-icon svgIcon="tune"></mat-icon>
        </button>
      </div>

      <!-- Search Results Area -->
      @if (debouncedQuery().trim().length === 0) {
        <!-- Guidance Landing Card before user types -->
        <mat-card class="search-guidance-card" appearance="outlined">
          <mat-card-header>
            <mat-icon mat-card-avatar svgIcon="search" class="guidance-icon"></mat-icon>
            <mat-card-title>Search Grocery Sales</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p class="guidance-body">
              Type an item name (e.g., "apples", "milk", "chicken") to find weekly flyer discounts
              at nearby grocery stores.
            </p>
          </mat-card-content>
        </mat-card>
      } @else if (searchQuery.isLoading()) {
        <!-- Skeleton Placeholders (UI-SPEC) -->
        <div class="deals-results-grid">
          @for (skeleton of [1, 2, 3, 4]; track skeleton) {
            <div class="skeleton-deal-card">
              <div class="skeleton-thumb"></div>
              <div class="skeleton-body">
                <div class="skeleton-line store"></div>
                <div class="skeleton-line title"></div>
                <div class="skeleton-line price"></div>
              </div>
            </div>
          }
        </div>
      } @else if (searchQuery.isError()) {
        <!-- Error State Card (UI-SPEC) -->
        <mat-card class="error-surface-card" appearance="outlined">
          <mat-card-header>
            <mat-icon mat-card-avatar svgIcon="error" class="error-icon"></mat-icon>
            <mat-card-title>Unable to find deals</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p class="error-body">
              Could not retrieve deals matching your search. Check your connection and tap "Retry
              Connection".
            </p>
          </mat-card-content>
          <mat-card-actions>
            <button
              mat-flat-button
              color="primary"
              (click)="refetch()"
              aria-label="Retry loading deal search results"
            >
              Retry Connection
            </button>
          </mat-card-actions>
        </mat-card>
      } @else if (deals().length === 0) {
        <!-- Empty State Card (UI-SPEC copywriting) -->
        <mat-card class="empty-surface-card" appearance="outlined">
          <mat-card-header>
            <mat-icon mat-card-avatar svgIcon="search" class="empty-icon"></mat-icon>
            <mat-card-title class="empty-headline">No grocery deals found</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p class="empty-body">
              No sales matched "{{ debouncedQuery() }}". Try searching for a different item or
              switching to "All Stores".
            </p>
          </mat-card-content>
        </mat-card>
      } @else {
        <!-- Populated Deal Cards Grid (DEAL-03, D-05) -->
        <div class="deals-results-grid">
          @for (deal of deals(); track deal.id) {
            <app-deal-card
              [deal]="deal"
              [added]="isDealAdded(deal)"
              (toggleAdd)="onToggleDeal(deal)"
              (inspect)="onInspectDeal(deal)"
            ></app-deal-card>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .deal-search-container {
      display: flex;
      flex-direction: column;
      width: 100%;
    }

    .search-bar-row {
      width: 100%;
      margin-bottom: 8px;
    }

    .search-input-field {
      width: 100%;
    }

    .search-prefix-icon {
      color: var(--mat-sys-outline, #85736e);
      margin-right: 8px;
    }

    .clear-button {
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .search-progress-bar {
      margin-top: -12px;
      margin-bottom: 12px;
      height: 4px;
    }

    .filter-controls-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 20px;
    }

    .chips-scroll-container {
      display: flex;
      overflow-x: auto;
      flex: 1;
      padding-bottom: 4px;
      scrollbar-width: none;
    }

    .chips-scroll-container::-webkit-scrollbar {
      display: none;
    }

    .search-chip-set {
      display: flex;
      flex-wrap: nowrap;
      gap: 8px;
    }

    .tune-button {
      flex-shrink: 0;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    /* Results Grid */
    .deals-results-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
    }

    @media (min-width: 600px) {
      .deals-results-grid {
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
      }
    }

    /* Skeleton Loading Cards */
    .skeleton-deal-card {
      display: flex;
      gap: 16px;
      padding: 16px;
      border-radius: 16px;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      box-sizing: border-box;
      min-height: 88px;
    }

    .skeleton-thumb {
      width: 72px;
      height: 72px;
      border-radius: 12px;
      background: linear-gradient(90deg, #f0e0db 25%, #fcefe9 50%, #f0e0db 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
      flex-shrink: 0;
    }

    .skeleton-body {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
      justify-content: center;
    }

    .skeleton-line {
      height: 12px;
      border-radius: 4px;
      background: linear-gradient(90deg, #f0e0db 25%, #fcefe9 50%, #f0e0db 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
    }

    .skeleton-line.store {
      width: 30%;
    }

    .skeleton-line.title {
      width: 75%;
      height: 16px;
    }

    .skeleton-line.price {
      width: 45%;
    }

    @keyframes skeleton-loading {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }

    /* Guidance, Empty, Error Cards */
    .search-guidance-card,
    .empty-surface-card,
    .error-surface-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 16px;
      padding: 16px;
      margin: 24px auto;
      max-width: 520px;
      text-align: center;
    }

    .guidance-icon,
    .empty-icon {
      color: var(--mat-sys-primary, #9c4123);
    }

    .error-icon {
      color: var(--mat-sys-error, #ba1a1a);
    }

    .guidance-body,
    .empty-body,
    .error-body {
      font-size: 15px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface-variant, #53433e);
      margin: 8px 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealSearchComponent implements OnDestroy {
  private readonly dealsService = inject(DealsService);
  private readonly dealModalService = inject(DealModalService);

  readonly categories = SEARCH_CATEGORIES;

  readonly rawInputValue = signal<string>('');
  readonly debouncedQuery = signal<string>('');
  readonly scope = signal<DealScope>('favorites');
  readonly selectedCategory = signal<string>('All');
  readonly sort = signal<DealSort>('relevance');
  readonly minPrice = signal<number | null>(null);
  readonly maxPrice = signal<number | null>(null);

  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  readonly minPriceCents = computed(() => {
    const min = this.minPrice();
    return min !== null ? Math.round(min * 100) : undefined;
  });

  readonly maxPriceCents = computed(() => {
    const max = this.maxPrice();
    return max !== null ? Math.round(max * 100) : undefined;
  });

  readonly activeFilterCount = computed(() => {
    let count = 0;
    if (this.sort() !== 'relevance') count++;
    if (this.minPrice() !== null) count++;
    if (this.maxPrice() !== null) count++;
    return count;
  });

  readonly activeListQuery = this.dealsService.getActiveListQuery();

  readonly searchQuery = this.dealsService.getDealSearchQuery(
    this.debouncedQuery,
    this.scope,
    this.selectedCategory,
    this.sort,
    this.minPriceCents,
    this.maxPriceCents,
  );

  readonly deals = computed<Deal[]>(() => this.searchQuery.data()?.deals ?? []);

  ngOnDestroy(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
  }

  onInputChange(val: string): void {
    this.rawInputValue.set(val);
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      this.debouncedQuery.set(val.trim());
    }, 300);
  }

  onClearSearch(): void {
    this.rawInputValue.set('');
    this.debouncedQuery.set('');
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
  }

  onScopeChange(selectedScope: DealScope, event: MatChipSelectionChange): void {
    if (event.isUserInput && event.selected) {
      this.scope.set(selectedScope);
    }
  }

  onCategoryChange(cat: string, event: MatChipSelectionChange): void {
    if (event.isUserInput && event.selected) {
      this.selectedCategory.set(cat);
    }
  }

  openFilterModal(): void {
    const sub = this.dealModalService.openFilterDialog({
      sort: this.sort(),
      scope: this.scope(),
      minPrice: this.minPrice(),
      maxPrice: this.maxPrice(),
    });
    sub.subscribe((result) => {
      if (!result) return;
      if (result.action === 'reset') {
        this.sort.set('relevance');
        this.scope.set('favorites');
        this.minPrice.set(null);
        this.maxPrice.set(null);
      } else {
        this.sort.set(result.sort);
        this.scope.set(result.scope);
        this.minPrice.set(result.minPrice);
        this.maxPrice.set(result.maxPrice);
      }
    });
  }

  isDealAdded(deal: Deal): boolean {
    return this.dealsService.isDealOnActiveList(deal, this.activeListQuery.data());
  }

  onToggleDeal(deal: Deal): void {
    void this.dealsService.toggleDealOnActiveList(deal);
  }

  onInspectDeal(deal: Deal): void {
    const isAdded = this.isDealAdded(deal);
    const sub = this.dealModalService.openDealDetails({ deal, isAdded });
    sub.subscribe((result) => {
      if (!result || result.action === 'dismiss') return;
      if ((result.action === 'add' && !isAdded) || (result.action === 'remove' && isAdded)) {
        void this.dealsService.toggleDealOnActiveList(deal);
      }
    });
  }

  refetch(): void {
    void this.searchQuery.refetch();
  }
}
