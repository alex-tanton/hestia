import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import type { CdkDragDrop } from '@angular/cdk/drag-drop';
import type { ListItem, StoreGroup } from '@hestia/shared';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import { StoreGroupPanelComponent } from './store-group-panel.component';

const idbStore = new Map<string, unknown>();
vi.mock('idb-keyval', () => ({
  get: vi.fn((key: string) => Promise.resolve(idbStore.get(key))),
  set: vi.fn((key: string, val: unknown) => {
    idbStore.set(key, val);
    return Promise.resolve();
  }),
}));

describe('StoreGroupPanelComponent', () => {
  let fixture: ComponentFixture<StoreGroupPanelComponent>;
  let comp: StoreGroupPanelComponent;

  const makeItem = (id: string, name: string): ListItem => ({
    id,
    listId: 'list-1',
    itemName: name,
    normalizedName: name.toLowerCase(),
    quantity: 1,
    quantityNote: null,
    status: 'needed',
    barcode: null,
    addedBy: 'u1',
    source: 'manual',
    merchantId: 'm-1',
    merchantName: 'No Frills',
    dealExternalId: null,
    salePriceCents: null,
    regularPriceCents: 200,
    dealValidTo: null,
    priceUnit: 'each',
    conditionalPrice: false,
    priceCents: 200,
    originalSalePriceCents: null,
    repricedAt: null,
    contributingRecipeIds: [],
    createdAt: '2026-11-26T00:00:00Z',
  });

  const group: StoreGroup = {
    merchantId: 'm-1',
    merchantName: 'No Frills',
    subtotalCents: 400,
    unpricedCount: 0,
    items: [makeItem('i1', 'Apples'), makeItem('i2', 'Bananas')],
  };

  beforeEach(() => {
    idbStore.clear();
    TestBed.configureTestingModule({
      imports: [StoreGroupPanelComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });
    fixture = TestBed.createComponent(StoreGroupPanelComponent);
    comp = fixture.componentInstance;
    comp.listId = 'list-1';
  });

  it('sorts items by saved IDB order and persists drag-and-drop reordering', async () => {
    idbStore.set('aisle_order_list-1_m-1', ['i2', 'i1']);
    comp.storeGroup = group;
    fixture.detectChanges();

    await vi.waitFor(() => {
      expect(comp.items().map((i) => i.id)).toEqual(['i2', 'i1']);
    });

    await comp.onItemDropped({ previousIndex: 0, currentIndex: 0 } as CdkDragDrop<ListItem[]>);
    await comp.onItemDropped({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<ListItem[]>);
    expect(comp.items().map((i) => i.id)).toEqual(['i1', 'i2']);
    expect(idbStore.get('aisle_order_list-1_m-1')).toEqual(['i1', 'i2']);

    // Null storeGroup and ngOnChanges
    comp.storeGroup = null;
    comp.ngOnChanges({
      storeGroup: {
        previousValue: group,
        currentValue: null,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    expect(comp.subtotalDisplay()).toBe('$0.00');
    expect(comp.storeKey()).toBe('anywhere');
    expect(comp.items()).toEqual([]);
  });
});
