import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { signal } from '@angular/core';
import {
  BillsService,
  computeMonthlyCents,
  formatCents,
  parseDollarsToCents,
} from './bills.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';
import type { Bill, BillDetail, BillPayment } from '@hestia/shared';

describe('BillsService', () => {
  let service: BillsService;
  let queryClient: QueryClient;
  const hhId = '11111111-1111-4111-8111-111111111111';
  const userId = '22222222-2222-4222-8222-222222222222';
  const billId1 = '33333333-3333-4333-8333-333333333333';
  const billId2 = '44444444-4444-4444-8444-444444444444';
  const billId3 = '55555555-5555-4555-8555-555555555555';
  const paymentId = '66666666-6666-4666-8666-666666666666';

  const activeHouseholdIdSignal = signal<string | null>(hhId);

  let mockApiClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    request: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  let mockSnackbar: {
    showUndo: ReturnType<typeof vi.fn>;
    show: ReturnType<typeof vi.fn>;
  };

  const overdueBill: Bill = {
    id: billId1,
    householdId: hhId,
    ownerUserId: userId,
    name: 'Water Utility',
    amountCents: 6500,
    category: 'Utilities',
    recurrenceUnit: 'month',
    interval: 1,
    anchorDate: '2026-10-01',
    reminderDaysBefore: 3,
    autopay: false,
    visibility: 'household',
    isSubscription: false,
    lastUsedConfirmedAt: null,
    archivedAt: null,
    createdAt: '2026-10-01T10:00:00Z',
    currentOccurrenceDate: '2026-11-01',
    isOverdue: true,
  };

  const upcomingBill: Bill = {
    id: billId2,
    householdId: hhId,
    ownerUserId: userId,
    name: 'Electric Utility',
    amountCents: 12000,
    category: 'Utilities',
    recurrenceUnit: 'month',
    interval: 1,
    anchorDate: '2026-11-15',
    reminderDaysBefore: 3,
    autopay: true,
    visibility: 'household',
    isSubscription: false,
    lastUsedConfirmedAt: null,
    archivedAt: null,
    createdAt: '2026-10-15T10:00:00Z',
    currentOccurrenceDate: '2026-12-15',
    isOverdue: false,
  };

  const subscriptionBill: Bill = {
    id: billId3,
    householdId: hhId,
    ownerUserId: userId,
    name: 'Streaming Service',
    amountCents: 1599,
    category: 'Entertainment',
    recurrenceUnit: 'month',
    interval: 1,
    anchorDate: '2026-11-20',
    reminderDaysBefore: 3,
    autopay: true,
    visibility: 'household',
    isSubscription: true,
    lastUsedConfirmedAt: null,
    archivedAt: null,
    createdAt: '2026-10-20T10:00:00Z',
    currentOccurrenceDate: '2026-12-10',
    isOverdue: false,
  };

  const mockPayment: BillPayment = {
    id: paymentId,
    billId: billId1,
    occurrenceDate: '2026-11-01',
    paidDate: '2026-11-25',
    amountPaidCents: 6500,
    isAuto: false,
    isSkipped: false,
    recordedBy: userId,
    createdAt: '2026-11-25T12:00:00Z',
  };

  beforeEach(() => {
    activeHouseholdIdSignal.set(hhId);

    mockApiClient = {
      get: vi.fn(),
      post: vi.fn(),
      request: vi.fn(),
      delete: vi.fn().mockResolvedValue(undefined),
    };

    mockSnackbar = {
      showUndo: vi.fn(),
      show: vi.fn(),
    };

    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    TestBed.configureTestingModule({
      providers: [
        BillsService,
        { provide: QueryClient, useValue: queryClient },
        { provide: ApiClientService, useValue: mockApiClient },
        {
          provide: ActiveHouseholdService,
          useValue: { activeHouseholdId: activeHouseholdIdSignal.asReadonly() },
        },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    service = TestBed.inject(BillsService);
  });

  afterEach(() => {
    queryClient.clear();
  });

  it('fetches bills partitioned by activeHouseholdId and computes groupings and totals', async () => {
    mockApiClient.get.mockResolvedValue([overdueBill, upcomingBill, subscriptionBill]);

    const query = service.getBillsQuery();
    await vi.waitFor(() => {
      expect(query.isSuccess()).toBe(true);
    });

    expect(mockApiClient.get).toHaveBeenCalledWith(
      `/api/households/${hhId}/bills`,
      expect.anything(),
      expect.anything(),
    );

    expect(service.overdueBills()).toEqual([overdueBill]);
    // upcomingBills sorted chronologically: Dec 10 (subscriptionBill) before Dec 15 (upcomingBill)
    expect(service.upcomingBills()).toEqual([subscriptionBill, upcomingBill]);
    expect(service.subscriptions().map((s) => s.id)).toContain(billId3);
    expect(service.monthlyRecurringTotal()).toBe(6500 + 12000 + 1599);
    expect(service.upcomingDueTotal()).toBe(12000 + 1599);
  });

  it('executes 1-tap markBillPaid with empty body, invalidates cache, and reverts on Undo', async () => {
    mockApiClient.post.mockResolvedValue(mockPayment);
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const result = await service.markBillPaid(overdueBill);

    expect(result).toEqual(mockPayment);
    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/bills/${overdueBill.id}/pay`,
      {},
      expect.anything(),
    );
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.bills(hhId) });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.bill(hhId, overdueBill.id),
    });

    expect(mockSnackbar.showUndo).toHaveBeenCalledTimes(1);
    const [message, undoCallback] = mockSnackbar.showUndo.mock.calls[0] as [string, () => void];
    expect(message).toContain('Water Utility');
    expect(message).not.toContain('2026-11-01');

    undoCallback();
    await vi.waitFor(() => {
      expect(mockApiClient.delete).toHaveBeenCalledWith(
        `/api/bills/${overdueBill.id}/payments/${paymentId}`,
      );
    });
  });

  it('parses dollar amounts into integer cents via Math.round on recordCustomPayment', async () => {
    mockApiClient.post.mockResolvedValue({ ...mockPayment, amountPaidCents: 1999 });

    await service.recordCustomPayment(billId1, '19.99', '2026-11-25');

    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/bills/${billId1}/pay`,
      { amountPaidCents: 1999, paidDate: '2026-11-25' },
      expect.anything(),
    );
  });

  it('rejects negative or invalid dollar amounts in parseDollarsToCents', () => {
    expect(parseDollarsToCents('19.99')).toBe(1999);
    expect(parseDollarsToCents(19.99)).toBe(1999);
    expect(() => parseDollarsToCents(-5)).toThrow();
    expect(() => parseDollarsToCents('not-a-number')).toThrow();
  });

  it('creates, updates, and deletes bills with household-scoped invalidation', async () => {
    mockApiClient.post.mockResolvedValue(upcomingBill);
    mockApiClient.request.mockResolvedValue({ ...upcomingBill, name: 'Updated Electric' });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const removeSpy = vi.spyOn(queryClient, 'removeQueries');

    const created = await service.createBill({
      name: 'Electric Utility',
      amountCents: 12000,
      category: 'Utilities',
      recurrenceUnit: 'month',
      interval: 1,
      anchorDate: '2026-11-15',
      reminderDaysBefore: 3,
      autopay: true,
      isSubscription: false,
    });
    expect(created.id).toBe(billId2);
    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/households/${hhId}/bills`,
      expect.objectContaining({ name: 'Electric Utility', amountCents: 12000 }),
      expect.anything(),
    );

    const updated = await service.updateBill(billId2, { name: 'Updated Electric' });
    expect(updated.name).toBe('Updated Electric');
    expect(mockApiClient.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'PATCH',
        path: `/api/bills/${billId2}`,
        body: { name: 'Updated Electric' },
      }),
    );

    await service.deleteBill(billId2);
    expect(mockApiClient.delete).toHaveBeenCalledWith(`/api/bills/${billId2}`);
    expect(removeSpy).toHaveBeenCalledWith({ queryKey: queryKeys.bill(hhId, billId2) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.bills(hhId) });
  });

  it('fetches bill detail query by billId signal', async () => {
    const detail: BillDetail = { ...overdueBill, payments: [mockPayment] };
    mockApiClient.get.mockResolvedValue(detail);

    const idSig = signal<string | null>(billId1);
    const detailQuery = service.getBillDetailQuery(idSig);

    await vi.waitFor(() => {
      expect(detailQuery.isSuccess()).toBe(true);
    });

    expect(mockApiClient.get).toHaveBeenCalledWith(
      `/api/bills/${billId1}`,
      expect.anything(),
      expect.anything(),
    );
    expect(detailQuery.data()?.payments).toHaveLength(1);
  });

  it('computes monthly normalized cents and formats currency accurately', () => {
    expect(computeMonthlyCents(12000, 'year', 1)).toBe(1000);
    expect(computeMonthlyCents(1000, 'week', 1)).toBe(4333);
    expect(computeMonthlyCents(5000, 'month', 2)).toBe(2500);
    expect(computeMonthlyCents(5000, null, 1)).toBe(0);
    expect(computeMonthlyCents(5000, 'month', 0)).toBe(0);
    expect(computeMonthlyCents(100, 'day', 1)).toBe(3042);
    expect(formatCents(145000)).toBe('$1,450.00');
    expect(parseDollarsToCents(12.34)).toBe(1234);
    expect(() => parseDollarsToCents('not-a-number')).toThrow('Enter a valid dollar amount.');
  });

  it('handles undo failure toast, optional paidDate, amountCents update, and null household', async () => {
    mockApiClient.post.mockResolvedValueOnce(mockPayment);
    mockApiClient.delete.mockRejectedValueOnce(new Error('undo fail'));
    await service.markBillPaid(overdueBill);
    const undoCb = mockSnackbar.showUndo.mock.calls[0]?.[1] as () => void;
    undoCb();
    await vi.waitFor(() => {
      expect(mockSnackbar.show).toHaveBeenCalledWith('Failed to undo bill payment.');
    });

    mockApiClient.post.mockResolvedValueOnce(mockPayment);
    await service.recordCustomPayment(billId1, '25.00');
    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/bills/${billId1}/pay`,
      { amountPaidCents: 2500 },
      expect.anything(),
    );

    mockApiClient.request.mockResolvedValueOnce(upcomingBill);
    await service.updateBill(billId2, { amountCents: 9999 });

    activeHouseholdIdSignal.set(null);
    await expect(
      service.createBill({
        name: 'No HH',
        amountCents: 1000,
        category: null,
        recurrenceUnit: 'month',
        interval: 1,
        anchorDate: '2026-11-15',
        reminderDaysBefore: 0,
        autopay: false,
        isSubscription: false,
      }),
    ).rejects.toThrow('No active household selected.');
    mockApiClient.delete.mockResolvedValueOnce(undefined);
    await service.deleteBill(billId2);
  });

  it('uses inactive query-key sentinels outside HOUSEHOLD_SCOPE when activeHouseholdId or billId is null', () => {
    activeHouseholdIdSignal.set(null);

    const billsQuery = service.getBillsQuery();
    const detailQuery = service.getBillDetailQuery(null);
    TestBed.tick();

    expect(billsQuery.isFetching()).toBe(false);
    expect(detailQuery.isFetching()).toBe(false);

    const keys = queryClient
      .getQueryCache()
      .getAll()
      .map((entry) => entry.queryKey);

    expect(keys).toContainEqual(['inactive-bills']);
    expect(keys).toContainEqual(['inactive-bill', '']);
    expect(
      keys.filter((key) => key.includes('none') || (key[0] === 'household' && key[1] === 'none')),
    ).toEqual([]);
  });
});
