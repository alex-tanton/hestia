import { describe, expect, it, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import {
  DealDetailModalComponent,
  type DealDetailData,
  type DealDetailResult,
} from './deal-detail-modal.component';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Deal } from '@hestia/shared';

function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').trim();
}

describe('DealDetailModalComponent', () => {
  let fixture: ComponentFixture<DealDetailModalComponent>;
  let component: DealDetailModalComponent;
  let mockDialogRef: { close: ReturnType<typeof vi.fn> };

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
    conditionalPrice: true,
    conditionalReason: 'loyalty_card',
    category: 'Produce',
    imageUrl: 'https://example.com/apples.png',
    sourceUrl: 'https://flipp.com/deals/101',
    flyerId: 'flyer-1',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    fetchedAt: '2026-11-27T10:00:00Z',
  };

  const initialDetailData: DealDetailData = {
    deal: mockDeal,
    isAdded: false,
  };

  beforeEach(() => {
    mockDialogRef = { close: vi.fn() };

    TestBed.configureTestingModule({
      imports: [DealDetailModalComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: initialDetailData },
        { provide: MatBottomSheetRef, useValue: null },
        { provide: MAT_BOTTOM_SHEET_DATA, useValue: null },
      ],
    });

    fixture = TestBed.createComponent(DealDetailModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders product details, merchant info, and validity dates (D-08)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(textOf(compiled.querySelector('.deal-title'))).toBe('Gala Apples 3lb bag');
    expect(textOf(compiled.querySelector('.merchant-name'))).toBe('Metro');
    expect(textOf(compiled.querySelector('.validity-dates'))).toBe('Nov 24 – Nov 30');
    expect(textOf(compiled.querySelector('.merchant-initial'))).toBe('M');
  });

  it('renders pricing hierarchy with sale price, strikethrough original, and discount badge (D-06)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(textOf(compiled.querySelector('.sale-price'))).toBe('$2.99');
    expect(textOf(compiled.querySelector('.original-price'))).toBe('$4.99');
    expect(textOf(compiled.querySelector('.discount-badge'))).toBe('-40% OFF');
    expect(textOf(compiled.querySelector('.conditional-terms-pill'))).toContain(
      'With loyalty card',
    );
  });

  it('renders external link to Flipp with secure target and rel attributes (A1, T-26-05)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const link = compiled.querySelector<HTMLAnchorElement>('.flipp-link-btn')!;
    expect(link).toBeTruthy();
    expect(link.href).toBe('https://flipp.com/deals/101');
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
  });

  it('emits add action when Add to Shopping List button is clicked (D-09)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const toggleBtn = compiled.querySelector<HTMLButtonElement>('.toggle-list-btn')!;
    toggleBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'add',
      deal: mockDeal,
    } satisfies DealDetailResult);
  });

  it('emits remove action when Remove from List button is clicked (D-12)', () => {
    component.isAdded.set(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const toggleBtn = compiled.querySelector<HTMLButtonElement>('.toggle-list-btn')!;
    expect(textOf(toggleBtn)).toContain('Remove from List');
    toggleBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'remove',
      deal: mockDeal,
    } satisfies DealDetailResult);
  });
});
