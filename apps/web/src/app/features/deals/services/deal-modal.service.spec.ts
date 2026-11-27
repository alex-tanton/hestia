import { describe, expect, it, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { DealModalService } from './deal-modal.service';
import type { Deal } from '@hestia/shared';

describe('DealModalService', () => {
  let service: DealModalService;
  let mockBreakpointObserver: { isMatched: ReturnType<typeof vi.fn> };
  let mockBottomSheet: { open: ReturnType<typeof vi.fn> };
  let mockDialog: { open: ReturnType<typeof vi.fn> };

  const mockDeal: Deal = {
    id: 'deal-101',
    externalId: 'ext-101',
    merchantId: 'm-metro',
    merchantName: 'Metro',
    name: 'Gala Apples 3lb bag',
    normalizedName: 'gala apples 3lb bag',
    unitPrice: 299,
    priceUnit: 'each',
    originalPrice: 499,
    discountPercent: 40,
    displayPrice: '$2.99',
    conditionalPrice: false,
    conditionalReason: null,
    category: 'Produce',
    imageUrl: 'https://example.com/apples.png',
    sourceUrl: 'https://flipp.com/deals/101',
    flyerId: 'flyer-1',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    fetchedAt: '2026-11-27T10:00:00Z',
  };

  beforeEach(() => {
    mockBreakpointObserver = { isMatched: vi.fn() };
    mockBottomSheet = {
      open: vi.fn(() => ({
        afterDismissed: vi.fn(() => ({
          subscribe: vi.fn((fn: (val: unknown) => void) => {
            fn(undefined);
            return { unsubscribe: vi.fn() };
          }),
        })),
      })),
    };
    mockDialog = {
      open: vi.fn(() => ({
        afterClosed: vi.fn(() => ({
          subscribe: vi.fn((fn: (val: unknown) => void) => {
            fn(undefined);
            return { unsubscribe: vi.fn() };
          }),
        })),
      })),
    };

    TestBed.configureTestingModule({
      providers: [
        DealModalService,
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
        { provide: MatBottomSheet, useValue: mockBottomSheet },
        { provide: MatDialog, useValue: mockDialog },
      ],
    });

    service = TestBed.inject(DealModalService);
  });

  describe('openFilterDialog', () => {
    it('opens MatBottomSheet on mobile (<600px) (D-04)', () => {
      mockBreakpointObserver.isMatched.mockReturnValue(true);

      const filterData = { sort: 'relevance' as const, scope: 'favorites' as const };
      service.openFilterDialog(filterData);

      expect(mockBottomSheet.open).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: filterData,
          panelClass: 'deal-filter-bottom-sheet',
        }),
      );
      expect(mockDialog.open).not.toHaveBeenCalled();
    });

    it('opens MatDialog with 560px width on desktop (>=600px) (D-04)', () => {
      mockBreakpointObserver.isMatched.mockReturnValue(false);

      const filterData = { sort: 'price' as const, scope: 'all' as const };
      service.openFilterDialog(filterData);

      expect(mockDialog.open).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: filterData,
          width: '560px',
          maxWidth: '90vw',
          panelClass: 'deal-filter-dialog',
        }),
      );
      expect(mockBottomSheet.open).not.toHaveBeenCalled();
    });
  });

  describe('openDealDetails', () => {
    it('opens MatBottomSheet on mobile (<600px) (D-08)', () => {
      mockBreakpointObserver.isMatched.mockReturnValue(true);

      const detailData = { deal: mockDeal, isAdded: false };
      service.openDealDetails(detailData);

      expect(mockBottomSheet.open).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: detailData,
          panelClass: 'deal-detail-bottom-sheet',
        }),
      );
      expect(mockDialog.open).not.toHaveBeenCalled();
    });

    it('opens MatDialog with 560px width on desktop (>=600px) (D-08)', () => {
      mockBreakpointObserver.isMatched.mockReturnValue(false);

      const detailData = { deal: mockDeal, isAdded: true };
      service.openDealDetails(detailData);

      expect(mockDialog.open).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: detailData,
          width: '560px',
          maxWidth: '90vw',
          panelClass: 'deal-detail-dialog',
        }),
      );
      expect(mockBottomSheet.open).not.toHaveBeenCalled();
    });
  });
});
