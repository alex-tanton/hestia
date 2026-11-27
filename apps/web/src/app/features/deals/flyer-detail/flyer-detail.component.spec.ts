import { describe, expect, it, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import type { MatChipOption } from '@angular/material/chips';
import { FlyerDetailComponent } from './flyer-detail.component';
import { DealsService } from '../services/deals.service';
import { DealModalService } from '../services/deal-modal.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Flyer, FlyersResponse, FlyerItemsResponse, Deal } from '@hestia/shared';

function textOf(el: Element | null): string {
  return (el?.textContent ?? '').trim();
}

describe('FlyerDetailComponent', () => {
  let fixture: ComponentFixture<FlyerDetailComponent>;
  let component: FlyerDetailComponent;
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;
  const paramListeners: ((params: { get: (key: string) => string | null }) => void)[] = [];
  const currentParams = new Map<string, string>();

  const mockFlyer: Flyer = {
    flyerId: 'flyer-1',
    merchantId: 'm-nofrills',
    merchantName: 'No Frills',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    thumbnailUrl: null,
    logoUrl: 'https://example.com/nofrills.png',
    isFavorite: true,
    itemCount: 42,
  };

  const mockDeal: Deal = {
    id: '11111111-1111-4111-8111-111111111111',
    externalId: 'ext-101',
    merchantId: 'm-nofrills',
    merchantName: 'No Frills',
    name: 'Gala Apples 3lb',
    normalizedName: 'gala apples 3lb',
    unitPrice: 299,
    priceUnit: 'each',
    originalPrice: 499,
    discountPercent: 40,
    displayPrice: '$2.99',
    conditionalPrice: false,
    conditionalReason: null,
    category: 'Produce',
    imageUrl: null,
    sourceUrl: null,
    flyerId: 'flyer-1',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    fetchedAt: '2026-11-27T12:00:00Z',
  };

  const mockFlyersData = signal<FlyersResponse>({
    flyers: [mockFlyer],
    stale: false,
    refreshing: false,
    asOf: '2026-11-27T10:00:00Z',
  });

  const mockFlyerItemsData = signal<FlyerItemsResponse>({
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
  const mockIsError = signal<boolean>(false);
  const mockRefetch = vi.fn().mockResolvedValue({});

  const mockDealsService = {
    getFlyersQuery: vi.fn(() => ({
      data: mockFlyersData,
      isLoading: signal(false),
      isError: signal(false),
      refetch: vi.fn(),
    })),
    getFlyerItemsQuery: vi.fn(() => ({
      data: mockFlyerItemsData,
      isLoading: mockIsLoading,
      isError: mockIsError,
      refetch: mockRefetch,
    })),
    getActiveListQuery: vi.fn(() => ({
      data: signal(null),
      isLoading: signal(false),
      isError: signal(false),
    })),
    isDealOnActiveList: vi.fn(() => false),
    toggleDealOnActiveList: vi.fn(),
  };

  const mockDealModalService = {
    openFilterDialog: vi.fn(),
    openDealDetails: vi.fn(),
  };

  beforeEach(async () => {
    paramListeners.length = 0;
    currentParams.clear();
    currentParams.set('id', 'flyer-1');

    mockFlyerItemsData.set({
      deals: [mockDeal],
      page: 1,
      pageSize: 50,
      total: 1,
      hasMore: false,
      stale: false,
      refreshing: false,
      asOf: '2026-11-27T10:00:00Z',
    });
    mockIsLoading.set(false);
    mockIsError.set(false);

    const mockActivatedRoute = {
      paramMap: {
        subscribe: (fn: (params: { get: (key: string) => string | null }) => void) => {
          paramListeners.push(fn);
          fn({ get: (key: string) => currentParams.get(key) ?? null });
          return {
            unsubscribe: () => {
              const idx = paramListeners.indexOf(fn);
              if (idx >= 0) paramListeners.splice(idx, 1);
            },
          };
        },
      },
      snapshot: {
        paramMap: {
          get: (key: string) => currentParams.get(key) ?? null,
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [FlyerDetailComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: DealsService, useValue: mockDealsService },
        { provide: DealModalService, useValue: mockDealModalService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(FlyerDetailComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('hydrates flyerId from route paramMap on init (D-13)', () => {
    fixture.detectChanges();
    expect(component.flyerId()).toBe('flyer-1');
  });

  it('navigates back to /deals?tab=flyers when back button is clicked (D-13)', () => {
    fixture.detectChanges();
    component.goBack();

    expect(navigateSpy).toHaveBeenCalledWith(['/deals'], {
      queryParams: { tab: 'flyers' },
    });
  });

  it('renders store banner with merchant name, validity pill, and total deal badge (D-13)', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(textOf(compiled.querySelector('.merchant-display-title'))).toBe('No Frills');
    expect(textOf(compiled.querySelector('.validity-pill'))).toBe('Valid until Nov 30');
    expect(textOf(compiled.querySelector('.deal-count-badge'))).toBe('1 deals');
  });

  it('renders horizontal category filter chips and updates category on selection (D-15)', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const chips = compiled.querySelectorAll('mat-chip-option');
    expect(chips.length).toBe(8);

    component.onSelectCategory('Produce', {
      isUserInput: true,
      selected: true,
      source: {} as unknown as MatChipOption,
    });
    expect(component.selectedCategory()).toBe('Produce');
    expect(component.categoryParam()).toBe('Produce');
  });

  it('renders empty category surface card when no deals exist in selected category (UI-SPEC)', () => {
    mockFlyerItemsData.set({
      deals: [],
      page: 1,
      pageSize: 50,
      total: 0,
      hasMore: false,
      stale: false,
      refreshing: false,
      asOf: '2026-11-27T10:00:00Z',
    });
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty-category-card')).toBeTruthy();
    expect(textOf(compiled.querySelector('.empty-headline'))).toBe('No deals in this category');
  });

  it('renders error surface card when query fails (UI-SPEC)', () => {
    mockIsError.set(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.error-surface-card')).toBeTruthy();
    expect(textOf(compiled.querySelector('mat-card-title'))).toBe('Unable to load flyer items');
  });
});
