import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { BillsComponent } from './bills.component';
import { BillsService } from './services/bills.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import type { Bill } from '@hestia/shared';

describe('BillsComponent', () => {
  let fixture: ComponentFixture<BillsComponent>;
  let loader: HarnessLoader;
  let rootLoader: HarnessLoader;

  const hhId = '11111111-1111-4111-8111-111111111111';
  const userId = '22222222-2222-4222-8222-222222222222';

  const overdueBill: Bill = {
    id: '33333333-3333-4333-8333-333333333333',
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
    id: '44444444-4444-4444-8444-444444444444',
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

  const overdueSignal = signal<Bill[]>([]);
  const upcomingSignal = signal<Bill[]>([]);
  const subscriptionsSignal = signal<Bill[]>([]);
  const monthlyRecurringSignal = signal<number>(0);
  const upcomingDueSignal = signal<number>(0);
  const isLoadingSignal = signal(false);
  const isFetchingSignal = signal(false);
  const isErrorSignal = signal(false);

  const mockBillsService = {
    getBillsQuery: vi.fn().mockReturnValue({
      isLoading: isLoadingSignal.asReadonly(),
      isFetching: isFetchingSignal.asReadonly(),
      isError: isErrorSignal.asReadonly(),
      refetch: vi.fn(),
    }),
    overdueBills: overdueSignal.asReadonly(),
    upcomingBills: upcomingSignal.asReadonly(),
    subscriptions: subscriptionsSignal.asReadonly(),
    monthlyRecurringTotal: monthlyRecurringSignal.asReadonly(),
    upcomingDueTotal: upcomingDueSignal.asReadonly(),
    isPaying: vi.fn().mockReturnValue(false),
    markBillPaid: vi.fn().mockResolvedValue(undefined),
    recordCustomPayment: vi.fn().mockResolvedValue(undefined),
    createBill: vi.fn().mockResolvedValue(undefined),
    updateBill: vi.fn().mockResolvedValue(undefined),
    deleteBill: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    overdueSignal.set([overdueBill]);
    upcomingSignal.set([upcomingBill]);
    subscriptionsSignal.set([upcomingBill]);
    monthlyRecurringSignal.set(145000);
    upcomingDueSignal.set(34250);
    isLoadingSignal.set(false);
    isFetchingSignal.set(false);
    isErrorSignal.set(false);
    mockBillsService.markBillPaid.mockClear();
    mockBillsService.recordCustomPayment.mockClear();

    await TestBed.configureTestingModule({
      imports: [BillsComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: BillsService, useValue: mockBillsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BillsComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  });

  it('renders spend summary hero card with formatted monthly and upcoming totals', async () => {
    const cards = await loader.getAllHarnesses(MatCardHarness);
    const heroCard = cards[0];
    expect(heroCard).toBeDefined();
    const text = await heroCard!.getText();
    expect(text).toContain('$1,450.00 /mo');
    expect(text).toContain('$342.50 due soon across 1 bill');
  });

  it('renders overdue section only when overdue bills exist', async () => {
    let overdueCards = await loader.getAllHarnesses(
      MatCardHarness.with({ selector: '.overdue-card' }),
    );
    expect(overdueCards.length).toBe(1);
    expect(await overdueCards[0]?.getText()).toContain('Water Utility');

    overdueSignal.set([]);
    fixture.detectChanges();

    overdueCards = await loader.getAllHarnesses(MatCardHarness.with({ selector: '.overdue-card' }));
    expect(overdueCards.length).toBe(0);
  });

  it('invokes markBillPaid when 1-tap Mark Paid button is clicked', async () => {
    const markPaidBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.mark-paid-btn' }),
    );
    await markPaidBtn.click();

    expect(mockBillsService.markBillPaid).toHaveBeenCalledWith(overdueBill);
  });

  it('opens custom payment dialog from bill menu and submits parsed dollar amount', async () => {
    const menu = await loader.getHarness(MatMenuHarness);
    await menu.open();
    await menu.clickItem({ text: 'Record Custom Payment' });

    const dialog = await rootLoader.getHarness(MatDialogHarness);
    expect(await dialog.getTitleText()).toBe('Record Custom Payment');

    const amountField = await dialog.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Amount Paid' }),
    );
    const amountInput = await amountField.getControl(MatInputHarness);
    await amountInput?.setValue('70.25');

    const submitBtn = await dialog.getHarness(
      MatButtonHarness.with({ text: 'Record Custom Payment' }),
    );
    await submitBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockBillsService.recordCustomPayment).toHaveBeenCalledWith(
      overdueBill.id,
      '70.25',
      expect.any(String),
    );
  });

  it('renders calm empty state when no bills or subscriptions exist', async () => {
    overdueSignal.set([]);
    upcomingSignal.set([]);
    subscriptionsSignal.set([]);
    fixture.detectChanges();

    const emptyCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.empty-bills-card' }),
    );
    expect(await emptyCard.getText()).toContain('No upcoming bills or subscriptions');
  });
});
