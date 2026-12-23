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
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule, MatChipSelectionChange } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DealsService } from '../services/deals.service';
import { DealModalService } from '../services/deal-modal.service';
import { formatDateSafe } from '../components/flyer-card.component';
import { DealCardComponent } from '../components/deal-card.component';
import type { Deal, DealSort } from '@hestia/shared';

interface Unsubscribable {
  unsubscribe(): void;
}

export const FLYER_CATEGORIES = [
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
  selector: 'app-flyer-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatCardModule,
    MatProgressSpinnerModule,
    DealCardComponent,
  ],
  template: `
    <div class="flyer-detail-view">
      <div class="flyer-detail-canvas">
        <!-- Top App Bar Navigation Row (D-13) -->
        <header class="detail-header-nav">
          <button
            mat-icon-button
            class="back-button"
            (click)="goBack()"
            aria-label="Back to grocery deals"
          >
            <mat-icon svgIcon="arrow_back"></mat-icon>
          </button>
          <span class="nav-context-title">Weekly Circular</span>
        </header>

        <!-- Merchant Banner Header (D-13, UI-SPEC) -->
        <section class="flyer-merchant-banner">
          <div class="banner-avatar">
            @if (logoUrl() && !imgError()) {
              <img
                [src]="logoUrl()"
                [alt]="merchantName() + ' logo'"
                class="banner-logo-img"
                (error)="imgError.set(true)"
              />
            } @else {
              <span class="avatar-initial">{{ merchantInitial() }}</span>
            }
          </div>
          <div class="banner-details">
            <h2 class="merchant-display-title">{{ merchantName() }}</h2>
            <div class="banner-meta-row">
              <span class="validity-pill">{{ validToText() }}</span>
              <span class="deal-count-badge">{{ totalDealsCount() }} deals</span>
            </div>
          </div>
        </section>

        <!-- Horizontal Category Filter Chips (D-15) -->
        <div class="category-filters-container">
          <mat-chip-set class="flyer-category-chip-set" aria-label="Department category filter">
            @for (cat of categories; track cat) {
              <mat-chip-option
                [selected]="selectedCategory() === cat"
                (selectionChange)="onSelectCategory(cat, $event)"
                [attr.aria-label]="'Filter by category ' + cat"
              >
                {{ cat }}
              </mat-chip-option>
            }
          </mat-chip-set>
        </div>

        <!-- Deals Items Grid / Statuses -->
        @if (flyerItemsQuery.isLoading()) {
          <div class="loading-wrap">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
        } @else if (flyerItemsQuery.isError()) {
          <!-- Network Error State (UI-SPEC) -->
          <mat-card class="error-surface-card" appearance="outlined">
            <mat-card-header>
              <mat-icon mat-card-avatar svgIcon="error" class="error-icon"></mat-icon>
              <mat-card-title>Unable to load flyer items</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <p class="error-body">
                Unable to load flyer items: Failed to retrieve deals for this flyer. Check your
                internet connection and tap "Retry Connection".
              </p>
            </mat-card-content>
            <mat-card-actions>
              <button
                mat-flat-button
                color="primary"
                (click)="refetch()"
                aria-label="Retry loading flyer items"
              >
                Retry Connection
              </button>
            </mat-card-actions>
          </mat-card>
        } @else if (deals().length === 0) {
          <!-- Empty Category State (UI-SPEC) -->
          <mat-card class="empty-category-card" appearance="outlined">
            <h2 class="empty-headline">No deals in this category</h2>
            <p class="empty-copy">
              This flyer does not have any items listed under this category. Select "All" to browse
              all deals in this flyer.
            </p>
            <button mat-stroked-button (click)="resetCategory()" aria-label="Select All categories">
              Select All
            </button>
          </mat-card>
        } @else {
          <!-- Deals Grid Container (integrated with DealCard in Plan 03) -->
          <div class="deals-items-grid">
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
    </div>
  `,
  styles: `
    .flyer-detail-view {
      display: flex;
      justify-content: center;
      width: 100%;
      min-height: 100%;
      background-color: var(--mat-sys-surface, #fff8f6);
      color: var(--mat-sys-on-surface, #231a17);
    }

    .flyer-detail-canvas {
      width: 100%;
      max-width: 1200px;
      padding: 16px;
      box-sizing: border-box;
    }

    @media (min-width: 600px) {
      .flyer-detail-canvas {
        padding: 24px;
      }
    }

    .detail-header-nav {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .nav-context-title {
      font-size: 16px;
      font-weight: 500;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .flyer-merchant-banner {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 16px;
      margin-bottom: 24px;
    }

    .banner-avatar {
      width: 48px;
      height: 48px;
      min-width: 48px;
      border-radius: 50%;
      background-color: var(--mat-sys-primary-container, #ffdbcf);
      color: var(--mat-sys-on-primary-container, #3a0b00);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .banner-logo-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-initial {
      font-size: 20px;
      font-weight: 700;
    }

    .banner-details {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .merchant-display-title {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      line-height: 1.25;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .banner-meta-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }

    .validity-pill {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 500;
      background-color: var(--mat-sys-surface-container-high, #f4e6e2);
      color: var(--mat-sys-on-surface, #231a17);
    }

    .deal-count-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 500;
      background-color: var(--mat-sys-surface-container, #faece7);
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .category-filters-container {
      margin-bottom: 24px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }

    .flyer-category-chip-set {
      display: flex;
      flex-wrap: nowrap;
      gap: 8px;
    }

    .loading-wrap {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 200px;
    }

    .deals-items-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
    }

    @media (min-width: 600px) {
      .deals-items-grid {
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
      }
    }

    .deal-item-row {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 12px;
      padding: 16px;
    }

    .deal-title {
      font-size: 16px;
      font-weight: 500;
      margin-bottom: 6px;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .deal-price-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .sale-price {
      font-size: 16px;
      font-weight: 700;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .discount-badge {
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      background-color: var(--mat-sys-tertiary-container, #ffdeab);
      color: var(--mat-sys-on-tertiary-container, #271900);
    }

    /* Empty and Error states */
    .empty-category-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 16px;
      padding: 32px 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      margin: 24px auto;
      max-width: 520px;
    }

    .empty-headline {
      font-size: 20px;
      font-weight: 600;
      margin: 0 0 8px 0;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .empty-copy {
      font-size: 15px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface-variant, #53433e);
      margin: 0 0 20px 0;
      max-width: 440px;
    }

    .error-surface-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 16px;
      padding: 16px;
      margin: 24px auto;
      max-width: 520px;
    }

    .error-icon {
      color: var(--mat-sys-error, #ba1a1a);
    }

    .error-body {
      font-size: 15px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface-variant, #53433e);
      margin: 8px 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlyerDetailComponent implements OnInit, OnDestroy {
  readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  readonly dealsService = inject(DealsService);
  private readonly dealModalService = inject(DealModalService);

  readonly activeListQuery = this.dealsService.getActiveListQuery();

  readonly flyerId = signal<string>('');
  readonly selectedCategory = signal<string>('All');
  readonly sortOrder = signal<DealSort>('relevance');
  readonly currentPage = signal<number>(1);
  readonly imgError = signal<boolean>(false);

  readonly categories = FLYER_CATEGORIES;

  readonly categoryParam = computed(() => {
    const cat = this.selectedCategory();
    return cat === 'All' ? undefined : cat;
  });

  readonly flyersQuery = this.dealsService.getFlyersQuery('all');
  readonly flyerItemsQuery = this.dealsService.getFlyerItemsQuery(
    this.flyerId,
    this.categoryParam,
    this.sortOrder,
    this.currentPage,
  );

  readonly activeFlyer = computed(() => {
    const id = this.flyerId();
    return this.flyersQuery.data()?.flyers.find((f) => f.flyerId === id);
  });

  readonly merchantName = computed(() => {
    return (
      this.activeFlyer()?.merchantName ??
      this.flyerItemsQuery.data()?.deals[0]?.merchantName ??
      'Store Flyer Deals'
    );
  });

  readonly merchantInitial = computed(() => {
    return this.merchantName().charAt(0).toUpperCase();
  });

  readonly logoUrl = computed(() => {
    return this.activeFlyer()?.logoUrl ?? null;
  });

  readonly validToText = computed(() => {
    const vTo = this.activeFlyer()?.validTo ?? this.flyerItemsQuery.data()?.deals[0]?.validTo;
    return vTo ? `Valid until ${formatDateSafe(vTo)}` : 'Active circular';
  });

  readonly totalDealsCount = computed(() => {
    return this.flyerItemsQuery.data()?.total ?? this.activeFlyer()?.itemCount ?? 0;
  });

  readonly deals = computed(() => {
    return this.flyerItemsQuery.data()?.deals ?? [];
  });

  private paramSub?: Unsubscribable;

  ngOnInit(): void {
    this.paramSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.flyerId.set(id);
      }
    });
  }

  onSelectCategory(category: string, event: MatChipSelectionChange): void {
    if (event.isUserInput && event.selected) {
      this.selectedCategory.set(category);
      this.currentPage.set(1);
    }
  }

  resetCategory(): void {
    this.selectedCategory.set('All');
    this.currentPage.set(1);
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
    void this.flyerItemsQuery.refetch();
  }

  goBack(): void {
    void this.router.navigate(['/deals'], { queryParams: { tab: 'flyers' } });
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
  }
}
