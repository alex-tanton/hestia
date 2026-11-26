import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { ListsComponent } from './lists.component';
import { ListsService } from './services/lists.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import type { ShoppingListDetail } from '@hestia/shared';

describe('ListsComponent', () => {
  let fixture: ComponentFixture<ListsComponent>;
  let component: ListsComponent;
  let compiled: HTMLElement;
  let isMobileMatches: boolean;
  let breakpointListeners: ((result: { matches: boolean }) => void)[];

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
    setActiveList: ReturnType<typeof vi.fn>;
    resolveActiveListId: ReturnType<typeof vi.fn>;
    toggleItemBought: ReturnType<typeof vi.fn>;
  };

  let mockHouseholdService: {
    activeHouseholdId: ReturnType<typeof signal<string | null>>;
    activeHouseholdName: ReturnType<typeof signal<string>>;
  };

  let paramMapListeners: ((params: { get: (key: string) => string | null }) => void)[];
  let currentParams: Map<string, string>;

  beforeEach(async () => {
    isMobileMatches = false;
    breakpointListeners = [];
    paramMapListeners = [];
    currentParams = new Map();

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
      setActiveList: vi.fn().mockResolvedValue(undefined),
      resolveActiveListId: vi.fn().mockResolvedValue('list-1'),
      toggleItemBought: vi.fn().mockResolvedValue(undefined),
    };

    mockHouseholdService = {
      activeHouseholdId: signal<string | null>('hh-1'),
      activeHouseholdName: signal('Sunny Villa'),
    };

    const mockBreakpointObserver = {
      observe: vi.fn().mockImplementation(() => ({
        subscribe: (fn: (result: { matches: boolean }) => void) => {
          breakpointListeners.push(fn);
          fn({ matches: isMobileMatches });
          return {
            unsubscribe: () => {
              const idx = breakpointListeners.indexOf(fn);
              if (idx >= 0) breakpointListeners.splice(idx, 1);
            },
          };
        },
      })),
      isMatched: vi.fn().mockImplementation(() => isMobileMatches),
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
        provideRouter([]),
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
        { provide: ListsService, useValue: mockListsService },
        { provide: ActiveHouseholdService, useValue: mockHouseholdService },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });

  const setMobile = (matches: boolean) => {
    isMobileMatches = matches;
    for (const listener of breakpointListeners) {
      listener({ matches });
    }
    fixture.detectChanges();
  };

  const emitRouteParams = (params: Map<string, string>) => {
    currentParams = params;
    for (const listener of paramMapListeners) {
      listener({ get: (key: string) => currentParams.get(key) ?? null });
    }
    fixture.detectChanges();
  };

  it('creates component and renders container with header controls (D-01, D-02, D-16)', () => {
    expect(component).toBeTruthy();
    expect(compiled.querySelector('.lists-container')).toBeTruthy();
    expect(compiled.querySelector('.list-title-btn')).toBeTruthy();
    expect(compiled.querySelector('button[aria-label="Open barcode scanner"]')).toBeTruthy();
    expect(compiled.querySelector('button[aria-label="List options menu"]')).toBeTruthy();
  });

  it('renders loading spinner when activeListQuery is loading', () => {
    mockListsService.activeListQuery.isLoading.set(true);
    fixture.detectChanges();

    const spinner = compiled.querySelector('mat-spinner');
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

  it('adjusts FAB position for mobile viewport to clear bottom nav bar (D-12)', () => {
    const fab = compiled.querySelector('.primary-fab');
    expect(fab).toBeTruthy();
    expect(fab?.classList.contains('mobile-fab')).toBe(false);

    setMobile(true);

    expect(component.isMobile()).toBe(true);
    expect(fab?.classList.contains('mobile-fab')).toBe(true);
  });

  it('renders store group panels with Anywhere group pinned last (D-08, D-10)', () => {
    const anywhereGroup = {
      merchantId: null,
      merchantName: null,
      subtotalCents: 150,
      unpricedCount: 0,
      items: [
        {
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
        },
      ],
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

    const panels = compiled.querySelectorAll('app-store-group-panel');
    expect(panels).toHaveLength(2);

    // Verify Trader Joe's sorted first and Anywhere pinned last (D-10)
    expect(component.sortedStoreGroups()[0]?.merchantName).toBe("Trader Joe's");
    expect(component.sortedStoreGroups()[1]?.merchantId).toBeNull();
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
});
