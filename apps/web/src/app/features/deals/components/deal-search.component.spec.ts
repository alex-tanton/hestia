import { describe, expect, it, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DealSearchComponent } from './deal-search.component';
import { DealsService } from '../services/deals.service';
import { DealModalService } from '../services/deal-modal.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Deal, DealSearchResponse, ShoppingListDetail } from '@hestia/shared';

function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').trim();
}

describe('DealSearchComponent', () => {
  let fixture: ComponentFixture<DealSearchComponent>;
  let component: DealSearchComponent;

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

  beforeEach(() => {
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

    TestBed.configureTestingModule({
      imports: [DealSearchComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: DealsService, useValue: mockDealsService },
        { provide: DealModalService, useValue: mockDealModalService },
      ],
    });

    fixture = TestBed.createComponent(DealSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders initial search guidance card when input is empty (UI-SPEC)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.search-guidance-card')).toBeTruthy();
    expect(textOf(compiled.querySelector('mat-card-title'))).toBe('Search Grocery Sales');
  });

  it('debounces user typing by 300ms before updating search query (T-26-06)', () => {
    component.onInputChange('apples');
    expect(component.rawInputValue()).toBe('apples');
    expect(component.debouncedQuery()).toBe('');

    vi.advanceTimersByTime(299);
    expect(component.debouncedQuery()).toBe('');

    vi.advanceTimersByTime(1);
    expect(component.debouncedQuery()).toBe('apples');
  });

  it('clears search input immediately when clear button is clicked (D-03)', () => {
    component.onInputChange('bananas');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    expect(component.debouncedQuery()).toBe('bananas');

    component.onClearSearch();
    expect(component.rawInputValue()).toBe('');
    expect(component.debouncedQuery()).toBe('');
  });

  it('opens filter modal on tune button click and updates activeFilterCount (D-04)', () => {
    component.openFilterModal();

    expect(mockDealModalService.openFilterDialog).toHaveBeenCalled();
    expect(component.sort()).toBe('price');
    expect(component.scope()).toBe('all');
    expect(component.minPrice()).toBe(1.0);
    expect(component.maxPrice()).toBe(5.0);
    expect(component.activeFilterCount()).toBe(3); // sort, minPrice, maxPrice
  });

  it('renders deal cards when query returns results (DEAL-03)', () => {
    component.onInputChange('apples');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('app-deal-card');
    expect(cards.length).toBe(1);
  });

  it('renders empty surface card when query has no matching deals (UI-SPEC)', () => {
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

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty-surface-card')).toBeTruthy();
    expect(textOf(compiled.querySelector('.empty-headline'))).toBe('No grocery deals found');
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

  it('renders error surface card when search fails (UI-SPEC)', () => {
    component.onInputChange('apples');
    vi.advanceTimersByTime(300);
    mockIsError.set(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.error-surface-card')).toBeTruthy();
    expect(textOf(compiled.querySelector('mat-card-title'))).toBe('Unable to find deals');

    const retryBtn = compiled.querySelector<HTMLButtonElement>('.error-surface-card button')!;
    retryBtn.click();
    expect(mockRefetch).toHaveBeenCalled();
  });
});
