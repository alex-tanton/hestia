import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import type { Bill, CreateBillRequest, RecurrenceUnit, UpdateBillRequest } from '@hestia/shared';
import { parseDollarsToCents } from '../services/bills.service';

interface Unsubscribable {
  unsubscribe(): void;
}

export interface BillFormDialogData {
  bill?: Bill | null | undefined;
}

export type BillFormDialogResult =
  | { action: 'create'; data: CreateBillRequest }
  | { action: 'edit'; billId: string; data: UpdateBillRequest };

export type RecurrencePreset = 'one_time' | 'day' | 'week' | 'biweekly' | 'month' | 'year';

export function openBillFormDialog(
  dialog: MatDialog,
  isMobile: boolean,
  data: BillFormDialogData = {},
): MatDialogRef<BillFormDialogComponent, BillFormDialogResult> {
  if (isMobile) {
    return dialog.open<BillFormDialogComponent, BillFormDialogData, BillFormDialogResult>(
      BillFormDialogComponent,
      {
        data,
        width: '100vw',
        maxWidth: '100vw',
        height: '100dvh',
        maxHeight: '100dvh',
        panelClass: 'full-screen-dialog',
      },
    );
  }

  return dialog.open<BillFormDialogComponent, BillFormDialogData, BillFormDialogResult>(
    BillFormDialogComponent,
    {
      data,
      width: '560px',
      maxWidth: '560px',
    },
  );
}

function getTodayCalendarDate(): string {
  const now = new Date();
  const y = String(now.getFullYear()).padStart(4, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function resolveInitialPreset(bill: Bill | null | undefined): RecurrencePreset {
  if (bill?.recurrenceUnit == null) return 'one_time';
  if (bill.recurrenceUnit === 'day') return 'day';
  if (bill.recurrenceUnit === 'week' && bill.interval === 2) return 'biweekly';
  if (bill.recurrenceUnit === 'week') return 'week';
  if (bill.recurrenceUnit === 'year') return 'year';
  return 'month';
}

@Component({
  selector: 'app-bill-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatIconModule,
  ],
  template: `
    <div class="bill-form-shell" [class.mobile-fullscreen]="isMobile()">
      @if (isMobile()) {
        <header class="mobile-dialog-topbar">
          <button mat-icon-button type="button" (click)="onCancel()" aria-label="Close dialog">
            <mat-icon svgIcon="close"></mat-icon>
          </button>
          <h2 class="mobile-dialog-title">{{ dialogTitle() }}</h2>
          <button
            mat-flat-button
            color="primary"
            type="button"
            (click)="onSubmit()"
            [disabled]="!isFormValid()"
          >
            Save Bill
          </button>
        </header>
      } @else {
        <h2 mat-dialog-title class="desktop-dialog-title">{{ dialogTitle() }}</h2>
      }

      <mat-dialog-content class="bill-dialog-content">
        <form (submit)="$event.preventDefault(); onSubmit()" class="bill-form">
          <div class="type-toggle-wrap">
            <mat-button-toggle-group
              [value]="billKind()"
              (change)="billKind.set($event.value)"
              aria-label="Bill or Subscription type"
              class="kind-toggle-group"
            >
              <mat-button-toggle value="bill">Bill</mat-button-toggle>
              <mat-button-toggle value="subscription">Subscription</mat-button-toggle>
            </mat-button-toggle-group>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Vendor / Name</mat-label>
            <input
              matInput
              [value]="name()"
              (input)="onNameInput($event)"
              placeholder="e.g., Electric Utility, Netflix"
              maxlength="200"
              required
            />
            @if (submitted() && name().trim().length === 0) {
              <mat-error>Enter a vendor or bill name.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Amount</mat-label>
            <span matTextPrefix>$&nbsp;</span>
            <input
              matInput
              type="number"
              step="0.01"
              min="0"
              [value]="amountDollars()"
              (input)="onAmountInput($event)"
              placeholder="0.00"
              required
            />
            @if (amountError()) {
              <mat-error>{{ amountError() }}</mat-error>
            }
          </mat-form-field>

          <div class="recurrence-row">
            <mat-form-field appearance="outline" class="recurrence-select">
              <mat-label>Recurrence</mat-label>
              <mat-select
                [value]="recurrencePreset()"
                (selectionChange)="onPresetChange($event.value)"
              >
                <mat-option value="one_time">One-time</mat-option>
                <mat-option value="day">Daily</mat-option>
                <mat-option value="week">Weekly</mat-option>
                <mat-option value="biweekly">Bi-weekly</mat-option>
                <mat-option value="month">Monthly</mat-option>
                <mat-option value="year">Annual</mat-option>
              </mat-select>
            </mat-form-field>

            @if (recurrencePreset() !== 'one_time') {
              <mat-form-field appearance="outline" class="interval-field">
                <mat-label>Interval</mat-label>
                <input
                  matInput
                  type="number"
                  min="1"
                  [value]="interval()"
                  (input)="onIntervalInput($event)"
                  required
                />
              </mat-form-field>
            }
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Anchor Due Date</mat-label>
            <input
              matInput
              type="date"
              [value]="anchorDate()"
              (input)="onAnchorDateInput($event)"
              required
            />
          </mat-form-field>

          <div class="autopay-row">
            <mat-slide-toggle
              color="primary"
              [checked]="autopay()"
              (change)="autopay.set($event.checked)"
            >
              Autopay enabled
            </mat-slide-toggle>
          </div>
        </form>
      </mat-dialog-content>

      @if (!isMobile()) {
        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-button type="button" (click)="onCancel()">Discard Bill Changes</button>
          <button
            mat-flat-button
            color="primary"
            type="button"
            (click)="onSubmit()"
            [disabled]="!isFormValid()"
          >
            Save Bill
          </button>
        </mat-dialog-actions>
      }
    </div>
  `,
  styles: `
    .bill-form-shell {
      display: flex;
      flex-direction: column;
      background-color: var(--mat-sys-surface-container-high);
    }

    .bill-form-shell.mobile-fullscreen {
      height: 100%;
    }

    .mobile-dialog-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 16px;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      background-color: var(--mat-sys-surface);
    }

    .mobile-dialog-title {
      margin: 0;
      flex: 1;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .desktop-dialog-title {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      margin: 0;
      padding: 24px 24px 8px;
    }

    .bill-dialog-content {
      padding: 16px 24px;
    }

    .bill-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 8px;
    }

    .type-toggle-wrap {
      display: flex;
    }

    .kind-toggle-group {
      width: 100%;
    }

    .kind-toggle-group ::ng-deep .mat-button-toggle {
      flex: 1;
    }

    .full-width {
      width: 100%;
    }

    .recurrence-row {
      display: flex;
      gap: 16px;
    }

    .recurrence-select {
      flex: 2;
    }

    .interval-field {
      flex: 1;
    }

    .autopay-row {
      padding: 4px 0 8px;
    }

    .dialog-actions {
      padding: 16px 24px 24px;
      gap: 8px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillFormDialogComponent implements OnDestroy {
  private readonly dialogRef = inject(MatDialogRef<BillFormDialogComponent, BillFormDialogResult>);
  private readonly data = inject<BillFormDialogData | null>(MAT_DIALOG_DATA, { optional: true });
  private readonly breakpointObserver = inject(BreakpointObserver);

  private readonly existingBill = this.data?.bill ?? null;
  private readonly bpSub: Unsubscribable;

  readonly isMobile = signal(false);
  readonly isEdit = Boolean(this.existingBill);
  readonly dialogTitle = computed(() => (this.isEdit ? 'Edit Bill' : 'Record Bill'));

  readonly billKind = signal<'bill' | 'subscription'>(
    this.existingBill?.isSubscription ? 'subscription' : 'bill',
  );
  readonly name = signal<string>(this.existingBill?.name ?? '');
  readonly amountDollars = signal<string>(
    this.existingBill ? (this.existingBill.amountCents / 100).toFixed(2) : '',
  );
  readonly recurrencePreset = signal<RecurrencePreset>(resolveInitialPreset(this.existingBill));
  readonly interval = signal<number>(this.existingBill?.interval ?? 1);
  readonly anchorDate = signal<string>(this.existingBill?.anchorDate ?? getTodayCalendarDate());
  readonly autopay = signal<boolean>(this.existingBill?.autopay ?? false);
  readonly submitted = signal<boolean>(false);
  readonly amountError = signal<string | null>(null);

  readonly isFormValid = computed(() => {
    const trimmedName = this.name().trim();
    if (trimmedName.length === 0 || trimmedName.length > 200) return false;
    if (this.amountDollars().trim().length === 0) return false;
    if (this.anchorDate().trim().length === 0) return false;
    if (this.recurrencePreset() !== 'one_time' && this.interval() < 1) return false;
    return true;
  });

  constructor() {
    this.bpSub = this.breakpointObserver.observe('(max-width: 599.98px)').subscribe((res) => {
      this.isMobile.set(res.matches);
    });
  }

  ngOnDestroy(): void {
    this.bpSub.unsubscribe();
  }

  onNameInput(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
  }

  onAmountInput(event: Event): void {
    this.amountDollars.set((event.target as HTMLInputElement).value);
    this.amountError.set(null);
  }

  onIntervalInput(event: Event): void {
    const parsed = parseInt((event.target as HTMLInputElement).value, 10);
    this.interval.set(Number.isFinite(parsed) && parsed > 0 ? parsed : 1);
  }

  onAnchorDateInput(event: Event): void {
    this.anchorDate.set((event.target as HTMLInputElement).value);
  }

  onPresetChange(preset: RecurrencePreset): void {
    this.recurrencePreset.set(preset);
    if (preset === 'biweekly') {
      this.interval.set(2);
    } else {
      this.interval.set(1);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (!this.isFormValid()) return;

    let amountCents: number;
    try {
      amountCents = parseDollarsToCents(this.amountDollars());
      this.amountError.set(null);
    } catch {
      this.amountError.set('Enter a valid non-negative dollar amount.');
      return;
    }

    const preset = this.recurrencePreset();
    const recurrenceUnit = this.mapPresetToUnit(preset);
    const interval = preset === 'one_time' ? 1 : Math.max(1, Math.round(this.interval()));
    const isSubscription = this.billKind() === 'subscription';

    if (this.existingBill) {
      const updatePayload: UpdateBillRequest = {
        name: this.name().trim(),
        amountCents,
        recurrenceUnit,
        interval,
        anchorDate: this.anchorDate(),
        autopay: this.autopay(),
        isSubscription,
      };
      this.dialogRef.close({
        action: 'edit',
        billId: this.existingBill.id,
        data: updatePayload,
      });
      return;
    }

    const createPayload: CreateBillRequest = {
      name: this.name().trim(),
      amountCents,
      category: null,
      recurrenceUnit,
      interval,
      anchorDate: this.anchorDate(),
      reminderDaysBefore: 3,
      autopay: this.autopay(),
      isSubscription,
    };
    this.dialogRef.close({
      action: 'create',
      data: createPayload,
    });
  }

  private mapPresetToUnit(preset: RecurrencePreset): RecurrenceUnit | null {
    switch (preset) {
      case 'one_time':
        return null;
      case 'day':
        return 'day';
      case 'week':
      case 'biweekly':
        return 'week';
      case 'month':
        return 'month';
      case 'year':
        return 'year';
    }
  }
}
