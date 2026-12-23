import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
  type OnInit,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DealsService } from './services/deals.service';
import { FlyersCatalogComponent } from './components/flyers-catalog.component';
import { DealSearchComponent } from './components/deal-search.component';

interface Unsubscribable {
  unsubscribe(): void;
}

function formatRelativeTime(asOfDate: string | null | undefined): string {
  if (!asOfDate) return 'Updated recently';
  try {
    const diffMs = Date.now() - new Date(asOfDate).getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return 'Updated just now';
    if (diffHours === 1) return 'Updated 1h ago';
    return `Updated ${String(diffHours)}h ago`;
  } catch {
    return 'Updated recently';
  }
}

@Component({
  selector: 'app-deals',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTabsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    FlyersCatalogComponent,
    DealSearchComponent,
  ],
  template: `
    <div class="deals-view">
      <div class="deals-canvas">
        <!-- Top Bar Context Area (D-16, NAV-02) -->
        <header class="deals-header">
          <h2 class="deals-title">Grocery Deals & Flyers</h2>
          <div class="freshness-chip" [class.refreshing]="isRefreshing()" aria-live="polite">
            <mat-icon
              [svgIcon]="isRefreshing() ? 'sync' : 'schedule'"
              class="freshness-icon"
              [class.spin]="isRefreshing()"
            ></mat-icon>
            <span class="freshness-text">{{ freshnessLabel() }}</span>
          </div>
        </header>

        @if (!hasPostalCode()) {
          <!-- Postal Code Guidance Surface Card (D-16, UI-SPEC) -->
          <mat-card class="postal-guidance-card" appearance="outlined">
            <mat-card-header>
              <mat-icon mat-card-avatar svgIcon="home" class="postal-card-avatar"></mat-icon>
              <mat-card-title>Set Household Postal Code</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <p class="postal-guidance-body">
                Grocery deals and weekly circulars require a household postal code to find sales at
                nearby stores. Tap "Set Household Postal Code" to configure your location.
              </p>
            </mat-card-content>
            <mat-card-actions>
              <a
                mat-flat-button
                color="primary"
                routerLink="/settings"
                aria-label="Set household postal code in settings"
              >
                <mat-icon svgIcon="settings"></mat-icon>
                Set Household Postal Code
              </a>
            </mat-card-actions>
          </mat-card>
        } @else {
          <!-- MD3 Primary Tabs Container (D-01, D-02) -->
          <mat-tab-group
            class="deals-tab-group"
            [selectedIndex]="selectedTabIndex()"
            (selectedIndexChange)="onTabChange($event)"
            animationDuration="0ms"
          >
            <mat-tab label="Flyers">
              <div class="deals-tab-panel" id="flyers-panel">
                <app-flyers-catalog></app-flyers-catalog>
              </div>
            </mat-tab>
            <mat-tab label="Search Deals">
              <div class="deals-tab-panel" id="search-panel">
                <app-deal-search></app-deal-search>
              </div>
            </mat-tab>
          </mat-tab-group>
        }
      </div>
    </div>
  `,
  styles: `
    .deals-view {
      display: flex;
      justify-content: center;
      width: 100%;
      min-height: 100%;
      background-color: var(--mat-sys-surface, #fff8f6);
      color: var(--mat-sys-on-surface, #231a17);
    }

    .deals-canvas {
      width: 100%;
      max-width: 1200px;
      padding: 16px;
      box-sizing: border-box;
    }

    @media (min-width: 600px) {
      .deals-canvas {
        padding: 24px;
      }
    }

    .deals-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 16px;
    }

    .deals-title {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      line-height: 1.25;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .freshness-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 16px;
      font-size: 13px;
      font-weight: 500;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .freshness-icon {
      width: 16px;
      height: 16px;
      font-size: 16px;
    }

    .freshness-chip.refreshing {
      color: var(--mat-sys-primary, #8e4c32);
    }

    .spin {
      animation: spin-animation 1.5s linear infinite;
    }

    @keyframes spin-animation {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }

    .postal-guidance-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 16px;
      margin-top: 16px;
      padding: 8px;
    }

    .postal-card-avatar {
      background-color: var(--mat-sys-primary-container, #ffdbcf);
      color: var(--mat-sys-on-primary-container, #3a0b00);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }

    .postal-guidance-body {
      font-size: 15px;
      line-height: 1.5;
      margin: 8px 0;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .deals-tab-group {
      margin-top: 8px;
    }

    .deals-tab-panel {
      padding-top: 16px;
    }

    .tab-placeholder {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 160px;
      color: var(--mat-sys-outline, #85736e);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealsComponent implements OnInit, OnDestroy {
  readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  readonly dealsService = inject(DealsService);

  readonly selectedTabIndex = signal<number>(0);
  readonly householdQuery = this.dealsService.getHouseholdQuery();
  readonly flyersQuery = this.dealsService.getFlyersQuery('favorites');

  readonly householdPostalCode = computed(() => {
    return this.householdQuery.data()?.postalCode.trim() ?? '';
  });

  readonly hasPostalCode = computed(() => !!this.householdPostalCode());

  readonly freshnessLabel = computed(() => {
    const flyers = this.flyersQuery.data();
    if (flyers?.refreshing) {
      return 'Refreshing circulars...';
    }
    return formatRelativeTime(flyers?.asOf);
  });

  readonly isRefreshing = computed(() => !!this.flyersQuery.data()?.refreshing);

  private querySub?: Unsubscribable;

  ngOnInit(): void {
    this.querySub = this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab');
      if (tab === 'search') {
        this.selectedTabIndex.set(1);
      } else {
        this.selectedTabIndex.set(0);
      }
    });
  }

  onTabChange(index: number): void {
    this.selectedTabIndex.set(index);
    const tabParam = index === 1 ? 'search' : 'flyers';
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: tabParam },
      queryParamsHandling: 'merge',
    });
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }
}
