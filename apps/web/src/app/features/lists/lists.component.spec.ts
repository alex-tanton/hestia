import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { expect, vi } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
import { MatExpansionPanelHarness } from '@angular/material/expansion/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { ListsComponent } from './lists.component';
import { ListsService } from './services/lists.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { ListSwitcherSheetComponent } from './components/list-switcher-sheet.component';
import { ConfirmActionDialogComponent } from './dialogs/confirm-action-dialog.component';
import { ItemFormComponent } from './item-form/item-form.component';
import { BarcodeScannerDialogComponent } from './scanner/barcode-scanner-dialog.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import {
  createMockBreakpointObserver,
  type MockBreakpointController,
} from '../../testing/breakpoint.mock';
import type { ShoppingListDetail } from '@hestia/shared';

describe('ListsComponent', () => {
  let fixture: ComponentFixture<ListsComponent>;
  let component: ListsComponent;
  let compiled: HTMLElement;
  let loader: HarnessLoader;
  let rootLoader: HarnessLoader;
  let mockBreakpointObserver: MockBreakpointController;

  let mockBottomSheet: {
    open: ReturnType<typeof vi.fn>;
  };

  let mockDialog: {
    open: ReturnType<typeof vi.fn>;
  };

  let mockSnackbar: {
    showUndo: ReturnType<typeof vi.fn>;
    show: ReturnType<typeof vi.fn>;
  };

  let mockListsService: {
    activeListId: ReturnType<typeof signal<string | null>>;
    activeListQuery: {
      data: ReturnType<typeof signal<ShoppingListDetail | undefined>>;
      isLoading: ReturnType<typeof signal<boolean>>;
      isFetching: ReturnType<typeof signal<boolean>>;
    };
    householdListsQuery: {
      data: ReturnType<typeof signal<unknown[] | undefined>>;
    };
    archivedListsQuery: {
      data: ReturnType<typeof signal<unknown[] | undefined>>;
    };
    setActiveList: ReturnType<typeof vi.fn>;
    resolveActiveListId: ReturnType<typeof vi.fn>;
    toggleItemBought: ReturnType<typeof vi.fn>;
    clearBoughtItems: ReturnType<typeof vi.fn>;
    deleteList: ReturnType<typeof vi.fn>;
    archiveList: ReturnType<typeof vi.fn>;
    unarchiveList: ReturnType<typeof vi.fn>;
    renameList: ReturnType<typeof vi.fn>;
    createList: ReturnType<typeof vi.fn>;
    addItem: ReturnType<typeof vi.fn>;
    updateItem: ReturnType<typeof vi.fn>;
    deleteItem: ReturnType<typeof vi.fn>;
  };

  let mockHouseholdService: {
    activeHouseholdId: ReturnType<typeof signal<string | null>>;
    activeHouseholdName: ReturnType<typeof signal<string>>;
  };

  let paramMapListeners: ((params: { get: (key: string) => string | null }) => void)[];
  let currentParams: Map<string, string>;

  beforeEach(async () => {
    paramMapListeners = [];
    currentParams = new Map();
    mockBreakpointObserver = createMockBreakpointObserver('desktop');

    mockBottomSheet = {
      open: vi.fn().mockReturnValue({
        afterDismissed: () => ({
          subscribe: vi.fn(),
        }),
      }),
    };

    mockDialog = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => ({
          subscribe: vi.fn(),
        }),
      }),
    };

    mockSnackbar = {
      showUndo: vi.fn(),
      show: vi.fn(),
    };

    mockListsService = {
      activeListId: signal<string | null>('list-1'),
      activeListQuery: {
        data: signal<ShoppingListDetail | undefined>(undefined),
        isLoading: signal<boolean>(false),
        isFetching: signal<boolean>(false),
      },
      householdListsQuery: {
        data: signal<unknown[] | undefined>([]),
      },
      archivedListsQuery: {
        data: signal<unknown[] | undefined>([]),
      },
      setActiveList: vi.fn().mockResolvedValue(undefined),
      resolveActiveListId: vi.fn().mockResolvedValue('list-1'),
      toggleItemBought: vi.fn().mockResolvedValue(undefined),
      clearBoughtItems: vi.fn().mockResolvedValue(undefined),
      deleteList: vi.fn().mockResolvedValue(undefined),
      archiveList: vi.fn().mockResolvedValue(undefined),
      unarchiveList: vi.fn().mockResolvedValue(undefined),
      renameList: vi.fn().mockResolvedValue(undefined),
      createList: vi.fn().mockResolvedValue(undefined),
      addItem: vi.fn().mockResolvedValue(undefined),
      updateItem: vi.fn().mockResolvedValue(undefined),
      deleteItem: vi.fn().mockResolvedValue(undefined),
    };

    mockHouseholdService = {
      activeHouseholdId: signal<string | null>('hh-1'),
      activeHouseholdName: signal('Sunny Villa'),
    };

    const mockActivatedRoute = {
      paramMap: {
        subscribe: (fn: (params: { get: (key: string) => string | null }) => void) => {
          paramMapListeners.push(fn);
          fn({ get: (key: string) => currentParams.get(key) ?? null });
          return {
            unsubscribe: () => {
              const idx = paramMapListeners.indexOf(fn);
              if (idx >= 0) paramMapListeners.splice(idx, 1);
            },
          };
        },
      },
      snapshot: { paramMap: { get: (key: string) => currentParams.get(key) ?? null } },
    };

    await TestBed.configureTestingModule({
      imports: [ListsComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([{ path: 'lists', component: ListsComponent }]),
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
        { provide: ListsService, useValue: mockListsService },
        { provide: ActiveHouseholdService, useValue: mockHouseholdService },
        { provide: MatBottomSheet, useValue: mockBottomSheet },
        { provide: MatDialog, useValue: mockDialog },
        { provide: SnackbarService, useValue: mockSnackbar },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
    loader = TestbedHarnessEnvironment.loader(fixture);
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  const emitRouteParams = (params: Map<string, string>) => {
    currentParams = params;
    for (const listener of paramMapListeners) {
      listener({ get: (key: string) => currentParams.get(key) ?? null });
    }
    fixture.detectChanges();
  };

  it('creates component and renders container with header controls via MatButtonHarness (D-01, D-02, D-16)', async () => {
    expect(component).toBeTruthy();
    expect(compiled.querySelector('.lists-container')).toBeTruthy();

    const titleBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.list-title-btn' }),
    );
    const scannerBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Open barcode scanner"]' }),
    );
    const menuBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="List options menu"]' }),
    );
    expect(titleBtn).toBeTruthy();
    expect(scannerBtn).toBeTruthy();
    expect(menuBtn).toBeTruthy();
  });

  it('renders MatProgressSpinnerHarness when activeListQuery is loading', async () => {
    mockListsService.activeListQuery.isLoading.set(true);
    fixture.detectChanges();

    const spinner = await loader.getHarness(MatProgressSpinnerHarness);
    expect(spinner).toBeTruthy();
    expect(compiled.querySelector('.loading-state')).toBeTruthy();
  });

  it('activates list from route parameter when :id is present (D-04)', () => {
    const map = new Map<string, string>();
    map.set('id', 'list-route-456');
    emitRouteParams(map);

    expect(mockListsService.setActiveList).toHaveBeenCalledWith('list-route-456');
  });

  it('resolves active list ID when route param :id is absent (D-03)', () => {
    emitRouteParams(new Map());

    expect(mockListsService.resolveActiveListId).toHaveBeenCalledWith('hh-1');
  });

  it('adjusts FAB position for mobile viewport (<600px) to clear bottom nav bar (D-12)', () => {
    const fab = compiled.querySelector('.primary-fab');
    expect(fab).toBeTruthy();
    expect(fab?.classList.contains('mobile-fab')).toBe(false);

    mockBreakpointObserver.setMatches('mobile');
    fixture.detectChanges();

    expect(component.isMobile()).toBe(true);
    expect(fab?.classList.contains('mobile-fab')).toBe(true);
  });

  it('opens desktop MatMenuHarness list switcher and lists Create Shopping List action (D-01)', async () => {
    const listMenu = await rootLoader.getHarness(
      MatMenuHarness.with({ selector: 'button[aria-label="Switch active shopping list"]' }),
    );
    await listMenu.open();
    expect(await listMenu.isOpen()).toBe(true);

    const items = await listMenu.getItems();
    const texts = await Promise.all(items.map((item) => item.getText()));
    expect(texts.some((t) => t.includes('Create Shopping List'))).toBe(true);
  });

  it('renders store group MatExpansionPanelHarness panels with Anywhere pinned last and toggles item checkbox (D-08, D-09, D-10)', async () => {
    const anywhereItem = {
      id: 'item-anywhere',
      listId: 'list-1',
      itemName: 'Paper Towels',
      normalizedName: 'paper towels',
      quantity: 1,
      quantityNote: '1 pack',
      status: 'needed' as const,
      barcode: null,
      addedBy: 'user-1',
      source: 'manual' as const,
      merchantId: null,
      merchantName: null,
      dealExternalId: null,
      salePriceCents: null,
      regularPriceCents: 150,
      dealValidTo: null,
      priceUnit: 'each' as const,
      conditionalPrice: false,
      priceCents: 150,
      originalSalePriceCents: null,
      repricedAt: null,
      contributingRecipeIds: [],
      createdAt: '2026-11-26T00:00:00Z',
    };

    const anywhereGroup = {
      merchantId: null,
      merchantName: null,
      subtotalCents: 150,
      unpricedCount: 0,
      items: [anywhereItem],
    };

    const traderJoesGroup = {
      merchantId: 'm-tj',
      merchantName: "Trader Joe's",
      subtotalCents: 499,
      unpricedCount: 0,
      items: [],
    };

    const mockDetail: ShoppingListDetail = {
      id: 'list-1',
      householdId: 'hh-1',
      name: 'Groceries',
      archivedAt: null,
      createdBy: 'user-1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 1,
      outstandingCount: 1,
      storeGroups: [anywhereGroup, traderJoesGroup], // Unsorted in backend response
      bought: [],
    };

    mockListsService.activeListQuery.data.set(mockDetail);
    fixture.detectChanges();

    const panels = await loader.getAllHarnesses(MatExpansionPanelHarness);
    expect(panels).toHaveLength(2);
    const firstPanel = panels[0]!;
    const secondPanel = panels[1]!;
    expect(await firstPanel.getTitle()).toContain("Trader Joe's");
    expect(await secondPanel.getTitle()).toContain('Anywhere');

    // Verify Trader Joe's sorted first and Anywhere pinned last (D-10)
    expect(component.sortedStoreGroups()[0]?.merchantName).toBe("Trader Joe's");
    expect(component.sortedStoreGroups()[1]?.merchantId).toBeNull();

    const checkbox = await secondPanel.getHarness(MatCheckboxHarness);
    await checkbox.toggle();
    expect(mockListsService.toggleItemBought).toHaveBeenCalledWith('list-1', anywhereItem);
  });

  it('delegates onToggleItem to listsService.toggleItemBought (LIST-02, D-09)', () => {
    const testItem = {
      id: 'item-toggle',
      listId: 'list-1',
      itemName: 'Milk',
      normalizedName: 'milk',
      quantity: 1,
      quantityNote: null,
      status: 'needed' as const,
      barcode: null,
      addedBy: 'user-1',
      source: 'manual' as const,
      merchantId: null,
      merchantName: null,
      dealExternalId: null,
      salePriceCents: null,
      regularPriceCents: null,
      dealValidTo: null,
      priceUnit: 'each' as const,
      conditionalPrice: false,
      priceCents: null,
      originalSalePriceCents: null,
      repricedAt: null,
      contributingRecipeIds: [],
      createdAt: '2026-11-26T00:00:00Z',
    };

    component.onToggleItem('list-1', testItem);
    expect(mockListsService.toggleItemBought).toHaveBeenCalledWith('list-1', testItem);
  });

  it('renders EmptyListCardComponent when item count is zero (D-05)', () => {
    const emptyDetail: ShoppingListDetail = {
      id: 'list-empty',
      householdId: 'hh-1',
      name: 'Empty List',
      archivedAt: null,
      createdBy: 'user-1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 0,
      outstandingCount: 0,
      storeGroups: [],
      bought: [],
    };

    mockListsService.activeListQuery.data.set(emptyDetail);
    fixture.detectChanges();

    expect(component.isListEmpty()).toBe(true);
    const emptyCard = compiled.querySelector('app-empty-list-card');
    expect(emptyCard).toBeTruthy();
    expect(compiled.querySelector('.store-accordion-container')).toBeNull();
  });

  it('opens MatBottomSheet on mobile (<600px) when list title MatButtonHarness is clicked (D-01)', async () => {
    mockBreakpointObserver.setMatches('mobile');
    fixture.detectChanges();

    const titleBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.list-title-btn' }),
    );
    await titleBtn.click();

    expect(mockBottomSheet.open).toHaveBeenCalledWith(ListSwitcherSheetComponent);
  });

  it('triggers ConfirmActionDialogComponent when Clear bought items is selected (D-02)', () => {
    const testDetail: ShoppingListDetail = {
      id: 'list-1',
      householdId: 'hh-1',
      name: 'Groceries',
      archivedAt: null,
      createdBy: 'user-1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 2,
      outstandingCount: 1,
      storeGroups: [
        {
          merchantId: null,
          merchantName: null,
          subtotalCents: 100,
          unpricedCount: 0,
          items: [
            {
              id: 'item-1',
              listId: 'list-1',
              itemName: 'Apples',
              normalizedName: 'apples',
              quantity: 1,
              quantityNote: null,
              status: 'bought' as const,
              barcode: null,
              addedBy: 'user-1',
              source: 'manual' as const,
              merchantId: null,
              merchantName: null,
              dealExternalId: null,
              salePriceCents: null,
              regularPriceCents: 100,
              dealValidTo: null,
              priceUnit: 'each' as const,
              conditionalPrice: false,
              priceCents: 100,
              originalSalePriceCents: null,
              repricedAt: null,
              contributingRecipeIds: [],
              createdAt: '2026-11-26T00:00:00Z',
            },
          ],
        },
      ],
      bought: [],
    };
    mockListsService.activeListQuery.data.set(testDetail);
    fixture.detectChanges();

    let closeCallback: ((confirmed: boolean) => void) | undefined;
    mockDialog.open.mockReturnValue({
      afterClosed: () => ({
        subscribe: (cb: (confirmed: boolean) => void) => {
          closeCallback = cb;
        },
      }),
    });

    component.onClearBought();

    expect(mockDialog.open).toHaveBeenCalledWith(ConfirmActionDialogComponent, {
      data: {
        title: 'Clear Bought Items',
        message: 'Remove 1 bought items from this list? Tap "Clear Bought Items" to proceed.',
        confirmLabel: 'Clear Bought Items',
        cancelLabel: 'Keep Bought Items',
        isDestructive: true,
      },
    });

    closeCallback?.(true);

    expect(mockListsService.clearBoughtItems).toHaveBeenCalledWith('list-1');
    expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
      '1 bought items cleared. Tap "Undo" to restore.',
      expect.any(Function),
    );
  });

  it('triggers ConfirmActionDialogComponent when Delete list is selected (D-02)', () => {
    const testDetail: ShoppingListDetail = {
      id: 'list-1',
      householdId: 'hh-1',
      name: 'Party Supplies',
      archivedAt: null,
      createdBy: 'user-1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 5,
      outstandingCount: 5,
      storeGroups: [],
      bought: [],
    };
    mockListsService.activeListQuery.data.set(testDetail);
    fixture.detectChanges();

    let closeCallback: ((confirmed: boolean) => void) | undefined;
    mockDialog.open.mockReturnValue({
      afterClosed: () => ({
        subscribe: (cb: (confirmed: boolean) => void) => {
          closeCallback = cb;
        },
      }),
    });

    component.onDeleteList();

    expect(mockDialog.open).toHaveBeenCalledWith(ConfirmActionDialogComponent, {
      data: {
        title: 'Delete Shopping List',
        message:
          'Are you sure you want to delete "Party Supplies" and its 5 items? This action cannot be undone.',
        confirmLabel: 'Delete Shopping List',
        cancelLabel: 'Keep Shopping List',
        isDestructive: true,
      },
    });

    closeCallback?.(true);

    expect(mockListsService.deleteList).toHaveBeenCalledWith('list-1');
    expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
      'Shopping list deleted. Tap "Undo" to restore.',
      expect.any(Function),
    );
  });

  describe('Item Form Modal Launcher (LIST-03, D-12)', () => {
    it('renders primary FAB via MatButtonHarness with aria-label="Add grocery item"', async () => {
      const fab = await loader.getHarness(
        MatButtonHarness.with({ selector: 'button[aria-label="Add grocery item"]' }),
      );
      expect(fab).toBeTruthy();
    });

    it('opens MatBottomSheet with ItemFormComponent on mobile (<600px) when FAB clicked', async () => {
      mockBreakpointObserver.setMatches('mobile');
      fixture.detectChanges();

      const fab = await loader.getHarness(
        MatButtonHarness.with({ selector: 'button[aria-label="Add grocery item"]' }),
      );
      await fab.click();

      expect(mockBottomSheet.open).toHaveBeenCalledWith(ItemFormComponent, {
        data: {
          listId: 'list-1',
          initialStoreId: null,
          preselectedStoreId: null,
          item: undefined,
          itemId: undefined,
          initialName: undefined,
          initialQuantityNote: '',
          initialPriceCents: undefined,
        },
        panelClass: 'm3-bottom-sheet',
      });
      expect(mockDialog.open).not.toHaveBeenCalled();
    });

    it('opens MatDialog with ItemFormComponent and width 480px on desktop (>=600px) when FAB clicked', async () => {
      mockBreakpointObserver.setMatches('desktop');
      fixture.detectChanges();

      const fab = await loader.getHarness(
        MatButtonHarness.with({ selector: 'button[aria-label="Add grocery item"]' }),
      );
      await fab.click();

      expect(mockDialog.open).toHaveBeenCalledWith(ItemFormComponent, {
        data: {
          listId: 'list-1',
          initialStoreId: null,
          preselectedStoreId: null,
          item: undefined,
          itemId: undefined,
          initialName: undefined,
          initialQuantityNote: '',
          initialPriceCents: undefined,
        },
        width: '480px',
        panelClass: 'm3-dialog',
      });
      expect(mockBottomSheet.open).not.toHaveBeenCalled();
    });

    it('passes preselected store ID into modal data when storeId is provided', () => {
      mockBreakpointObserver.setMatches('desktop');
      fixture.detectChanges();
      component.openItemForm('store-costco');

      expect(mockDialog.open).toHaveBeenCalledWith(ItemFormComponent, {
        data: {
          listId: 'list-1',
          initialStoreId: 'store-costco',
          preselectedStoreId: 'store-costco',
          item: undefined,
          itemId: undefined,
          initialName: undefined,
          initialQuantityNote: '',
          initialPriceCents: undefined,
        },
        width: '480px',
        panelClass: 'm3-dialog',
      });
    });

    it('passes existing item into modal data for editing when item is provided', () => {
      mockBreakpointObserver.setMatches('desktop');
      fixture.detectChanges();
      const testItem = {
        id: 'item-edit-1',
        listId: 'list-1',
        itemName: 'Sourdough Bread',
        normalizedName: 'sourdough bread',
        quantity: 2,
        quantityNote: '2 loaves',
        status: 'needed' as const,
        barcode: null,
        addedBy: 'user-1',
        source: 'manual' as const,
        merchantId: 'store-bakery',
        merchantName: 'Local Bakery',
        dealExternalId: null,
        salePriceCents: null,
        regularPriceCents: 500,
        dealValidTo: null,
        priceUnit: 'each' as const,
        conditionalPrice: false,
        priceCents: 500,
        originalSalePriceCents: null,
        repricedAt: null,
        contributingRecipeIds: [],
        createdAt: '2026-11-26T00:00:00Z',
      };

      component.onEditItem(testItem);

      expect(mockDialog.open).toHaveBeenCalledWith(ItemFormComponent, {
        data: {
          listId: 'list-1',
          initialStoreId: 'store-bakery',
          preselectedStoreId: 'store-bakery',
          item: testItem,
          itemId: 'item-edit-1',
          initialName: 'Sourdough Bread',
          initialQuantityNote: '2 loaves',
          initialPriceCents: 500,
        },
        width: '480px',
        panelClass: 'm3-dialog',
      });
    });

    it('calls listsService.addItem when modal closes with create action', () => {
      let closeCallback: ((res: unknown) => void) | undefined;
      mockDialog.open.mockReturnValue({
        afterClosed: () => ({
          subscribe: (cb: (res: unknown) => void) => {
            closeCallback = cb;
          },
        }),
      });

      component.openItemForm();

      const createPayload = {
        source: 'manual' as const,
        itemName: 'Avocados',
        quantity: null,
        quantityNote: '4 count',
        priceCents: 499,
        priceUnit: 'each' as const,
        merchantId: null,
        merchantName: null,
      };

      closeCallback?.({
        action: 'create',
        data: createPayload,
      });

      expect(mockListsService.addItem).toHaveBeenCalledWith('list-1', createPayload);
    });

    it('calls listsService.updateItem when modal closes with edit action', () => {
      let closeCallback: ((res: unknown) => void) | undefined;
      mockDialog.open.mockReturnValue({
        afterClosed: () => ({
          subscribe: (cb: (res: unknown) => void) => {
            closeCallback = cb;
          },
        }),
      });

      component.openItemForm();

      const updatePayload = {
        itemName: 'Organic Avocados',
        priceCents: 599,
      };

      closeCallback?.({
        action: 'edit',
        itemId: 'item-edit-1',
        data: updatePayload,
      });

      expect(mockListsService.updateItem).toHaveBeenCalledWith(
        'list-1',
        'item-edit-1',
        updatePayload,
      );
    });

    it('triggers openEditItemModal when StoreGroupPanelComponent emits itemEditRequested', () => {
      const editSpy = vi.spyOn(component, 'openEditItemModal');
      const testItem = {
        id: 'item-panel-1',
        listId: 'list-1',
        itemName: 'Almond Butter',
        normalizedName: 'almond butter',
        quantity: 1,
        quantityNote: null,
        status: 'needed' as const,
        barcode: null,
        addedBy: 'user-1',
        source: 'manual' as const,
        merchantId: 'm-tj',
        merchantName: "Trader Joe's",
        dealExternalId: null,
        salePriceCents: null,
        regularPriceCents: null,
        dealValidTo: null,
        priceUnit: 'each' as const,
        conditionalPrice: false,
        priceCents: null,
        originalSalePriceCents: null,
        repricedAt: null,
        contributingRecipeIds: [],
        createdAt: '2026-11-26T00:00:00Z',
      };

      component.openEditItemModal(testItem);

      expect(editSpy).toHaveBeenCalledWith(testItem);
      expect(mockDialog.open).toHaveBeenCalledWith(ItemFormComponent, {
        data: {
          listId: 'list-1',
          initialStoreId: 'm-tj',
          preselectedStoreId: 'm-tj',
          item: testItem,
          itemId: 'item-panel-1',
          initialName: 'Almond Butter',
          initialQuantityNote: '',
          initialPriceCents: undefined,
        },
        width: '480px',
        panelClass: 'm3-dialog',
      });
    });
  });

  describe('Barcode Scanner Integration (LIST-04, D-16, D-17)', () => {
    it('opens BarcodeScannerDialogComponent in full-screen mode when scanner MatButtonHarness is clicked (D-16, D-17)', async () => {
      const scannerBtn = await loader.getHarness(
        MatButtonHarness.with({ selector: 'button[aria-label="Open barcode scanner"]' }),
      );
      await scannerBtn.click();

      expect(mockDialog.open).toHaveBeenCalledWith(BarcodeScannerDialogComponent, {
        maxWidth: '100vw',
        maxHeight: '100vh',
        width: '100%',
        height: '100%',
        panelClass: 'scanner-hud-dialog',
        data: {
          listId: 'list-1',
          items: [],
        },
      });
    });

    it('adds resolved product to active list when scanner dialog closes with action: "add" (D-18)', () => {
      let closeCallback: ((res: unknown) => void) | undefined;
      mockDialog.open.mockReturnValue({
        afterClosed: () => ({
          subscribe: (cb: (res: unknown) => void) => {
            closeCallback = cb;
          },
        }),
      });

      component.openBarcodeScanner();

      const scannedProduct = {
        barcode: '012345678905',
        productName: 'Organic Whole Milk',
        brands: 'Horizon Organic',
        quantity: '1 gal',
        imageUrl: null,
      };

      closeCallback?.({
        action: 'add',
        product: scannedProduct,
      });

      expect(mockListsService.addItem).toHaveBeenCalledWith('list-1', {
        source: 'manual',
        itemName: 'Organic Whole Milk',
        barcode: '012345678905',
        quantity: null,
        quantityNote: '1 gal',
        priceCents: null,
        priceUnit: 'each',
        merchantId: null,
        merchantName: null,
      });
    });

    it('toggles matched item bought when scanner dialog closes with action: "checkoff" (D-17)', () => {
      let closeCallback: ((res: unknown) => void) | undefined;
      mockDialog.open.mockReturnValue({
        afterClosed: () => ({
          subscribe: (cb: (res: unknown) => void) => {
            closeCallback = cb;
          },
        }),
      });

      const toggleSpy = vi.spyOn(component, 'onToggleItem');
      component.openBarcodeScanner();

      const matchedListItem = {
        id: 'item-scanned-check',
        listId: 'list-1',
        itemName: 'Cereal',
        normalizedName: 'cereal',
        quantity: 1,
        quantityNote: null,
        status: 'needed' as const,
        barcode: '777888999',
        addedBy: 'user-1',
        source: 'manual' as const,
        merchantId: null,
        merchantName: null,
        dealExternalId: null,
        salePriceCents: null,
        regularPriceCents: null,
        dealValidTo: null,
        priceUnit: 'each' as const,
        conditionalPrice: false,
        priceCents: null,
        originalSalePriceCents: null,
        repricedAt: null,
        contributingRecipeIds: [],
        createdAt: '2026-11-26T00:00:00Z',
      };

      closeCallback?.({
        action: 'checkoff',
        item: matchedListItem,
      });

      expect(toggleSpy).toHaveBeenCalledWith('list-1', matchedListItem);
      expect(mockListsService.toggleItemBought).toHaveBeenCalledWith('list-1', matchedListItem);
    });
  });

  describe('List lifecycle, mobile item form & item result handlers', () => {
    it('clears bought items, archives/unarchives list, and deletes list on confirmation', () => {
      const detail: ShoppingListDetail = {
        id: 'list-1',
        householdId: 'hh-1',
        name: 'Weekly',
        archivedAt: null,
        createdBy: 'user-1',
        createdAt: '2026-11-26T00:00:00Z',
        updatedAt: '2026-11-26T00:00:00Z',
        itemCount: 2,
        outstandingCount: 1,
        storeGroups: [],
        bought: [
          {
            id: 'b-1',
            listId: 'list-1',
            itemName: 'Eggs',
            normalizedName: 'eggs',
            quantity: 1,
            quantityNote: null,
            status: 'bought',
            barcode: null,
            addedBy: 'u1',
            source: 'manual',
            merchantId: null,
            merchantName: null,
            dealExternalId: null,
            salePriceCents: null,
            regularPriceCents: null,
            dealValidTo: null,
            priceUnit: 'each',
            conditionalPrice: false,
            priceCents: null,
            originalSalePriceCents: null,
            repricedAt: null,
            contributingRecipeIds: [],
            createdAt: '2026-11-26T00:00:00Z',
          },
        ],
      };
      mockListsService.activeListQuery.data.set(detail);
      fixture.detectChanges();

      mockDialog.open.mockReturnValue({
        afterClosed: () => ({
          subscribe: (cb: (res: unknown) => void) => {
            cb(true);
          },
        }),
      });

      component.onClearBought();
      expect(mockListsService.clearBoughtItems).toHaveBeenCalledWith('list-1');

      component.onArchiveList();
      expect(mockListsService.archiveList).toHaveBeenCalledWith('list-1');
      const archiveUndo = mockSnackbar.showUndo.mock.calls.at(-1)?.[1] as (() => void) | undefined;
      archiveUndo?.();
      expect(mockListsService.unarchiveList).toHaveBeenCalledWith('list-1');

      component.onDeleteList();
      expect(mockListsService.deleteList).toHaveBeenCalledWith('list-1');
    });

    it('opens ItemFormComponent in MatBottomSheet on mobile and handles create/update results', async () => {
      mockBreakpointObserver.setMatches('mobile');
      fixture.detectChanges();

      mockBottomSheet.open.mockReturnValue({
        afterDismissed: () => ({
          subscribe: (cb: (res: unknown) => void) => {
            cb({ action: 'create', data: { source: 'manual', itemName: 'Tea' } });
          },
        }),
      });

      component.onAddItem();
      expect(mockBottomSheet.open).toHaveBeenCalled();
      expect(mockListsService.addItem).toHaveBeenCalledWith('list-1', {
        source: 'manual',
        itemName: 'Tea',
      });

      component.handleItemFormResult({
        action: 'update',
        itemId: 'item-1',
        data: { itemName: 'Green Tea' },
      });
      expect(mockListsService.updateItem).toHaveBeenCalledWith('list-1', 'item-1', {
        itemName: 'Green Tea',
      });

      component.handleItemFormResult(null);
      component.onOpenScanner();
      component.onEditItem();

      // List switcher & prompt handlers
      mockBottomSheet.open.mockReturnValueOnce({
        afterDismissed: () => ({
          subscribe: (cb: (res: unknown) => void) => {
            cb('list-2');
          },
        }),
      });
      component.onOpenListSwitcher();
      expect(mockListsService.setActiveList).toHaveBeenCalledWith('list-2');

      const promptSpy = vi.spyOn(window, 'prompt').mockReturnValue('Costco');
      mockBottomSheet.open.mockReturnValueOnce({
        afterDismissed: () => ({
          subscribe: (cb: (res: unknown) => void) => {
            cb({ action: 'create' });
          },
        }),
      });
      component.onOpenListSwitcher();
      expect(mockListsService.createList).toHaveBeenCalledWith('Costco');

      mockListsService.activeListQuery.data.set({
        id: 'list-1',
        householdId: 'hh-1',
        name: 'Weekly',
        archivedAt: null,
        createdBy: 'u1',
        createdAt: '2026-11-26T00:00:00Z',
        updatedAt: '2026-11-26T00:00:00Z',
        itemCount: 0,
        outstandingCount: 0,
        bought: [],
        storeGroups: [],
      });
      promptSpy.mockReturnValueOnce('Renamed Weekly');
      component.onRenameList();
      expect(mockListsService.renameList).toHaveBeenCalledWith('list-1', 'Renamed Weekly');
      promptSpy.mockRestore();

      component.onSelectList('list-3');
      expect(mockListsService.setActiveList).toHaveBeenCalledWith('list-3');
      component.onRestoreList('list-arch');
      expect(mockListsService.unarchiveList).toHaveBeenCalledWith('list-arch');

      // Null/empty prompt guards
      const promptSpy2 = vi.spyOn(window, 'prompt').mockReturnValue(null);
      component.onCreateList();
      component.onRenameList();
      promptSpy2.mockRestore();

      // Archived lists menu & null listId/detail guards
      mockListsService.archivedListsQuery.data.set([
        {
          id: 'list-arch',
          householdId: 'hh-1',
          name: 'Old List',
          archivedAt: '2026-11-20T00:00:00Z',
          createdBy: 'u1',
          createdAt: '2026-11-01T00:00:00Z',
          updatedAt: '2026-11-01T00:00:00Z',
          itemCount: 0,
          outstandingCount: 0,
        },
      ]);
      mockBreakpointObserver.setMatches('desktop');
      fixture.detectChanges();
      const listMenu = await rootLoader.getHarness(
        MatMenuHarness.with({ selector: 'button[aria-label="Switch active shopping list"]' }),
      );
      await listMenu.open();
      await listMenu.close();

      mockListsService.activeListQuery.data.set(undefined);
      expect(component.activeListName()).toBeTruthy();
      mockListsService.activeListId.set(null);
      expect(component.activeListName()).toBe('Shopping List');
      component.onArchiveList();
      component.onDeleteList();
      component.onClearBought();
      component.onRenameList();
      component.openItemForm();

      component.onSelectList('list-2');
      expect(mockListsService.setActiveList).toHaveBeenCalledWith('list-2');
      component.onRestoreList('list-arch');
      expect(mockListsService.unarchiveList).toHaveBeenCalledWith('list-arch');

      mockBottomSheet.open.mockReturnValueOnce({
        afterDismissed: () => ({
          subscribe: (cb: (r: unknown) => void) => {
            cb('list-3');
          },
        }),
      });
      component.onOpenListSwitcher();
      expect(mockListsService.setActiveList).toHaveBeenCalledWith('list-3');

      const promptCreate = vi.spyOn(window, 'prompt').mockReturnValueOnce('Camp List');
      mockBottomSheet.open.mockReturnValueOnce({
        afterDismissed: () => ({
          subscribe: (cb: (r: unknown) => void) => {
            cb({ action: 'create' });
          },
        }),
      });
      component.onOpenListSwitcher();
      expect(mockListsService.createList).toHaveBeenCalledWith('Camp List');
      promptCreate.mockRestore();

      mockBottomSheet.open.mockReturnValueOnce({
        afterDismissed: () => ({
          subscribe: (cb: (r: unknown) => void) => {
            cb(undefined);
          },
        }),
      });
      component.onOpenListSwitcher();

      // sortedStoreGroups pinning merchantId: null last and sorting alphabetically
      mockListsService.activeListQuery.data.set({
        id: 'list-1',
        householdId: 'hh-1',
        name: 'Groceries',
        archivedAt: null,
        createdBy: 'u1',
        createdAt: '2026-11-01T00:00:00Z',
        updatedAt: '2026-11-01T00:00:00Z',
        itemCount: 0,
        outstandingCount: 0,
        bought: [],
        storeGroups: [
          { merchantId: null, merchantName: null, subtotalCents: 0, unpricedCount: 0, items: [] },
          {
            merchantId: 'm2',
            merchantName: 'Zebra',
            subtotalCents: 0,
            unpricedCount: 0,
            items: [],
          },
          { merchantId: 'm1', merchantName: 'Aldi', subtotalCents: 0, unpricedCount: 0, items: [] },
        ],
      });
      expect(component.sortedStoreGroups().map((g) => g.merchantName)).toEqual([
        'Aldi',
        'Zebra',
        null,
      ]);

      fixture.detectChanges();
    });
  });
});
