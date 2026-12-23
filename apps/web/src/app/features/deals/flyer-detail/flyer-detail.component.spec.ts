import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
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
  let loader: HarnessLoader;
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
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('hydrates flyerId from route paramMap on init (D-13)', () => {
    fixture.detectChanges();
    expect(component.flyerId()).toBe('flyer-1');
  });

  it('navigates back to /deals?tab=flyers when back button is clicked (D-13)', async () => {
    fixture.detectChanges();

    const backBtn = await loader.getHarness(MatButtonHarness.with({ selector: '.back-button' }));
    await backBtn.click();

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

  it('renders horizontal category filter chips and updates category on selection (D-15)', async () => {
    fixture.detectChanges();

    const chips = await loader.getAllHarnesses(MatChipOptionHarness);
    expect(chips.length).toBe(8);
    expect(await chips[1]!.getText()).toBe('Produce');

    await chips[1]!.select();
    expect(component.selectedCategory()).toBe('Produce');
    expect(component.categoryParam()).toBe('Produce');
  });

  it('renders progress spinner while loading', async () => {
    mockIsLoading.set(true);
    fixture.detectChanges();

    const spinner = await loader.getHarness(MatProgressSpinnerHarness);
    expect(spinner).toBeTruthy();
  });

  it('renders empty category surface card when no deals exist in selected category (UI-SPEC)', async () => {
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

    const emptyCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.empty-category-card' }),
    );
    expect(await emptyCard.getText()).toContain('No deals in this category');

    const selectAllBtn = await emptyCard.getHarness(MatButtonHarness.with({ text: 'Select All' }));
    await selectAllBtn.click();
    expect(component.selectedCategory()).toBe('All');
  });

  it('renders error surface card when query fails (UI-SPEC)', async () => {
    mockIsError.set(true);
    fixture.detectChanges();

    const errorCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.error-surface-card' }),
    );
    expect(await errorCard.getTitleText()).toBe('Unable to load flyer items');

    const retryBtn = await errorCard.getHarness(
      MatButtonHarness.with({ text: 'Retry Connection' }),
    );
    await retryBtn.click();
    expect(mockRefetch).toHaveBeenCalled();
  });

  it('toggles deal on list and inspects deal details modal', () => {
    fixture.detectChanges();
    expect(component.isDealAdded(mockDeal)).toBe(false);
    component.onToggleDeal(mockDeal);
    expect(mockDealsService.toggleDealOnActiveList).toHaveBeenCalledWith(mockDeal);

    mockDealModalService.openDealDetails.mockReturnValueOnce({
      subscribe: (cb: (res: unknown) => void) => {
        cb({ action: 'add' });
      },
    });
    component.onInspectDeal(mockDeal);
    expect(mockDealsService.toggleDealOnActiveList).toHaveBeenCalledTimes(2);

    mockDealsService.isDealOnActiveList.mockReturnValue(true);
    mockDealModalService.openDealDetails.mockReturnValueOnce({
      subscribe: (cb: (res: unknown) => void) => {
        cb({ action: 'remove' });
      },
    });
    component.onInspectDeal(mockDeal);
    expect(mockDealsService.toggleDealOnActiveList).toHaveBeenCalledTimes(3);

    component.imgError.set(true);
    component.onSelectCategory('Dairy', { isUserInput: false, selected: true } as never);
    component.resetCategory();
    expect(component.selectedCategory()).toBe('All');

    // activeFlyer populated
    mockFlyersData.set({
      asOf: null,
      stale: false,
      refreshing: false,
      flyers: [
        {
          flyerId: 'flyer-1',
          merchantId: 'm1',
          merchantName: 'No Frills',
          thumbnailUrl: null,
          logoUrl: 'https://example.com/logo.png',
          isFavorite: false,
          validFrom: '2026-11-24',
          validTo: '2026-11-30',
          itemCount: 5,
        },
      ],
    });
    fixture.detectChanges();
    expect(component.logoUrl()).toBe('https://example.com/logo.png');
    expect(component.merchantName()).toBe('No Frills');

    // Dismiss & no-op branches on onInspectDeal + refetch
    mockDealModalService.openDealDetails.mockReturnValueOnce({
      subscribe: (cb: (res: unknown) => void) => {
        cb({ action: 'dismiss' });
      },
    });
    component.onInspectDeal(mockDeal);
    mockDealModalService.openDealDetails.mockReturnValueOnce({
      subscribe: (cb: (res: unknown) => void) => {
        cb(undefined);
      },
    });
    component.onInspectDeal(mockDeal);
    mockDealsService.isDealOnActiveList.mockReturnValue(true);
    mockDealModalService.openDealDetails.mockReturnValueOnce({
      subscribe: (cb: (res: unknown) => void) => {
        cb({ action: 'add' });
      },
    });
    component.onInspectDeal(mockDeal);
    component.refetch();
    expect(mockRefetch).toHaveBeenCalled();

    mockFlyersData.set({
      asOf: null,
      stale: false,
      refreshing: false,
      flyers: [
        {
          flyerId: 'flyer-1',
          merchantId: 'm1',
          merchantName: 'No Frills',
          thumbnailUrl: null,
          logoUrl: null,
          isFavorite: false,
          validFrom: '2026-11-24',
          validTo: null as unknown as string,
          itemCount: 0,
        },
      ],
    });
    fixture.detectChanges();
    expect(component.logoUrl()).toBeNull();
    mockFlyersData.set(undefined as never);
    fixture.detectChanges();
    expect(component.activeFlyer()).toBeUndefined();
  });
});
