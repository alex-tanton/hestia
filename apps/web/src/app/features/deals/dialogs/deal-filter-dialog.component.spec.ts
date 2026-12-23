import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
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
  let loader: HarnessLoader;
  let mockDialogRef: { close: ReturnType<typeof vi.fn> };

  const initialFilterData: DealFilterData = {
    sort: 'price',
    scope: 'all',
    minPrice: 2.5,
    maxPrice: 10,
  };

  beforeEach(async () => {
    mockDialogRef = { close: vi.fn() };

    await TestBed.configureTestingModule({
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
    }).compileComponents();

    fixture = TestBed.createComponent(DealFilterDialogComponent);
    component = fixture.componentInstance;
    loader = TestbedHarnessEnvironment.loader(fixture);
    fixture.detectChanges();
  });

  it('hydrates filter inputs from injected data (D-04)', async () => {
    expect(component.selectedSort()).toBe('price');
    expect(component.selectedScope()).toBe('all');
    expect(component.minPrice()).toBe(2.5);
    expect(component.maxPrice()).toBe(10);

    const chips = await loader.getAllHarnesses(MatChipOptionHarness);
    expect(chips.length).toBe(4);
    expect(await chips[1]!.isSelected()).toBe(true); // Price: Low to High
    expect(await chips[3]!.isSelected()).toBe(true); // All Stores
  });

  it('validates price bounds and shows error when min > max (D-04)', async () => {
    const minField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Min Price' }),
    );
    const maxField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Max Price' }),
    );
    const minInput = await minField.getControl(MatInputHarness);
    const maxInput = await maxField.getControl(MatInputHarness);

    await minInput!.setValue('15');
    await maxInput!.setValue('10');
    fixture.detectChanges();

    expect(component.isPriceRangeInvalid()).toBe(true);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(textOf(compiled.querySelector('.price-error-text'))).toBe(
      'Lowest price must not exceed highest price.',
    );

    const applyBtn = await loader.getHarness(MatButtonHarness.with({ selector: '.apply-btn' }));
    expect(await applyBtn.isDisabled()).toBe(true);
  });

  it('resets filters when Reset Filters button is clicked (UI-SPEC)', async () => {
    const resetBtn = await loader.getHarness(MatButtonHarness.with({ selector: '.reset-btn' }));
    await resetBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'reset',
      sort: 'relevance',
      scope: 'favorites',
      minPrice: null,
      maxPrice: null,
    } satisfies DealFilterResult);
  });

  it('applies updated filters when Apply Filters button is clicked (D-04)', async () => {
    const minField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Min Price' }),
    );
    const maxField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Max Price' }),
    );
    const minInput = await minField.getControl(MatInputHarness);
    const maxInput = await maxField.getControl(MatInputHarness);

    await minInput!.setValue('1.5');
    await maxInput!.setValue('8');

    const favChip = await loader.getHarness(MatChipOptionHarness.with({ text: 'Favorite Stores' }));
    await favChip.select();
    fixture.detectChanges();

    const applyBtn = await loader.getHarness(MatButtonHarness.with({ selector: '.apply-btn' }));
    await applyBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'apply',
      sort: 'price',
      scope: 'favorites',
      minPrice: 1.5,
      maxPrice: 8.0,
    } satisfies DealFilterResult);

    // Invalid range guard, empty price inputs, reset, dismiss, and non-userInput chips
    component.onMinPriceInput('10');
    component.onMaxPriceInput('5');
    expect(component.isPriceRangeInvalid()).toBe(true);
    mockDialogRef.close.mockClear();
    component.onApply();
    expect(mockDialogRef.close).not.toHaveBeenCalled();

    component.onMinPriceInput('');
    component.onMaxPriceInput('');
    expect(component.minPrice()).toBeNull();
    expect(component.maxPrice()).toBeNull();

    component.onSortChange('relevance', { isUserInput: false, selected: true } as never);
    component.onScopeChange('all', { isUserInput: false, selected: true } as never);
    component.onReset();
    expect(mockDialogRef.close).toHaveBeenCalledWith(expect.objectContaining({ action: 'reset' }));
    component.onDismiss();
    expect(mockDialogRef.close).toHaveBeenCalledWith(undefined);
  });
});
