import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import type { Bill, BillPayment } from '@hestia/shared';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { BillsService, formatCents } from '../services/bills.service';
import { openBillFormDialog } from '../components/bill-form-dialog.component';

interface Unsubscribable {
  unsubscribe(): void;
}

export function formatRecurrenceLabel(bill: Bill): string {
  if (!bill.recurrenceUnit) return 'One-time';
  if (bill.recurrenceUnit === 'week' && bill.interval === 2) return 'Bi-weekly';
  if (bill.interval === 1) {
    switch (bill.recurrenceUnit) {
      case 'day':
        return 'Daily';
      case 'week':
        return 'Weekly';
      case 'month':
        return 'Monthly';
      case 'year':
        return 'Annual';
    }
  }
  return `Every ${String(bill.interval)} ${bill.recurrenceUnit}s`;
}

export function sortPaymentsNewestFirst(payments: readonly BillPayment[]): BillPayment[] {
  return [...payments].sort((a, b) => {
    const dateA = a.paidDate ?? a.occurrenceDate;
    const dateB = b.paidDate ?? b.occurrenceDate;
    const cmp = dateB.localeCompare(dateA);
    if (cmp !== 0) return cmp;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

@Component({
  selector: 'app-bill-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatDialogModule,
    MatIconModule,
    MatListModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="bill-detail-view">
      <div class="bill-detail-canvas">
        <header class="detail-header-nav">
          <button mat-icon-button type="button" (click)="goBack()" aria-label="Back to bills">
            <mat-icon svgIcon="arrow_back"></mat-icon>
          </button>
          <span class="nav-context-title">Bills &amp; Subscriptions</span>
        </header>

        @if (detailQuery.isLoading()) {
          <div class="loading-wrap">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
        } @else if (detailQuery.isError()) {
          <mat-card class="error-surface-card" appearance="outlined">
            <mat-card-header>
              <mat-icon mat-card-avatar svgIcon="error" class="error-icon"></mat-icon>
              <mat-card-title>Unable to load bill details</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <p class="error-body">
                Unable to load bills: Could not retrieve bill details. Check your connection and tap
                "Retry Connection".
              </p>
            </mat-card-content>
            <mat-card-actions>
              <button mat-flat-button color="primary" type="button" (click)="detailQuery.refetch()">
                Retry Connection
              </button>
            </mat-card-actions>
          </mat-card>
        } @else if (bill()) {
          @if (bill(); as b) {
            <mat-card class="overview-card" appearance="outlined">
              <mat-card-content class="overview-content">
                <div class="overview-top">
                  <div class="overview-title-group">
                    <h2 class="overview-title">{{ b.name }}</h2>
                    <div class="overview-badges">
                      <mat-chip>{{ recurrenceLabel() }}</mat-chip>
                      @if (b.autopay) {
                        <mat-chip>Autopay On</mat-chip>
                      }
                      @if (b.isOverdue) {
                        <mat-chip class="overdue-chip">OVERDUE</mat-chip>
                      }
                    </div>
                  </div>
                  <div class="overview-amount">{{ formatAmount(b.amountCents) }}</div>
                </div>

                <div class="overview-meta-grid">
                  <div class="meta-item">
                    <span class="meta-label">Next Due Date</span>
                    <span class="meta-value">{{ b.currentOccurrenceDate }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">Anchor Date</span>
                    <span class="meta-value">{{ b.anchorDate }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">Reminder Schedule</span>
                    <span class="meta-value">{{ b.reminderDaysBefore }} days before</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">Autopay</span>
                    <span class="meta-value">{{ b.autopay ? 'Autopay' : 'Manual' }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">Visibility</span>
                    <span class="meta-value">{{
                      b.visibility === 'household' ? 'Household' : 'Personal'
                    }}</span>
                  </div>
                </div>
              </mat-card-content>

              <mat-card-actions class="overview-actions">
                <button
                  mat-flat-button
                  color="primary"
                  type="button"
                  (click)="onMarkPaid(b)"
                  [disabled]="billsService.isPaying(b.id)"
                >
                  Mark Paid
                </button>
                <button mat-button type="button" (click)="onEditBill(b)">Edit Bill</button>
                <button mat-button color="warn" type="button" (click)="onDeleteBill(b)">
                  Delete Bill
                </button>
              </mat-card-actions>
            </mat-card>

            <section class="payment-history-section">
              <h3 class="section-heading">Payment History</h3>

              @if (sortedPayments().length === 0) {
                <mat-card class="empty-history-card" appearance="outlined">
                  <mat-card-content class="empty-history-content">
                    <mat-icon svgIcon="receipt_long" class="empty-icon"></mat-icon>
                    <h4 class="empty-title">No payments recorded yet</h4>
                    <p class="empty-body">
                      Past payment records will appear here chronologically once bills are marked as
                      paid.
                    </p>
                  </mat-card-content>
                </mat-card>
              } @else {
                <mat-card class="history-list-card" appearance="outlined">
                  <mat-list>
                    @for (payment of sortedPayments(); track payment.id) {
                      <mat-list-item class="payment-row">
                        <mat-icon
                          matListItemIcon
                          svgIcon="check_circle"
                          class="payment-check-icon"
                        ></mat-icon>
                        <span matListItemTitle class="payment-date">
                          {{ payment.paidDate ?? payment.occurrenceDate }}
                        </span>
                        <span matListItemLine class="payment-meta">
                          {{ payment.isAuto ? 'Autopay' : 'Manual' }} ·
                          {{ payment.recordedBy ? 'Household member' : 'System' }}
                        </span>
                        <span matListItemMeta class="payment-amount">
                          {{ formatAmount(payment.amountPaidCents ?? b.amountCents) }}
                        </span>
                      </mat-list-item>
                    }
                  </mat-list>
                </mat-card>
              }
            </section>
          }
        }
      </div>
    </div>
  `,
  styles: `
    .bill-detail-view {
      min-height: 100%;
      background-color: var(--mat-sys-surface);
    }

    .bill-detail-canvas {
      max-width: 1200px;
      margin: 0 auto;
      padding: 16px 24px 64px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .detail-header-nav {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .nav-context-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant);
    }

    .loading-wrap {
      display: flex;
      justify-content: center;
      padding: 48px 0;
    }

    .overview-card {
      background-color: var(--mat-sys-surface-container-low);
    }

    .overview-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding-top: 8px;
    }

    .overview-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      flex-wrap: wrap;
    }

    .overview-title-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .overview-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .overview-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .overdue-chip {
      --mat-chip-elevated-container-color: var(--mat-sys-error-container);
      --mat-chip-label-text-color: var(--mat-sys-on-error-container);
    }

    .overview-amount {
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .overview-meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 16px;
    }

    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .meta-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant);
    }

    .meta-value {
      font-size: 16px;
      color: var(--mat-sys-on-surface);
    }

    .overview-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 8px 16px 16px;
    }

    .section-heading {
      margin: 0 0 16px;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .empty-history-card,
    .history-list-card {
      background-color: var(--mat-sys-surface-container-low);
    }

    .empty-history-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 32px 16px;
      gap: 8px;
    }

    .empty-icon {
      color: var(--mat-sys-on-surface-variant);
    }

    .empty-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }

    .empty-body {
      margin: 0;
      max-width: 480px;
      font-size: 16px;
      color: var(--mat-sys-on-surface-variant);
    }

    .payment-check-icon {
      color: var(--mat-sys-primary);
    }

    .payment-amount {
      font-size: 16px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillDetailComponent implements OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly snackbar = inject(SnackbarService);
  readonly billsService = inject(BillsService);

  private readonly bpSub: Unsubscribable;
  private readonly paramSub: Unsubscribable;

  private readonly isMobile = signal(false);
  readonly billId = signal<string | null>(this.route.snapshot.paramMap.get('id'));

  readonly detailQuery = this.billsService.getBillDetailQuery(this.billId);
  readonly bill = computed(() => this.detailQuery.data() ?? null);
  readonly recurrenceLabel = computed(() => {
    const b = this.bill();
    return b ? formatRecurrenceLabel(b) : '';
  });
  readonly sortedPayments = computed(() => {
    const b = this.bill();
    return b ? sortPaymentsNewestFirst(b.payments) : [];
  });

  constructor() {
    this.bpSub = this.breakpointObserver.observe('(max-width: 599.98px)').subscribe((res) => {
      this.isMobile.set(res.matches);
    });
    this.paramSub = this.route.paramMap.subscribe((params) => {
      this.billId.set(params.get('id'));
    });
  }

  ngOnDestroy(): void {
    this.bpSub.unsubscribe();
    this.paramSub.unsubscribe();
  }

  formatAmount(cents: number): string {
    return formatCents(cents);
  }

  goBack(): void {
    void this.router.navigate(['/bills']);
  }

  async onMarkPaid(bill: Bill): Promise<void> {
    try {
      await this.billsService.markBillPaid(bill);
    } catch {
      this.snackbar.show('Failed to mark bill as paid.');
    }
  }

  onEditBill(bill: Bill): void {
    const ref = openBillFormDialog(this.dialog, this.isMobile(), { bill });
    ref.afterClosed().subscribe((result) => {
      if (result?.action === 'edit') {
        void this.billsService.updateBill(result.billId, result.data).catch(() => {
          this.snackbar.show('Failed to update bill.');
        });
      }
    });
  }

  async onDeleteBill(bill: Bill): Promise<void> {
    try {
      await this.billsService.deleteBill(bill.id);
      await this.router.navigate(['/bills']);
    } catch {
      this.snackbar.show('Failed to delete bill.');
    }
  }
}
