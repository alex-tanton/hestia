import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { expect, vi } from 'vitest';
import { provideAppInitializer, inject } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatIconRegistry } from '@angular/material/icon';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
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
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListItemRowComponent);
    component = fixture.componentInstance;
  });

  it('renders item row with name, quantity note, unchecked checkbox, and price chip', async () => {
    component.item = mockItem;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const checkbox = await loader.getHarness(MatCheckboxHarness);
    expect(await checkbox.isChecked()).toBe(false);
    expect(compiled.querySelector('.item-name-text')?.textContent).toContain('Avocados Hass');
    expect(compiled.querySelector('.quantity-note')?.textContent).toContain('3 count');
    expect(compiled.querySelector('.price-chip')?.textContent).toContain('$3.99');
    expect(compiled.querySelector('.list-item-row')?.classList.contains('item-bought')).toBe(false);
  });

  it('renders 50% opacity, checked checkbox, and strikethrough in-place when item is bought (LIST-02, D-09)', async () => {
    component.item = { ...mockItem, status: 'bought' };
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const checkbox = await loader.getHarness(MatCheckboxHarness);
    expect(await checkbox.isChecked()).toBe(true);

    const row = compiled.querySelector('.list-item-row');
    const nameText = compiled.querySelector('.item-name-text');
    expect(row?.classList.contains('item-bought')).toBe(true);
    expect(nameText?.classList.contains('text-strikethrough')).toBe(true);
  });

  it('emits toggleBought when MatCheckboxHarness is toggled', async () => {
    component.item = mockItem;
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const toggleSpy = vi.fn();
    component.toggleBought.subscribe(toggleSpy);

    const checkbox = await loader.getHarness(MatCheckboxHarness);
    await checkbox.toggle();

    expect(toggleSpy).toHaveBeenCalledWith(mockItem);
  });

  it('renders recipe source badge via MatIconHarness when contributingRecipeIds is present (D-06)', async () => {
    component.item = {
      ...mockItem,
      source: 'from_recipe',
      contributingRecipeIds: ['recipe-1'],
    };
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const recipeBadge = await loader.getHarness(MatIconHarness.with({ name: 'restaurant' }));
    expect(await recipeBadge.getName()).toBe('restaurant');
  });

  it('renders deal source badge via MatIconHarness when dealExternalId is present (D-06)', async () => {
    component.item = {
      ...mockItem,
      source: 'from_deal',
      dealExternalId: 'flipp-deal-999',
    };
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const dealBadge = await loader.getHarness(MatIconHarness.with({ name: 'sell' }));
    expect(await dealBadge.getName()).toBe('sell');
  });

  it('emits editItem when edit MatButtonHarness is clicked', async () => {
    component.item = mockItem;
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const editSpy = vi.fn();
    component.editItem.subscribe(editSpy);

    const editBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Edit item"]' }),
    );
    await editBtn.click();

    expect(editSpy).toHaveBeenCalledWith(mockItem);
  });

  it('renders bought strikethrough, unpriced/null quantityNote, conditionalPrice, and per-unit price', () => {
    component.item = {
      ...mockItem,
      status: 'bought',
      quantityNote: null,
      priceCents: null,
      conditionalPrice: true,
    };
    const hostEl = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(hostEl.textContent).toContain('Avocados Hass 3');

    component.item = {
      ...mockItem,
      priceCents: 299,
      priceUnit: 'lb',
    };
    fixture.detectChanges();
    expect(hostEl.textContent).toContain('$2.99');

    // Null item, null quantity, and deal source branches
    component.item = {
      ...mockItem,
      source: 'from_deal',
      dealExternalId: 'deal-1',
      quantityNote: null,
      quantity: null,
    };
    expect(component.isFromDeal()).toBe(true);
    expect(component.quantityDisplay()).toBeNull();

    component.item = null;
    expect(component.item).toBeNull();
    expect(component.isFromRecipe()).toBe(false);
    expect(component.isFromDeal()).toBe(false);
    expect(component.quantityDisplay()).toBeNull();
    expect(component.priceDisplay()).toBeNull();
    expect(component.checkboxAriaLabel()).toBe('Check off item from list');
    expect(component.dragAriaLabel()).toBe('Reorder item');
  });
});
