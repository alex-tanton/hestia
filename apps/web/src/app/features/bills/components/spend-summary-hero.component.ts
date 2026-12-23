import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { formatCents } from '../services/bills.service';

@Component({
  selector: 'app-spend-summary-hero',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatProgressBarModule],
  template: `
    <mat-card class="spend-hero-card" appearance="outlined">
      @if (_isLoading()) {
        <mat-progress-bar mode="indeterminate" aria-label="Recalculating spend summary" />
      }
      <mat-card-content class="spend-hero-content">
        <div class="hero-col-left">
          <span class="hero-label">Monthly Recurring Spend</span>
          <div class="hero-display-value">{{ formattedMonthlyTotal() }} /mo</div>
        </div>
        <div class="hero-col-right">
          <span class="hero-label">Upcoming Due</span>
          <div class="hero-upcoming-value">{{ upcomingSummaryText() }}</div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    .spend-hero-card {
      background-color: var(--mat-sys-surface-container-low);
      overflow: hidden;
      margin-bottom: 16px;
    }

    .spend-hero-content {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      padding: 24px;
    }

    .hero-col-left,
    .hero-col-right {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .hero-label {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant);
    }

    .hero-display-value {
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .hero-upcoming-value {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpendSummaryHeroComponent {
  private readonly _monthlyRecurringTotal = signal(0);
  private readonly _upcomingDueTotal = signal(0);
  private readonly _upcomingCount = signal(0);
  readonly _isLoading = signal(false);

  @Input() set monthlyRecurringTotal(value: number) {
    this._monthlyRecurringTotal.set(value);
  }

  @Input() set upcomingDueTotal(value: number) {
    this._upcomingDueTotal.set(value);
  }

  @Input() set upcomingCount(value: number) {
    this._upcomingCount.set(value);
  }

  @Input() set isLoading(value: boolean) {
    this._isLoading.set(value);
  }

  readonly formattedMonthlyTotal = computed(() => formatCents(this._monthlyRecurringTotal()));

  readonly upcomingSummaryText = computed(() => {
    const amount = formatCents(this._upcomingDueTotal());
    const count = this._upcomingCount();
    const noun = count === 1 ? 'bill' : 'bills';
    return `${amount} due soon across ${String(count)} ${noun}`;
  });
}
