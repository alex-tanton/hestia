import { describe, expect, it, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { BillDetailComponent } from './bill-detail.component';
import { BillsService } from '../services/bills.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { BillDetail } from '@hestia/shared';

describe('BillDetailComponent', () => {
  let fixture: ComponentFixture<BillDetailComponent>;
  let component: BillDetailComponent;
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
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(BillDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('hydrates billId from route paramMap and renders overview card', () => {
    expect(component.billId()).toBe(billId);
    expect(mockBillsService.getBillDetailQuery).toHaveBeenCalled();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Electric Utility');
    expect(text).toContain('$125.50');
    expect(text).toContain('Monthly');
    expect(text).toContain('Autopay On');
  });

  it('sorts chronological payment history newest first with check_circle badges', () => {
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('.payment-row');
    expect(rows.length).toBe(2);

    const firstText = rows[0]?.textContent ?? '';
    const secondText = rows[1]?.textContent ?? '';
    expect(firstText).toContain('2026-11-16');
    expect(firstText).toContain('Manual');
    expect(secondText).toContain('2026-10-15');
    expect(secondText).toContain('Autopay');
  });

  it('renders empty guidance copy when no payments have been recorded', () => {
    detailDataSignal.set({ ...mockBillDetail, payments: [] });
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('No payments recorded yet');
  });

  it('navigates back to /bills when back button is clicked', () => {
    const backBtn = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[aria-label="Back to bills"]',
    );
    expect(backBtn).not.toBeNull();
    backBtn?.click();
    expect(navigateSpy).toHaveBeenCalledWith(['/bills']);
  });
});
