import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
  type OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatChipsModule, MatChipSelectionChange } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DealsService } from '../services/deals.service';
import { FlyerCardComponent } from './flyer-card.component';
import type { DealScope, Flyer } from '@hestia/shared';

@Component({
  selector: 'app-flyers-catalog',
  standalone: true,
  imports: [
    CommonModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    FlyerCardComponent,
  ],
  template: `
    <div class="flyers-catalog">
      <!-- Store Scope Filter Chips (D-14) -->
      <div class="scope-controls-row">
        <mat-chip-listbox class="scope-chip-set" aria-label="Store scope filter">
          <mat-chip-option
            [selected]="scope() === 'favorites'"
            (selectionChange)="onScopeChange('favorites', $event)"
          >
            Favorite Stores
          </mat-chip-option>
          <mat-chip-option
            [selected]="scope() === 'all'"
            (selectionChange)="onScopeChange('all', $event)"
          >
            All Stores
          </mat-chip-option>
        </mat-chip-listbox>
      </div>

      <!-- Loading State: 3 Skeleton Cards (UI-SPEC) -->
      @if (flyersQuery.isLoading()) {
        <div class="flyers-grid">
          @for (skeleton of [1, 2, 3]; track skeleton) {
            <div class="skeleton-flyer-card">
              <div class="skeleton-header">
                <div class="skeleton-avatar"></div>
                <div class="skeleton-text-group">
                  <div class="skeleton-line title"></div>
                  <div class="skeleton-line subtitle"></div>
                </div>
              </div>
              <div class="skeleton-badge"></div>
              <div class="skeleton-btn"></div>
            </div>
          }
        </div>
      } @else if (flyersQuery.isError()) {
        <!-- Error State (UI-SPEC) -->
        <mat-card class="error-surface-card" appearance="outlined">
          <mat-card-header>
            <mat-icon mat-card-avatar svgIcon="error" class="error-icon"></mat-icon>
            <mat-card-title>Unable to load flyers</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p class="error-body">
              Unable to load flyers: Could not retrieve weekly store flyers. Check your connection
              and tap "Retry Connection".
            </p>
          </mat-card-content>
          <mat-card-actions>
            <button
              mat-flat-button
              color="primary"
              (click)="refetch()"
              aria-label="Retry loading weekly flyers"
            >
              Retry Connection
            </button>
          </mat-card-actions>
        </mat-card>
      } @else if (flyers().length === 0) {
        <!-- Empty State (UI-SPEC) -->
        <mat-card class="empty-surface-card" appearance="outlined">
          <div class="empty-icon-wrap">
            <mat-icon svgIcon="receipt_long" class="empty-icon"></mat-icon>
          </div>
          <h2 class="empty-headline">No active flyers found</h2>
          <p class="empty-copy">
            No weekly grocery flyers are currently published for your area. Tap "Refresh Deals" to
            check for new circulars or verify your household postal code.
          </p>
          <button
            mat-flat-button
            color="primary"
            (click)="refetch()"
            aria-label="Refresh deals to check for new flyers"
          >
            Refresh Deals
          </button>
        </mat-card>
      } @else {
        <!-- Populated Grid (D-14) -->
        <div class="flyers-grid">
          @for (flyer of flyers(); track flyer.flyerId) {
            <app-flyer-card [flyer]="flyer" (browse)="onBrowseFlyer($event)"></app-flyer-card>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .flyers-catalog {
      width: 100%;
    }

    .scope-controls-row {
      margin-bottom: 20px;
    }

    .scope-chip-set {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .flyers-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
    }

    @media (min-width: 600px) {
      .flyers-grid {
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 20px;
      }
    }

    /* Skeleton Loading Cards */
    .skeleton-flyer-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 16px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .skeleton-header {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .skeleton-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(90deg, #f0e0db 25%, #fcefe9 50%, #f0e0db 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
    }

    .skeleton-text-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }

    .skeleton-line {
      height: 14px;
      border-radius: 4px;
      background: linear-gradient(90deg, #f0e0db 25%, #fcefe9 50%, #f0e0db 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
    }

    .skeleton-line.title {
      width: 70%;
      height: 18px;
    }

    .skeleton-line.subtitle {
      width: 45%;
    }

    .skeleton-badge {
      width: 80px;
      height: 24px;
      border-radius: 8px;
      background: linear-gradient(90deg, #f0e0db 25%, #fcefe9 50%, #f0e0db 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
    }

    .skeleton-btn {
      height: 36px;
      border-radius: 18px;
      background: linear-gradient(90deg, #f0e0db 25%, #fcefe9 50%, #f0e0db 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
      margin-top: 8px;
    }

    @keyframes skeleton-loading {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }

    /* Empty and Error Cards */
    .empty-surface-card {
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

    .empty-icon-wrap {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background-color: var(--mat-sys-surface-container, #faece7);
      color: var(--mat-sys-primary, #8e4c32);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
    }

    .empty-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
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
export class FlyersCatalogComponent implements OnInit {
  private readonly dealsService = inject(DealsService);
  private readonly router = inject(Router);

  readonly scope = signal<DealScope>('favorites');
  readonly flyersQuery = this.dealsService.getFlyersQuery(this.scope);

  readonly flyers = computed<Flyer[]>(() => this.flyersQuery.data()?.flyers ?? []);

  ngOnInit(): void {
    // Component initialized
  }

  onScopeChange(selectedScope: DealScope, event: MatChipSelectionChange): void {
    if (event.isUserInput && event.selected) {
      this.scope.set(selectedScope);
    }
  }

  refetch(): void {
    void this.flyersQuery.refetch();
  }

  onBrowseFlyer(flyer: Flyer): void {
    void this.router.navigate(['/deals/flyers', flyer.flyerId]);
  }
}
