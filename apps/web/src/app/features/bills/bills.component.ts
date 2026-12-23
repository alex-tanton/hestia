import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import type { Bill } from '@hestia/shared';
import type { IconName } from '../../core/icons/icons';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { BillsService, formatCents, parseDollarsToCents } from './services/bills.service';
import { SpendSummaryHeroComponent } from './components/spend-summary-hero.component';
import { openBillFormDialog } from './components/bill-form-dialog.component';
import { formatRecurrenceLabel } from './bill-detail/bill-detail.component';

interface Unsubscribable {
  unsubscribe(): void;
}

export interface CustomPaymentDialogData {
  bill: Bill;
}

export interface CustomPaymentDialogResult {
  amountDollars: string;
  paidDate?: string;
}

function getTodayCalendarDate(): string {
  const now = new Date();
  const y = String(now.getFullYear()).padStart(4, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Component({
  selector: 'app-custom-payment-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Record Custom Payment</h2>
    <mat-dialog-content>
      <p class="dialog-subtitle">{{ data.bill.name }}</p>
      <form (submit)="$event.preventDefault(); onSubmit()" class="custom-payment-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Amount Paid</mat-label>
          <span matTextPrefix>$&nbsp;</span>
          <input
            matInput
            type="number"
            step="0.01"
            min="0"
            [value]="amountDollars()"
            (input)="onAmountInput($event)"
          />
          @if (amountError()) {
            <mat-error>{{ amountError() }}</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Paid Date</mat-label>
          <input matInput type="date" [value]="paidDate()" (input)="onPaidDateInput($event)" />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="dialogRef.close()">Cancel Payment</button>
      <button
        mat-flat-button
        color="primary"
        type="button"
        [disabled]="amountDollars().trim().length === 0"
        (click)="onSubmit()"
      >
        Record Custom Payment
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .dialog-subtitle {
      margin: 0 0 16px;
      color: var(--mat-sys-on-surface-variant);
    }
    .custom-payment-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 4px;
    }
    .full-width {
      width: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomPaymentDialogComponent {
  readonly data = inject<CustomPaymentDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(
    MatDialogRef<CustomPaymentDialogComponent, CustomPaymentDialogResult>,
  );

  readonly amountDollars = signal<string>((this.data.bill.amountCents / 100).toFixed(2));
  readonly paidDate = signal<string>(getTodayCalendarDate());
  readonly amountError = signal<string | null>(null);

  onAmountInput(event: Event): void {
    this.amountDollars.set((event.target as HTMLInputElement).value);
    this.amountError.set(null);
  }

  onPaidDateInput(event: Event): void {
    this.paidDate.set((event.target as HTMLInputElement).value);
  }

  onSubmit(): void {
    const rawAmount = this.amountDollars();
    try {
      parseDollarsToCents(rawAmount);
      this.amountError.set(null);
    } catch {
      this.amountError.set('Enter a valid non-negative dollar amount.');
      return;
    }

    const dateVal = this.paidDate().trim();
    this.dialogRef.close({
      amountDollars: rawAmount,
      ...(dateVal ? { paidDate: dateVal } : {}),
    });
  }
}

@Component({
  selector: 'app-bills',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatDialogModule,
    MatIconModule,
    MatListModule,
    MatMenuModule,
    SpendSummaryHeroComponent,
  ],
  template: `
    <div class="bills-view">
      <div class="bills-canvas">
        <div class="bills-action-bar">
          <h2 class="bills-subtitle">Recurring bills &amp; subscriptions</h2>
          <button mat-flat-button color="primary" type="button" (click)="onCreateBill()">
            + Record Bill
          </button>
        </div>

        <app-spend-summary-hero
          [monthlyRecurringTotal]="billsService.monthlyRecurringTotal()"
          [upcomingDueTotal]="billsService.upcomingDueTotal()"
          [upcomingCount]="billsService.upcomingBills().length"
          [isLoading]="billsQuery.isFetching()"
        />

        @if (billsQuery.isLoading()) {
          <div class="skeleton-list" aria-label="Loading bills">
            @for (item of [1, 2, 3]; track item) {
              <mat-card class="skeleton-card" appearance="outlined">
                <div class="skeleton-bar skeleton-title"></div>
                <div class="skeleton-bar skeleton-meta"></div>
              </mat-card>
            }
          </div>
        } @else if (billsQuery.isError()) {
          <mat-card class="error-surface-card" appearance="outlined">
            <mat-card-header>
              <mat-icon mat-card-avatar svgIcon="error" class="error-icon"></mat-icon>
              <mat-card-title>Unable to load bills</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <p class="error-body">
                Unable to load bills: Could not retrieve bills and subscriptions. Check your
                connection and tap "Retry Connection".
              </p>
            </mat-card-content>
            <mat-card-actions>
              <button mat-flat-button color="primary" type="button" (click)="billsQuery.refetch()">
                Retry Connection
              </button>
            </mat-card-actions>
          </mat-card>
        } @else if (isEmpty()) {
          <mat-card class="empty-bills-card" appearance="outlined">
            <mat-card-content class="empty-bills-content">
              <mat-icon svgIcon="receipt_long" class="empty-icon"></mat-icon>
              <h3 class="empty-title">No upcoming bills or subscriptions</h3>
              <p class="empty-body">
                All household bills and recurring subscriptions are settled. Tap "Record Bill" to
                add scheduled utilities, rent, or digital subscriptions.
              </p>
              <button mat-flat-button color="primary" type="button" (click)="onCreateBill()">
                Record Bill
              </button>
            </mat-card-content>
          </mat-card>
        } @else {
          @if (overdueBills().length > 0) {
            <section class="bill-section overdue-section" aria-label="Overdue bills">
              <div class="section-header">
                <h2 class="section-title">Overdue</h2>
                <span class="overdue-badge">{{ overdueBills().length }} OVERDUE</span>
              </div>
              <mat-card class="overdue-card" appearance="outlined">
                <mat-list>
                  @for (bill of overdueBills(); track bill.id) {
                    <ng-container
                      [ngTemplateOutlet]="billRowTemplate"
                      [ngTemplateOutletContext]="{ $implicit: bill }"
                    />
                  }
                </mat-list>
              </mat-card>
            </section>
          }

          @if (upcomingBills().length > 0) {
            <section class="bill-section" aria-label="Upcoming bills">
              <div class="section-header">
                <h2 class="section-title">Upcoming / Due Soon</h2>
              </div>
              <mat-card class="section-card" appearance="outlined">
                <mat-list>
                  @for (bill of upcomingBills(); track bill.id) {
                    <ng-container
                      [ngTemplateOutlet]="billRowTemplate"
                      [ngTemplateOutletContext]="{ $implicit: bill }"
                    />
                  }
                </mat-list>
              </mat-card>
            </section>
          }

          @if (subscriptions().length > 0) {
            <section class="bill-section" aria-label="Active subscriptions">
              <div class="section-header">
                <h2 class="section-title">Active Subscriptions</h2>
              </div>
              <mat-card class="section-card" appearance="outlined">
                <mat-list>
                  @for (sub of subscriptions(); track sub.id) {
                    <mat-list-item class="subscription-row" (click)="onViewDetails(sub)">
                      <mat-icon
                        matListItemIcon
                        [svgIcon]="getCategoryIcon(sub)"
                        class="bill-avatar-icon"
                      ></mat-icon>
                      <span matListItemTitle class="bill-name">{{ sub.name }}</span>
                      <span matListItemLine class="bill-meta">
                        {{ formatSubscriptionCycle(sub) }}
                      </span>
                      <span matListItemMeta class="bill-amount">
                        {{ formatAmount(sub.amountCents) }}
                      </span>
                    </mat-list-item>
                  }
                </mat-list>
              </mat-card>
            </section>
          }
        }

        <ng-template #billRowTemplate let-bill>
          <mat-list-item class="bill-row">
            <mat-icon
              matListItemIcon
              [svgIcon]="getCategoryIcon(bill)"
              class="bill-avatar-icon"
            ></mat-icon>
            <div matListItemTitle class="bill-row-title-line">
              <a
                class="bill-name-link"
                tabindex="0"
                (click)="onViewDetails(bill)"
                (keydown.enter)="onViewDetails(bill)"
                >{{ bill.name }}</a
              >
              <span class="recurrence-pill">{{ formatRecurrence(bill) }}</span>
              @if (bill.autopay) {
                <mat-chip class="autopay-chip">Autopay On</mat-chip>
              }
            </div>
            <div matListItemLine class="bill-row-sub-line">
              <span>Due {{ bill.currentOccurrenceDate }}</span>
              <span class="bill-amount">{{ formatAmount(bill.amountCents) }}</span>
            </div>
            <div matListItemMeta class="bill-row-actions">
              <button
                mat-flat-button
                color="primary"
                type="button"
                class="mark-paid-btn"
                [disabled]="billsService.isPaying(bill.id)"
                [attr.aria-label]="
                  'Mark ' + bill.name + ' as paid for ' + bill.currentOccurrenceDate
                "
                (click)="onMarkPaid(bill)"
              >
                Mark Paid
              </button>
              <button
                mat-icon-button
                type="button"
                [matMenuTriggerFor]="billMenu"
                [attr.aria-label]="'More actions for ' + bill.name"
              >
                <mat-icon svgIcon="more_vert"></mat-icon>
              </button>
              <mat-menu #billMenu="matMenu">
                <button mat-menu-item type="button" (click)="onRecordCustomPayment(bill)">
                  <span>Record Custom Payment</span>
                </button>
                <button mat-menu-item type="button" (click)="onViewDetails(bill)">
                  <span>View Details &amp; History</span>
                </button>
                <button mat-menu-item type="button" (click)="onEditBill(bill)">
                  <span>Edit Bill</span>
                </button>
                <button mat-menu-item type="button" (click)="onDeleteBill(bill)">
                  <span>Delete Bill</span>
                </button>
              </mat-menu>
            </div>
          </mat-list-item>
        </ng-template>
      </div>
    </div>
  `,
  styles: `
    .bills-view {
      min-height: 100%;
      background-color: var(--mat-sys-surface);
    }

    .bills-canvas {
      max-width: 1200px;
      margin: 0 auto;
      padding: 16px 24px 64px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .bills-action-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .bills-subtitle {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .bill-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .section-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .overdue-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 600;
      background-color: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
    }

    .overdue-card {
      background-color: var(--mat-sys-surface-container-low);
      border-color: var(--mat-sys-error);
    }

    .section-card,
    .empty-bills-card,
    .error-surface-card {
      background-color: var(--mat-sys-surface-container-low);
    }

    .bill-row {
      min-height: 72px;
    }

    .bill-row-title-line {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .bill-name-link {
      font-size: 16px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
      cursor: pointer;
      text-decoration: none;
    }

    .bill-name-link:hover {
      text-decoration: underline;
    }

    .recurrence-pill {
      font-size: 12px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 9999px;
      background-color: var(--mat-sys-surface-container-high);
      color: var(--mat-sys-on-surface-variant);
    }

    .bill-row-sub-line {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--mat-sys-on-surface-variant);
    }

    .bill-amount {
      font-size: 16px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .bill-row-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .empty-bills-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 48px 24px;
      gap: 12px;
    }

    .empty-icon {
      color: var(--mat-sys-on-surface-variant);
    }

    .empty-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .empty-body {
      margin: 0;
      max-width: 480px;
      font-size: 16px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface-variant);
    }

    .skeleton-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .skeleton-card {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      background-color: var(--mat-sys-surface-container-low);
    }

    .skeleton-bar {
      border-radius: 4px;
      background-color: var(--mat-sys-surface-container-high);
    }

    .skeleton-title {
      height: 18px;
      width: 45%;
    }

    .skeleton-meta {
      height: 14px;
      width: 30%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillsComponent implements OnDestroy {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly snackbar = inject(SnackbarService);
  readonly billsService = inject(BillsService);

  private readonly bpSub: Unsubscribable;
  private readonly isMobile = signal(false);

  readonly billsQuery = this.billsService.getBillsQuery();
  readonly overdueBills = this.billsService.overdueBills;
  readonly upcomingBills = this.billsService.upcomingBills;
  readonly subscriptions = this.billsService.subscriptions;

  readonly isEmpty = computed(
    () =>
      this.overdueBills().length === 0 &&
      this.upcomingBills().length === 0 &&
      this.subscriptions().length === 0,
  );

  constructor() {
    this.bpSub = this.breakpointObserver.observe('(max-width: 599.98px)').subscribe((res) => {
      this.isMobile.set(res.matches);
    });
  }

  ngOnDestroy(): void {
    this.bpSub.unsubscribe();
  }

  formatAmount(cents: number): string {
    return formatCents(cents);
  }

  formatRecurrence(bill: Bill): string {
    return formatRecurrenceLabel(bill);
  }

  formatSubscriptionCycle(bill: Bill): string {
    const label = formatRecurrenceLabel(bill);
    return `${label} · Next ${bill.currentOccurrenceDate}`;
  }

  getCategoryIcon(bill: Bill): IconName {
    const cat = (bill.category ?? '').toLowerCase();
    if (cat.includes('util') || cat.includes('electric') || cat.includes('power')) {
      return 'flash_on';
    }
    if (cat.includes('rent') || cat.includes('home') || cat.includes('housing')) {
      return 'home';
    }
    return 'receipt_long';
  }

  onCreateBill(): void {
    const ref = openBillFormDialog(this.dialog, this.isMobile());
    ref.afterClosed().subscribe((result) => {
      if (result?.action === 'create') {
        void this.billsService.createBill(result.data).catch(() => {
          this.snackbar.show('Failed to create bill.');
        });
      }
    });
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

  async onMarkPaid(bill: Bill): Promise<void> {
    try {
      await this.billsService.markBillPaid(bill);
    } catch {
      this.snackbar.show('Failed to mark bill as paid.');
    }
  }

  onRecordCustomPayment(bill: Bill): void {
    const ref = this.dialog.open<
      CustomPaymentDialogComponent,
      CustomPaymentDialogData,
      CustomPaymentDialogResult
    >(CustomPaymentDialogComponent, {
      width: '400px',
      data: { bill },
    });

    ref.afterClosed().subscribe((result) => {
      if (result) {
        void this.billsService
          .recordCustomPayment(bill.id, result.amountDollars, result.paidDate)
          .catch(() => {
            this.snackbar.show('Failed to record payment.');
          });
      }
    });
  }

  onViewDetails(bill: Bill): void {
    void this.router.navigate(['/bills', bill.id]);
  }

  async onDeleteBill(bill: Bill): Promise<void> {
    try {
      await this.billsService.deleteBill(bill.id);
    } catch {
      this.snackbar.show('Failed to delete bill.');
    }
  }
}
