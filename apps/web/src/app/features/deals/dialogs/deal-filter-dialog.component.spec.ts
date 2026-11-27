import { describe, expect, it, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import {
  DealFilterDialogComponent,
  type DealFilterData,
  type DealFilterResult,
} from './deal-filter-dialog.component';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';

function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').trim();
}

describe('DealFilterDialogComponent', () => {
  let fixture: ComponentFixture<DealFilterDialogComponent>;
  let component: DealFilterDialogComponent;
  let mockDialogRef: { close: ReturnType<typeof vi.fn> };

  const initialFilterData: DealFilterData = {
    sort: 'price',
    scope: 'all',
    minPrice: 2.5,
    maxPrice: 10,
  };

  beforeEach(() => {
    mockDialogRef = { close: vi.fn() };

    TestBed.configureTestingModule({
      imports: [DealFilterDialogComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: initialFilterData },
        { provide: MatBottomSheetRef, useValue: null },
        { provide: MAT_BOTTOM_SHEET_DATA, useValue: null },
      ],
    });

    fixture = TestBed.createComponent(DealFilterDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('hydrates filter inputs from injected data (D-04)', () => {
    expect(component.selectedSort()).toBe('price');
    expect(component.selectedScope()).toBe('all');
    expect(component.minPrice()).toBe(2.5);
    expect(component.maxPrice()).toBe(10);
  });

  it('validates price bounds and shows error when min > max (D-04)', () => {
    component.minPrice.set(15);
    component.maxPrice.set(10);
    fixture.detectChanges();

    expect(component.isPriceRangeInvalid()).toBe(true);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(textOf(compiled.querySelector('.price-error-text'))).toBe(
      'Lowest price must not exceed highest price.',
    );

    const applyBtn = compiled.querySelector<HTMLButtonElement>('.apply-btn')!;
    expect(applyBtn.disabled).toBe(true);
  });

  it('resets filters when Reset Filters button is clicked (UI-SPEC)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const resetBtn = compiled.querySelector<HTMLButtonElement>('.reset-btn')!;
    resetBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'reset',
      sort: 'relevance',
      scope: 'favorites',
      minPrice: null,
      maxPrice: null,
    } satisfies DealFilterResult);
  });

  it('applies updated filters when Apply Filters button is clicked (D-04)', () => {
    component.minPrice.set(1.5);
    component.maxPrice.set(8.0);
    component.selectedSort.set('price');
    component.selectedScope.set('favorites');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const applyBtn = compiled.querySelector<HTMLButtonElement>('.apply-btn')!;
    applyBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'apply',
      sort: 'price',
      scope: 'favorites',
      minPrice: 1.5,
      maxPrice: 8.0,
    } satisfies DealFilterResult);
  });
});
