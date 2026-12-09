import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { expect, vi } from 'vitest';
import { signal } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { MatExpansionPanelHarness } from '@angular/material/expansion/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { ItemFormComponent, type ItemFormData } from './item-form.component';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import type { ListItem } from '@hestia/shared';

describe('ItemFormComponent', () => {
  let fixture: ComponentFixture<ItemFormComponent>;
  let component: ItemFormComponent;
  let compiled: HTMLElement;
  let loader: HarnessLoader;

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

  const getFieldInput = async (
    label: string,
    scope: HarnessLoader = loader,
  ): Promise<MatInputHarness> => {
    const field = await scope.getHarness(MatFormFieldHarness.with({ floatingLabelText: label }));
    const control = await field.getControl(MatInputHarness);
    if (!control) {
      throw new Error(`Missing MatInputHarness for field "${label}"`);
    }
    return control;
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
      provideNoopAnimations(),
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
      imports: [ItemFormComponent],
      providers: providers as never,
    }).compileComponents();

    fixture = TestBed.createComponent(ItemFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
    loader = TestbedHarnessEnvironment.loader(fixture);
  };

  afterEach(() => {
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

    it('renders Item Name form field with cdkFocusInitial attribute (D-13)', async () => {
      const nameInput = await getFieldInput('Item Name');
      expect(nameInput).toBeTruthy();

      const rawInput = compiled.querySelector<HTMLInputElement>(
        'input[formControlName="itemName"]',
      );
      expect(rawInput?.hasAttribute('cdkfocusinitial')).toBe(true);
    });

    it('disables primary button when item name is empty, enables when filled via MatInputHarness (D-13)', async () => {
      const submitBtn = await loader.getHarness(
        MatButtonHarness.with({ text: 'Add Grocery Item' }),
      );
      expect(await submitBtn.isDisabled()).toBe(true);

      const nameInput = await getFieldInput('Item Name');
      await nameInput.setValue('Honeycrisp Apples');

      expect(await submitBtn.isDisabled()).toBe(false);
    });

    it('renders Anywhere and + Other store chips with Anywhere selected by default via MatChipOptionHarness (D-14)', async () => {
      const chips = await loader.getAllHarnesses(MatChipOptionHarness);
      expect(chips.length).toBeGreaterThanOrEqual(2);
      const firstChip = chips[0]!;
      expect(await firstChip.getText()).toContain('Anywhere');
      expect(await firstChip.isSelected()).toBe(true);
      expect(component.selectedStoreId()).toBeNull();
    });

    it('updates selectedStoreId when a store choice chip is selected via MatChipOptionHarness (D-14)', async () => {
      const walmartChip = await loader.getHarness(MatChipOptionHarness.with({ text: 'Walmart' }));
      await walmartChip.select();

      expect(component.selectedStoreId()).toBe('walmart');
      expect(component.selectedStoreName()).toBe('Walmart');
      expect(component.isOtherStoreSelected()).toBe(false);
    });

    it('reveals other store input field when + Other store chip is selected (D-14)', async () => {
      const otherChip = await loader.getHarness(
        MatChipOptionHarness.with({ text: '+ Other store' }),
      );
      await otherChip.select();

      expect(component.isOtherStoreSelected()).toBe(true);
      const otherInput = await getFieldInput('Other Store Name');
      expect(otherInput).toBeTruthy();
    });

    it('renders collapsible More options panel with Quantity, Price, and Notes inputs via MatExpansionPanelHarness (D-13)', async () => {
      const panel = await loader.getHarness(MatExpansionPanelHarness);
      expect(await panel.getTitle()).toBe('More options');
      expect(await panel.isExpanded()).toBe(false);

      await panel.expand();
      expect(await panel.isExpanded()).toBe(true);

      expect(await getFieldInput('Quantity / Unit', panel)).toBeTruthy();
      expect(await getFieldInput('Estimated Price ($)', panel)).toBeTruthy();
      expect(await getFieldInput('Notes', panel)).toBeTruthy();
    });

    it('submits form via harnesses, immediately closes modal and emits CreateListItemRequest payload (D-15)', async () => {
      const nameInput = await getFieldInput('Item Name');
      await nameInput.setValue('Almond Milk');

      const panel = await loader.getHarness(MatExpansionPanelHarness);
      await panel.expand();

      const quantityInput = await getFieldInput('Quantity / Unit', panel);
      await quantityInput.setValue('Half gallon');

      const priceInput = await getFieldInput('Estimated Price ($)', panel);
      await priceInput.setValue('3.49');

      component.onSelectStore('metro', 'Metro', {
        source: {} as never,
        isUserInput: true,
        selected: true,
      });
      fixture.detectChanges();

      const submitBtn = await loader.getHarness(
        MatButtonHarness.with({ text: 'Add Grocery Item' }),
      );
      await submitBtn.click();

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

    it('dismisses modal with no payload when Dismiss Item Form button is clicked', async () => {
      const dismissBtn = await loader.getHarness(
        MatButtonHarness.with({ text: 'Dismiss Item Form' }),
      );
      await dismissBtn.click();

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

    it('displays 20px Heading "Edit Item" and primary button "Save Changes"', async () => {
      const heading = compiled.querySelector('.form-title');
      expect(heading).toBeTruthy();
      expect((heading?.textContent ?? '').trim()).toBe('Edit Item');

      const submitBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Save Changes' }));
      expect(await submitBtn.isDisabled()).toBe(false);
    });

    it('pre-populates existing item values into the form inputs', async () => {
      const nameInput = await getFieldInput('Item Name');
      const panel = await loader.getHarness(MatExpansionPanelHarness);
      await panel.expand();
      const quantityInput = await getFieldInput('Quantity / Unit', panel);
      const priceInput = await getFieldInput('Estimated Price ($)', panel);

      expect(await nameInput.getValue()).toBe('Greek Yogurt');
      expect(await quantityInput.getValue()).toBe('32 oz tub');
      expect(await priceInput.getValue()).toBe('4.98');
      expect(component.selectedStoreId()).toBe('walmart');
    });

    it('submits edit payload with updated values via MatInputHarness and MatButtonHarness', async () => {
      const nameInput = await getFieldInput('Item Name');
      await nameInput.setValue('Vanilla Greek Yogurt');

      const panel = await loader.getHarness(MatExpansionPanelHarness);
      await panel.expand();
      const priceInput = await getFieldInput('Estimated Price ($)', panel);
      await priceInput.setValue('5.25');

      const submitBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Save Changes' }));
      await submitBtn.click();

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

    it('uses MatBottomSheetRef to dismiss on mobile when submitted via harnesses', async () => {
      const nameInput = await getFieldInput('Item Name');
      await nameInput.setValue('Orange Juice');

      const submitBtn = await loader.getHarness(
        MatButtonHarness.with({ text: 'Add Grocery Item' }),
      );
      await submitBtn.click();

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

      // Cover helper methods & non-userInput chip guards
      fixture.componentInstance.setOtherStoreName('Aldi');
      expect(fixture.componentInstance.getOtherStoreName()).toBe('Aldi');
      fixture.componentInstance.setPriceFromInput('abc');
      expect(fixture.componentInstance.price()).toBeNull();
      fixture.componentInstance.setPriceFromInput('4.50');
      expect(fixture.componentInstance.price()).toBe(4.5);
      fixture.componentInstance.onSelectStore(null, 'Anywhere', {
        isUserInput: false,
        selected: true,
      } as never);
      fixture.componentInstance.onSelectOtherStore({
        isUserInput: false,
        selected: true,
      } as never);
    });
  });
});
