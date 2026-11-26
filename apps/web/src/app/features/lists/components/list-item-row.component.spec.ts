import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { ListItemRowComponent } from './list-item-row.component';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { ListItem } from '@hestia/shared';

describe('ListItemRowComponent', () => {
  let fixture: ComponentFixture<ListItemRowComponent>;
  let component: ListItemRowComponent;
  let compiled: HTMLElement;

  const mockItem: ListItem = {
    id: 'item-abc',
    listId: 'list-123',
    itemName: 'Avocados Hass',
    normalizedName: 'avocados hass',
    quantity: 3,
    quantityNote: '3 count',
    status: 'needed',
    barcode: null,
    addedBy: 'user-1',
    source: 'manual',
    merchantId: 'm-store-1',
    merchantName: 'Metro',
    dealExternalId: null,
    salePriceCents: null,
    regularPriceCents: 399,
    dealValidTo: null,
    priceUnit: 'each',
    conditionalPrice: false,
    priceCents: 399,
    originalSalePriceCents: null,
    repricedAt: null,
    contributingRecipeIds: [],
    createdAt: '2026-11-26T00:00:00Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListItemRowComponent],
      providers: [
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListItemRowComponent);
    component = fixture.componentInstance;
  });

  it('renders item row with name, quantity note, and price chip', () => {
    component.item = mockItem;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.item-name-text')?.textContent).toContain('Avocados Hass');
    expect(compiled.querySelector('.quantity-note')?.textContent).toContain('3 count');
    expect(compiled.querySelector('.price-chip')?.textContent).toContain('$3.99');
    expect(compiled.querySelector('.list-item-row')?.classList.contains('item-bought')).toBe(false);
  });

  it('renders 50% opacity and strikethrough in-place when item is bought (LIST-02, D-09)', () => {
    component.item = { ...mockItem, status: 'bought' };
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;

    const row = compiled.querySelector('.list-item-row');
    const nameText = compiled.querySelector('.item-name-text');

    expect(row?.classList.contains('item-bought')).toBe(true);
    expect(nameText?.classList.contains('text-strikethrough')).toBe(true);
  });

  it('emits toggleBought when checkbox is clicked', () => {
    component.item = mockItem;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;

    const toggleSpy = vi.fn();
    component.toggleBought.subscribe(toggleSpy);

    const checkboxInput = compiled.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    checkboxInput.click();
    fixture.detectChanges();

    expect(toggleSpy).toHaveBeenCalledWith(mockItem);
  });

  it('renders recipe source badge when contributingRecipeIds is present (D-06)', () => {
    component.item = {
      ...mockItem,
      source: 'from_recipe',
      contributingRecipeIds: ['recipe-1'],
    };
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;

    const recipeBadge = compiled.querySelector('mat-icon[svgIcon="restaurant"]');
    expect(recipeBadge).toBeTruthy();
  });

  it('renders deal source badge when dealExternalId is present (D-06)', () => {
    component.item = {
      ...mockItem,
      source: 'from_deal',
      dealExternalId: 'flipp-deal-999',
    };
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;

    const dealBadge = compiled.querySelector('mat-icon[svgIcon="sell"]');
    expect(dealBadge).toBeTruthy();
  });

  it('emits editItem when edit button is clicked', () => {
    component.item = mockItem;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;

    const editSpy = vi.fn();
    component.editItem.subscribe(editSpy);

    const editBtn = compiled.querySelector<HTMLButtonElement>('button[aria-label="Edit item"]')!;
    editBtn.click();

    expect(editSpy).toHaveBeenCalledWith(mockItem);
  });
});
