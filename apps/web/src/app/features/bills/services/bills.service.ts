import {
  Injectable,
  Injector,
  Signal,
  computed,
  inject,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { QueryClient, injectQuery, type CreateQueryResult } from '@tanstack/angular-query';
import {
  billDetailSchema,
  billListSchema,
  billPaymentSchema,
  billSchema,
  centsSchema,
  createBillRequestSchema,
  payBillRequestSchema,
  updateBillRequestSchema,
  type Bill,
  type BillDetail,
  type BillPayment,
  type CreateBillRequest,
  type RecurrenceUnit,
  type UpdateBillRequest,
} from '@hestia/shared';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';

export type MaybeSignal<T> = Signal<T> | T;

function divideRoundHalfUp(numerator: number, denominator: number): number {
  return Math.floor((2 * numerator + denominator) / (2 * denominator));
}

/**
 * Computes the monthly-normalized amount in integer cents for a recurring bill.
 * Mirrors backend `monthlyCents` in `apps/service/src/services/subscriptions.ts`.
 */
export function computeMonthlyCents(
  amountCents: number,
  unit: RecurrenceUnit | null,
  interval: number,
): number {
  if (interval <= 0) return 0;
  if (unit === 'week') return divideRoundHalfUp(amountCents * 52, 12 * interval);
  if (unit === 'month') return divideRoundHalfUp(amountCents, interval);
  if (unit === 'year') return divideRoundHalfUp(amountCents, 12 * interval);
  if (unit === 'day') return divideRoundHalfUp(amountCents * 365, 12 * interval);
  return 0;
}

/**
 * Parses a dollar input (number or numeric string) into validated integer cents
 * using `Math.round(parsed * 100)` per Pitfall 4 and `centsSchema`.
 */
export function parseDollarsToCents(value: number | string): number {
  const numeric = typeof value === 'string' ? parseFloat(value.trim()) : value;
  if (!Number.isFinite(numeric)) {
    throw new Error('Enter a valid dollar amount.');
  }
  const cents = Math.round(numeric * 100);
  return centsSchema.parse(cents);
}

/**
 * Formats integer cents as `$X,XXX.XX`.
 */
export function formatCents(cents: number): string {
  const dollars = cents / 100;
  return `$${dollars.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

@Injectable({ providedIn: 'root' })
export class BillsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly snackbar = inject(SnackbarService);
  private readonly queryClient = inject(QueryClient);
  private readonly injector = inject(Injector);

  private readonly _billsQuery = signal<CreateQueryResult<Bill[]> | null>(null);
  private readonly _payingBillIds = signal<ReadonlySet<string>>(new Set());

  readonly payingBillIds = this._payingBillIds.asReadonly();

  private readonly activeBills = computed<Bill[]>(() => {
    const query = this._billsQuery();
    const data = query?.data() ?? [];
    return data.filter((b) => b.archivedAt === null);
  });

  readonly overdueBills = computed<Bill[]>(() =>
    this.activeBills()
      .filter((b) => b.isOverdue)
      .sort((a, b) => a.currentOccurrenceDate.localeCompare(b.currentOccurrenceDate)),
  );

  readonly upcomingBills = computed<Bill[]>(() =>
    this.activeBills()
      .filter((b) => !b.isOverdue)
      .sort((a, b) => a.currentOccurrenceDate.localeCompare(b.currentOccurrenceDate)),
  );

  readonly subscriptions = computed<Bill[]>(() =>
    this.activeBills()
      .filter((b) => b.isSubscription || b.recurrenceUnit !== null)
      .sort((a, b) => a.name.localeCompare(b.name)),
  );

  readonly monthlyRecurringTotal = computed<number>(() =>
    this.activeBills()
      .filter((b) => b.recurrenceUnit !== null)
      .reduce(
        (sum, b) => sum + computeMonthlyCents(b.amountCents, b.recurrenceUnit, b.interval),
        0,
      ),
  );

  readonly upcomingDueTotal = computed<number>(() =>
    this.upcomingBills().reduce((sum, b) => sum + b.amountCents, 0),
  );

  isPaying(billId: string): boolean {
    return this._payingBillIds().has(billId);
  }

  getBillsQuery(): CreateQueryResult<Bill[]> {
    const existing = this._billsQuery();
    if (existing) return existing;

    const query = runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.bills(hhId) : (['inactive-bills'] as const),
          enabled: Boolean(hhId),
          queryFn: ({ signal: abortSignal }) =>
            this.api.get(`/api/households/${hhId ?? ''}/bills`, billListSchema, abortSignal),
        };
      }),
    );

    this._billsQuery.set(query);
    return query;
  }

  getBillDetailQuery(billId: MaybeSignal<string | null>): CreateQueryResult<BillDetail> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const id = typeof billId === 'function' ? billId() : billId;
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId && id ? queryKeys.bill(hhId, id) : (['inactive-bill', id ?? ''] as const),
          enabled: Boolean(id && hhId),
          queryFn: ({ signal: abortSignal }) =>
            this.api.get(`/api/bills/${id ?? ''}`, billDetailSchema, abortSignal),
        };
      }),
    );
  }

  async markBillPaid(bill: Bill): Promise<BillPayment> {
    const next = new Set(this._payingBillIds());
    next.add(bill.id);
    this._payingBillIds.set(next);

    try {
      const payment = await this.api.post(`/api/bills/${bill.id}/pay`, {}, billPaymentSchema);
      await this.invalidateBills(bill.id);

      this.snackbar.showUndo(`Marked "${bill.name}" as paid. Tap "Undo" to revert.`, () => {
        void this.undoPayment(bill.id, payment.id).catch(() => {
          this.snackbar.show('Failed to undo bill payment.');
        });
      });

      return payment;
    } finally {
      const updated = new Set(this._payingBillIds());
      updated.delete(bill.id);
      this._payingBillIds.set(updated);
    }
  }

  async undoPayment(billId: string, paymentId: string): Promise<void> {
    await this.api.delete(`/api/bills/${billId}/payments/${paymentId}`);
    await this.invalidateBills(billId);
  }

  async recordCustomPayment(
    billId: string,
    amountDollars: number | string,
    paidDate?: string,
  ): Promise<BillPayment> {
    const amountPaidCents = parseDollarsToCents(amountDollars);
    const body = payBillRequestSchema.parse({
      amountPaidCents,
      ...(paidDate ? { paidDate } : {}),
    });

    const payment = await this.api.post(`/api/bills/${billId}/pay`, body, billPaymentSchema);
    await this.invalidateBills(billId);
    return payment;
  }

  async createBill(req: CreateBillRequest): Promise<Bill> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) {
      throw new Error('No active household selected.');
    }
    const validated = createBillRequestSchema.parse({
      ...req,
      amountCents: centsSchema.parse(Math.round(req.amountCents)),
    });

    const created = await this.api.post(`/api/households/${hhId}/bills`, validated, billSchema);
    await this.invalidateBills();
    return created;
  }

  async updateBill(id: string, req: UpdateBillRequest): Promise<Bill> {
    const validated = updateBillRequestSchema.parse({
      ...req,
      ...(req.amountCents !== undefined
        ? { amountCents: centsSchema.parse(Math.round(req.amountCents)) }
        : {}),
    });

    const updated = await this.api.request({
      method: 'PATCH',
      path: `/api/bills/${id}`,
      schema: billSchema,
      body: validated,
    });
    await this.invalidateBills(id);
    return updated;
  }

  async deleteBill(id: string): Promise<void> {
    await this.api.delete(`/api/bills/${id}`);
    const hhId = this.household.activeHouseholdId();
    if (hhId) {
      this.queryClient.removeQueries({ queryKey: queryKeys.bill(hhId, id) });
      await this.queryClient.invalidateQueries({ queryKey: queryKeys.bills(hhId) });
    }
  }

  private async invalidateBills(billId?: string): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) return;

    await this.queryClient.invalidateQueries({ queryKey: queryKeys.bills(hhId) });
    if (billId) {
      await this.queryClient.invalidateQueries({ queryKey: queryKeys.bill(hhId, billId) });
    }
  }
}
