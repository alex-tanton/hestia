import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DealSearchComponent } from './deal-search.component';
import { DealsService } from '../services/deals.service';
import { DealModalService } from '../services/deal-modal.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Deal, DealSearchResponse, ShoppingListDetail } from '@hestia/shared';

describe('DealSearchComponent', () => {
  let fixture: ComponentFixture<DealSearchComponent>;
  let component: DealSearchComponent;
  let loader: HarnessLoader;

  const mockDeal: Deal = {
    id: 'deal-101',
    externalId: 'ext-101',
    merchantId: 'm-metro',
    merchantName: 'Metro',
    name: 'Gala Apples',
    normalizedName: 'gala apples',
    unitPrice: 249,
    priceUnit: 'lb',
    originalPrice: 399,
    discountPercent: 37,
    displayPrice: '$2.49 /lb',
    conditionalPrice: false,
    conditionalReason: null,
    category: 'Produce',
    imageUrl: 'https://example.com/apples.png',
    sourceUrl: 'https://flipp.com/deals/101',
    flyerId: 'flyer-1',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    fetchedAt: '2026-11-27T10:00:00Z',
  };

  const mockSearchResults = signal<DealSearchResponse>({
    deals: [mockDeal],
    page: 1,
    pageSize: 50,
    total: 1,
    hasMore: false,
    stale: false,
    refreshing: false,
    asOf: '2026-11-27T10:00:00Z',
  });

  const mockIsLoading = signal<boolean>(false);
  const mockIsFetching = signal<boolean>(false);
  const mockIsError = signal<boolean>(false);
  const mockRefetch = vi.fn();

  const mockActiveList = signal<ShoppingListDetail | null>({
    id: 'list-1',
    householdId: 'hh-1',
    name: 'Weekly Groceries',
    archivedAt: null,
    createdBy: 'user-1',
    createdAt: '2026-11-20T10:00:00Z',
    updatedAt: '2026-11-27T10:00:00Z',
    itemCount: 1,
    outstandingCount: 1,
    storeGroups: [
      {
        merchantId: 'm-metro',
        merchantName: 'Metro',
        subtotalCents: 249,
        unpricedCount: 0,
        items: [
          {
            id: 'item-1',
            listId: 'list-1',
            itemName: 'Gala Apples',
            normalizedName: 'gala apples',
            quantity: 1,
            quantityNote: null,
            status: 'needed',
            addedBy: 'user-1',
            source: 'from_deal',
            merchantId: 'm-metro',
            merchantName: 'Metro',
            dealExternalId: 'ext-101',
            salePriceCents: 249,
            regularPriceCents: 399,
            dealValidTo: '2026-11-30',
            priceUnit: 'lb',
            conditionalPrice: false,
            priceCents: 249,
            originalSalePriceCents: 249,
            repricedAt: null,
            contributingRecipeIds: [],
            createdAt: '2026-11-27T10:00:00Z',
          },
        ],
      },
    ],
    bought: [],
  });

  const mockDealsService = {
    getDealSearchQuery: vi.fn(() => ({
      data: mockSearchResults,
      isLoading: mockIsLoading,
      isFetching: mockIsFetching,
      isError: mockIsError,
      refetch: mockRefetch,
    })),
    getActiveListQuery: vi.fn(() => ({
      data: mockActiveList,
      isLoading: signal(false),
      isError: signal(false),
    })),
    isDealOnActiveList: vi.fn((deal: Deal) => deal.externalId === 'ext-101'),
    toggleDealOnActiveList: vi.fn(),
  };

  const mockDealModalService = {
    openFilterDialog: vi.fn(() => ({
      subscribe: vi.fn((cb: (res: unknown) => void) => {
        cb({
          action: 'apply',
          sort: 'price',
          scope: 'all',
          minPrice: 1.0,
          maxPrice: 5.0,
        });
        return { unsubscribe: vi.fn() };
      }),
    })),
    openDealDetails: vi.fn(() => ({
      subscribe: vi.fn((cb: (res: unknown) => void) => {
        cb({ action: 'add', deal: mockDeal });
        return { unsubscribe: vi.fn() };
      }),
    })),
  };

  beforeEach(async () => {
    vi.useFakeTimers();

    mockIsLoading.set(false);
    mockIsFetching.set(false);
    mockIsError.set(false);
    mockSearchResults.set({
      deals: [mockDeal],
      page: 1,
      pageSize: 50,
      total: 1,
      hasMore: false,
      stale: false,
      refreshing: false,
      asOf: '2026-11-27T10:00:00Z',
    });

    await TestBed.configureTestingModule({
      imports: [DealSearchComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: DealsService, useValue: mockDealsService },
        { provide: DealModalService, useValue: mockDealModalService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DealSearchComponent);
    component = fixture.componentInstance;
    loader = TestbedHarnessEnvironment.loader(fixture);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('renders initial search guidance card when input is empty (UI-SPEC)', async () => {
    const guidanceCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.search-guidance-card' }),
    );
    expect(await guidanceCard.getTitleText()).toBe('Search Grocery Sales');
  });

  it('debounces user typing by 300ms before updating search query (T-26-06)', async () => {
    const formField = await loader.getHarness(
      MatFormFieldHarness.with({ selector: '.search-input-field' }),
    );
    const input = await formField.getControl(MatInputHarness);
    expect(input).toBeTruthy();

    await input!.setValue('apples');
    expect(component.rawInputValue()).toBe('apples');
    expect(component.debouncedQuery()).toBe('');

    vi.advanceTimersByTime(299);
    expect(component.debouncedQuery()).toBe('');

    vi.advanceTimersByTime(1);
    expect(component.debouncedQuery()).toBe('apples');
  });

  it('clears search input immediately when clear button is clicked (D-03)', async () => {
    const formField = await loader.getHarness(
      MatFormFieldHarness.with({ selector: '.search-input-field' }),
    );
    const input = await formField.getControl(MatInputHarness);
    await input!.setValue('bananas');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    expect(component.debouncedQuery()).toBe('bananas');

    const clearBtn = await loader.getHarness(MatButtonHarness.with({ selector: '.clear-button' }));
    await clearBtn.click();
    expect(component.rawInputValue()).toBe('');
    expect(component.debouncedQuery()).toBe('');
  });

  it('opens filter modal on tune button click and updates activeFilterCount (D-04)', async () => {
    const tuneBtn = await loader.getHarness(MatButtonHarness.with({ selector: '.tune-button' }));
    await tuneBtn.click();

    expect(mockDealModalService.openFilterDialog).toHaveBeenCalled();
    expect(component.sort()).toBe('price');
    expect(component.scope()).toBe('all');
    expect(component.minPrice()).toBe(1.0);
    expect(component.maxPrice()).toBe(5.0);
    expect(component.activeFilterCount()).toBe(3);
  });

  it('renders filter chips and deal cards when query returns results (DEAL-03)', async () => {
    const chips = await loader.getAllHarnesses(MatChipOptionHarness);
    expect(chips.length).toBeGreaterThanOrEqual(2);
    expect(await chips[0]!.getText()).toBe('Favorites');

    component.onInputChange('apples');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('app-deal-card');
    expect(cards.length).toBe(1);
  });

  it('renders empty surface card when query has no matching deals (UI-SPEC)', async () => {
    mockSearchResults.set({
      deals: [],
      page: 1,
      pageSize: 50,
      total: 0,
      hasMore: false,
      stale: false,
      refreshing: false,
      asOf: '2026-11-27T10:00:00Z',
    });
    component.onInputChange('dragonfruit');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    const emptyCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.empty-surface-card' }),
    );
    expect(await emptyCard.getText()).toContain('No grocery deals found');
  });

  it('renders skeleton cards while query is loading (UI-SPEC)', () => {
    component.onInputChange('apples');
    vi.advanceTimersByTime(300);
    mockIsLoading.set(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const skeletons = compiled.querySelectorAll('.skeleton-deal-card');
    expect(skeletons.length).toBe(4);
  });

  it('renders error surface card when search fails (UI-SPEC)', async () => {
    component.onInputChange('apples');
    vi.advanceTimersByTime(300);
    mockIsError.set(true);
    fixture.detectChanges();

    const errorCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.error-surface-card' }),
    );
    expect(await errorCard.getTitleText()).toBe('Unable to find deals');

    const retryBtn = await errorCard.getHarness(MatButtonHarness);
    await retryBtn.click();
    expect(mockRefetch).toHaveBeenCalled();
  });

  it('handles scope/category chips, filter reset, toggleDeal, and inspectDeal actions', () => {
    component.onScopeChange('all', { isUserInput: true, selected: true } as never);
    expect(component.scope()).toBe('all');

    component.onCategoryChange('Dairy', { isUserInput: true, selected: true } as never);
    expect(component.selectedCategory()).toBe('Dairy');

    mockDealModalService.openFilterDialog.mockReturnValueOnce({
      subscribe: vi.fn((cb: (res: unknown) => void) => {
        cb({ action: 'reset' });
        return { unsubscribe: vi.fn() };
      }),
    });
    component.openFilterModal();
    expect(component.sort()).toBe('relevance');
    expect(component.scope()).toBe('favorites');
    expect(component.minPrice()).toBeNull();

    component.onToggleDeal(mockDeal);
    expect(mockDealsService.toggleDealOnActiveList).toHaveBeenCalledWith(mockDeal);

    mockDealModalService.openDealDetails = vi.fn().mockReturnValue({
      subscribe: (cb: (res: unknown) => void) => {
        cb({ action: 'remove' });
      },
    });
    component.onInspectDeal(mockDeal);
    expect(mockDealsService.toggleDealOnActiveList).toHaveBeenCalledTimes(2);
  });
});
