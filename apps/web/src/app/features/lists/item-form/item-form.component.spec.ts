import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { signal } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ItemFormComponent, type ItemFormData } from './item-form.component';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import type { ListItem } from '@hestia/shared';

describe('ItemFormComponent', () => {
  let fixture: ComponentFixture<ItemFormComponent>;
  let component: ItemFormComponent;
  let compiled: HTMLElement;

  let mockDialogRef: {
    close: ReturnType<typeof vi.fn>;
  };

  let mockBottomSheetRef: {
    dismiss: ReturnType<typeof vi.fn>;
  };

  let mockApiClient: {
    get: ReturnType<typeof vi.fn>;
  };

  let mockHouseholdService: {
    activeHouseholdId: ReturnType<typeof signal<string | null>>;
  };

  const createComponent = async (
    dialogData?: ItemFormData | null,
    sheetData?: ItemFormData | null,
    isSheet = false,
  ) => {
    mockDialogRef = { close: vi.fn() };
    mockBottomSheetRef = { dismiss: vi.fn() };
    mockApiClient = { get: vi.fn().mockResolvedValue([]) };
    mockHouseholdService = { activeHouseholdId: signal<string | null>('hh-1') };

    const providers: unknown[] = [
      { provide: ApiClientService, useValue: mockApiClient },
      { provide: ActiveHouseholdService, useValue: mockHouseholdService },
    ];

    if (isSheet) {
      providers.push(
        { provide: MatBottomSheetRef, useValue: mockBottomSheetRef },
        { provide: MAT_BOTTOM_SHEET_DATA, useValue: sheetData ?? null },
      );
    } else {
      providers.push(
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: dialogData ?? null },
      );
    }

    await TestBed.configureTestingModule({
      imports: [ItemFormComponent, BrowserAnimationsModule],
      providers: providers as never,
    }).compileComponents();

    fixture = TestBed.createComponent(ItemFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
  };

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });

  describe('Add Mode (New Item)', () => {
    beforeEach(async () => {
      await createComponent({ listId: 'list-100' });
    });

    it('displays 20px Heading "Add Grocery Item" (LIST-03, UI-SPEC)', () => {
      const heading = compiled.querySelector('.form-title');
      expect(heading).toBeTruthy();
      expect((heading?.textContent ?? '').trim()).toBe('Add Grocery Item');
    });

    it('auto-focuses Item Name input via cdkFocusInitial attribute (D-13)', () => {
      const nameInput = compiled.querySelector<HTMLInputElement>(
        'input[formControlName="itemName"]',
      );
      expect(nameInput).toBeTruthy();
      expect(nameInput?.hasAttribute('cdkfocusinitial')).toBe(true);
    });

    it('disables primary button when item name is empty, enables when filled (D-13)', () => {
      const submitBtn = compiled.querySelector<HTMLButtonElement>('button[type="submit"]');
      expect(submitBtn).toBeTruthy();
      expect(submitBtn?.disabled).toBe(true);

      component.form.controls.itemName.setValue('Honeycrisp Apples');
      fixture.detectChanges();

      expect(submitBtn?.disabled).toBe(false);
      expect((submitBtn?.textContent ?? '').trim()).toBe('Add Grocery Item');
    });

    it('renders Anywhere and favorite store chips with Anywhere selected by default (D-14)', () => {
      const chips = compiled.querySelectorAll('mat-chip-option');
      expect(chips.length).toBeGreaterThanOrEqual(2);
      const firstChip = chips[0];
      expect(firstChip).toBeTruthy();
      expect((firstChip?.textContent ?? '').trim()).toContain('Anywhere');
      expect(component.selectedStoreId()).toBeNull();
    });

    it('updates selectedStoreId when a store choice chip is clicked (D-14)', () => {
      component.onSelectStore('walmart', 'Walmart', {
        source: {} as never,
        isUserInput: true,
        selected: true,
      });
      fixture.detectChanges();

      expect(component.selectedStoreId()).toBe('walmart');
      expect(component.selectedStoreName()).toBe('Walmart');
      expect(component.isOtherStoreSelected()).toBe(false);
    });

    it('reveals other store input field when + Other store is selected (D-14)', () => {
      component.onSelectOtherStore({
        source: {} as never,
        isUserInput: true,
        selected: true,
      });
      fixture.detectChanges();

      expect(component.isOtherStoreSelected()).toBe(true);
      const otherField = compiled.querySelector('input[formControlName="otherStoreName"]');
      expect(otherField).toBeTruthy();
    });

    it('renders collapsible More options panel with Quantity, Price, and Notes inputs (D-13)', () => {
      const moreOptionsPanel = compiled.querySelector('.more-options-panel');
      expect(moreOptionsPanel).toBeTruthy();

      const quantityInput = compiled.querySelector('input[formControlName="quantityNote"]');
      const priceInput = compiled.querySelector('input[formControlName="price"]');
      const notesTextarea = compiled.querySelector('textarea[formControlName="notes"]');

      expect(quantityInput).toBeTruthy();
      expect(priceInput).toBeTruthy();
      expect(notesTextarea).toBeTruthy();
    });

    it('submits form, immediately closes modal and emits CreateListItemRequest payload (D-15)', () => {
      component.form.controls.itemName.setValue('Almond Milk');
      component.form.controls.quantityNote.setValue('Half gallon');
      component.form.controls.price.setValue(3.49);
      component.onSelectStore('metro', 'Metro', {
        source: {} as never,
        isUserInput: true,
        selected: true,
      });
      fixture.detectChanges();

      component.onSubmit();

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        action: 'create',
        data: {
          source: 'manual',
          itemName: 'Almond Milk',
          quantity: null,
          quantityNote: 'Half gallon',
          priceCents: 349,
          priceUnit: 'each',
          merchantId: 'metro',
          merchantName: 'Metro',
        },
      });
    });

    it('dismisses modal with no payload when dismiss button is tapped', () => {
      const dismissBtn = compiled.querySelector<HTMLButtonElement>('.form-actions button');
      dismissBtn?.click();

      expect(mockDialogRef.close).toHaveBeenCalledWith(undefined);
    });
  });

  describe('Edit Mode (Existing Item)', () => {
    const existingItem: ListItem = {
      id: 'item-edit-55',
      listId: 'list-100',
      itemName: 'Greek Yogurt',
      normalizedName: 'greek yogurt',
      quantity: 1,
      quantityNote: '32 oz tub',
      status: 'needed',
      barcode: null,
      addedBy: 'user-1',
      source: 'manual',
      merchantId: 'walmart',
      merchantName: 'Walmart',
      dealExternalId: null,
      salePriceCents: null,
      regularPriceCents: 498,
      dealValidTo: null,
      priceUnit: 'each',
      conditionalPrice: false,
      priceCents: 498,
      originalSalePriceCents: null,
      repricedAt: null,
      contributingRecipeIds: [],
      createdAt: '2026-11-26T00:00:00Z',
    };

    beforeEach(async () => {
      await createComponent({
        listId: 'list-100',
        item: existingItem,
        itemId: existingItem.id,
      });
    });

    it('displays 20px Heading "Edit Item" and primary button "Save Changes"', () => {
      const heading = compiled.querySelector('.form-title');
      expect(heading).toBeTruthy();
      expect((heading?.textContent ?? '').trim()).toBe('Edit Item');

      const submitBtn = compiled.querySelector<HTMLButtonElement>('button[type="submit"]');
      expect(submitBtn).toBeTruthy();
      expect((submitBtn?.textContent ?? '').trim()).toBe('Save Changes');
    });

    it('pre-populates existing item values into the form', () => {
      expect(component.form.controls.itemName.value).toBe('Greek Yogurt');
      expect(component.form.controls.quantityNote.value).toBe('32 oz tub');
      expect(component.form.controls.price.value).toBe(4.98);
      expect(component.selectedStoreId()).toBe('walmart');
    });

    it('submits edit payload with updated values and emits UpdateListItemRequest', () => {
      component.form.controls.itemName.setValue('Vanilla Greek Yogurt');
      component.form.controls.price.setValue(5.25);
      fixture.detectChanges();

      component.onSubmit();

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        action: 'edit',
        itemId: 'item-edit-55',
        data: {
          itemName: 'Vanilla Greek Yogurt',
          quantityNote: '32 oz tub',
          priceCents: 525,
          merchantId: 'walmart',
          merchantName: 'Walmart',
        },
      });
    });
  });

  describe('MatBottomSheet Presentation Form Factor (Mobile)', () => {
    beforeEach(async () => {
      await createComponent(null, { listId: 'list-mobile-1' }, true);
    });

    it('uses MatBottomSheetRef to dismiss on mobile when submitted', () => {
      component.form.controls.itemName.setValue('Orange Juice');
      fixture.detectChanges();

      component.onSubmit();

      expect(mockBottomSheetRef.dismiss).toHaveBeenCalledWith({
        action: 'create',
        data: {
          source: 'manual',
          itemName: 'Orange Juice',
          quantity: null,
          quantityNote: null,
          priceCents: null,
          priceUnit: 'each',
          merchantId: null,
          merchantName: null,
        },
      });
    });
  });
});
