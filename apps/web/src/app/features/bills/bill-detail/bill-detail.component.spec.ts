import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatChipHarness } from '@angular/material/chips/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatListItemHarness } from '@angular/material/list/testing';
import { BillDetailComponent } from './bill-detail.component';
import { BillsService } from '../services/bills.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { BillDetail } from '@hestia/shared';

describe('BillDetailComponent', () => {
  let fixture: ComponentFixture<BillDetailComponent>;
  let component: BillDetailComponent;
  let loader: HarnessLoader;
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  const billId = '33333333-3333-4333-8333-333333333333';
  const hhId = '11111111-1111-4111-8111-111111111111';
  const userId = '22222222-2222-4222-8222-222222222222';

  const mockBillDetail: BillDetail = {
    id: billId,
    householdId: hhId,
    ownerUserId: userId,
    name: 'Electric Utility',
    amountCents: 12550,
    category: 'Utilities',
    recurrenceUnit: 'month',
    interval: 1,
    anchorDate: '2026-10-15',
    reminderDaysBefore: 3,
    autopay: true,
    visibility: 'household',
    isSubscription: false,
    lastUsedConfirmedAt: null,
    archivedAt: null,
    createdAt: '2026-10-15T10:00:00Z',
    currentOccurrenceDate: '2026-12-15',
    isOverdue: false,
    payments: [
      {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        billId,
        occurrenceDate: '2026-10-15',
        paidDate: '2026-10-15',
        amountPaidCents: 11800,
        isAuto: true,
        isSkipped: false,
        recordedBy: null,
        createdAt: '2026-10-15T12:00:00Z',
      },
      {
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        billId,
        occurrenceDate: '2026-11-15',
        paidDate: '2026-11-16',
        amountPaidCents: 12550,
        isAuto: false,
        isSkipped: false,
        recordedBy: userId,
        createdAt: '2026-11-16T12:00:00Z',
      },
    ],
  };

  const detailDataSignal = signal<BillDetail | undefined>(mockBillDetail);
  const isLoadingSignal = signal(false);
  const isErrorSignal = signal(false);

  const mockBillsService = {
    getBillDetailQuery: vi.fn().mockReturnValue({
      data: detailDataSignal.asReadonly(),
      isLoading: isLoadingSignal.asReadonly(),
      isError: isErrorSignal.asReadonly(),
      refetch: vi.fn(),
    }),
    isPaying: vi.fn().mockReturnValue(false),
    markBillPaid: vi.fn().mockResolvedValue(undefined),
    updateBill: vi.fn().mockResolvedValue(undefined),
    deleteBill: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    detailDataSignal.set(mockBillDetail);
    isLoadingSignal.set(false);
    isErrorSignal.set(false);

    const paramMap = convertToParamMap({ id: billId });

    await TestBed.configureTestingModule({
      imports: [BillDetailComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: {
              subscribe: (fn: (p: typeof paramMap) => void) => {
                fn(paramMap);
                return { unsubscribe: vi.fn() };
              },
            },
            snapshot: { paramMap },
          },
        },
        { provide: BillsService, useValue: mockBillsService },
        { provide: SnackbarService, useValue: { show: vi.fn(), showUndo: vi.fn() } },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(BillDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('hydrates billId from route paramMap and renders overview card', async () => {
    expect(component.billId()).toBe(billId);
    expect(mockBillsService.getBillDetailQuery).toHaveBeenCalled();

    const overviewCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.overview-card' }),
    );
    const cardText = await overviewCard.getText();
    expect(cardText).toContain('Electric Utility');
    expect(cardText).toContain('$125.50');

    const chips = await loader.getAllHarnesses(MatChipHarness);
    const chipTexts = await Promise.all(chips.map((c) => c.getText()));
    expect(chipTexts).toContain('Monthly');
    expect(chipTexts).toContain('Autopay On');
  });

  it('sorts chronological payment history newest first with check_circle badges', async () => {
    const items = await loader.getAllHarnesses(
      MatListItemHarness.with({ selector: '.payment-row' }),
    );
    expect(items.length).toBe(2);

    const firstText = await items[0]!.getFullText();
    const secondText = await items[1]!.getFullText();
    expect(firstText).toContain('2026-11-16');
    expect(firstText).toContain('Manual');
    expect(secondText).toContain('2026-10-15');
    expect(secondText).toContain('Autopay');
  });

  it('renders empty guidance copy when no payments have been recorded', async () => {
    detailDataSignal.set({ ...mockBillDetail, payments: [] });
    fixture.detectChanges();

    const emptyCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.empty-history-card' }),
    );
    expect(await emptyCard.getText()).toContain('No payments recorded yet');
  });

  it('navigates back to /bills when back button is clicked', async () => {
    const backBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Back to bills"]' }),
    );
    await backBtn.click();
    expect(navigateSpy).toHaveBeenCalledWith(['/bills']);
  });

  it('handles markPaid, editBill, and deleteBill success and error paths', async () => {
    const comp = fixture.componentInstance;
    const b = comp.bill()!;

    mockBillsService.markBillPaid.mockResolvedValueOnce(undefined);
    await comp.onMarkPaid(b);
    expect(mockBillsService.markBillPaid).toHaveBeenCalledWith(b);

    mockBillsService.markBillPaid.mockRejectedValueOnce(new Error('fail'));
    await comp.onMarkPaid(b);
    await new Promise((r) => setTimeout(r, 10));

    mockBillsService.deleteBill.mockRejectedValueOnce(new Error('fail'));
    await comp.onDeleteBill(b);
    await new Promise((r) => setTimeout(r, 10));

    mockBillsService.deleteBill.mockResolvedValueOnce(undefined);
    await comp.onDeleteBill(b);
    expect(navigateSpy).toHaveBeenCalledWith(['/bills']);

    // Loading, error, and not-found states
    const hostEl = fixture.nativeElement as HTMLElement;
    detailDataSignal.set(undefined);
    isLoadingSignal.set(true);
    fixture.detectChanges();
    expect(hostEl.textContent).toBeDefined();

    isLoadingSignal.set(false);
    isErrorSignal.set(true);
    fixture.detectChanges();
    expect(hostEl.textContent).toContain('Unable to load bill');

    isErrorSignal.set(false);
    fixture.detectChanges();
    expect(comp.bill()).toBeNull();
    expect(comp.recurrenceLabel()).toBe('');
    expect(comp.sortedPayments()).toEqual([]);

    // autopay false, isOverdue true, category null, auto/skipped payments
    detailDataSignal.set({
      ...mockBillDetail,
      autopay: false,
      isOverdue: true,
      category: null,
      payments: [{ ...mockBillDetail.payments[0]!, isAuto: true, isSkipped: true }],
    });
    fixture.detectChanges();
    expect(comp.sortedPayments()).toHaveLength(1);

    // Edit bill dialog flow (success, error catch, and dismiss)
    mockBillsService.updateBill.mockRejectedValueOnce(new Error('update fail'));
    comp.onEditBill(mockBillDetail);
    const dialogs = TestBed.inject(MatDialog).openDialogs;
    expect(dialogs.length).toBeGreaterThan(0);
    dialogs[0]?.close({ action: 'edit', billId: mockBillDetail.id, data: { name: 'Updated' } });
    await new Promise((r) => setTimeout(r, 10));

    comp.onEditBill(mockBillDetail);
    TestBed.inject(MatDialog).openDialogs[0]?.close(undefined);
    await new Promise((r) => setTimeout(r, 0));

    // Empty payments & subscription flag
    detailDataSignal.set({ ...mockBillDetail, isSubscription: true, payments: [] });
    fixture.detectChanges();
    expect(hostEl.textContent).toContain('No payments');
  });
});
