import { vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { BreakpointObserver } from '@angular/cdk/layout';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatTabGroupHarness } from '@angular/material/tabs/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DealsComponent } from './deals.component';
import { DealsService } from './services/deals.service';
import { DealModalService } from './services/deal-modal.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import {
  createMockBreakpointObserver,
  type MockBreakpointController,
} from '../../testing/breakpoint.mock';
import type { Household, FlyersResponse } from '@hestia/shared';

describe('DealsComponent', () => {
  let fixture: ComponentFixture<DealsComponent>;
  let component: DealsComponent;
  let loader: HarnessLoader;
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;
  let scrollToSpy: ReturnType<typeof vi.spyOn>;
  let mockBreakpoint: MockBreakpointController;
  const queryListeners: ((params: { get: (key: string) => string | null }) => void)[] = [];
  const currentQueryParams = new Map<string, string>();

  const mockHouseholdData = signal<Household | null>({
    id: '11111111-1111-4111-8111-111111111111',
    name: 'Sunny Home',
    postalCode: 'M5V 2T6',
    timezone: 'America/Toronto',
    role: 'admin',
    joinedAt: '2026-01-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
  });

  const mockFlyersData = signal<FlyersResponse>({
    flyers: [],
    stale: false,
    refreshing: false,
    asOf: '2026-11-27T10:00:00Z',
  });

  const mockDealsService = {
    getHouseholdQuery: vi.fn(() => ({
      data: mockHouseholdData,
      isLoading: signal(false),
      isError: signal(false),
    })),
    getFlyersQuery: vi.fn(() => ({
      data: mockFlyersData,
      isLoading: signal(false),
      isError: signal(false),
      refetch: vi.fn(),
    })),
    getDealSearchQuery: vi.fn(() => ({
      data: signal({
        deals: [],
        page: 1,
        pageSize: 50,
        total: 0,
        hasMore: false,
        stale: false,
        refreshing: false,
        asOf: null,
      }),
      isLoading: signal(false),
      isFetching: signal(false),
      isError: signal(false),
      refetch: vi.fn(),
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
    queryListeners.length = 0;
    currentQueryParams.clear();
    mockBreakpoint = createMockBreakpointObserver('desktop');

    mockHouseholdData.set({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Sunny Home',
      postalCode: 'M5V 2T6',
      timezone: 'America/Toronto',
      role: 'admin',
      joinedAt: '2026-01-01T00:00:00Z',
      createdAt: '2026-01-01T00:00:00Z',
    });
    mockFlyersData.set({
      flyers: [],
      stale: false,
      refreshing: false,
      asOf: '2026-11-27T10:00:00Z',
    });

    const mockActivatedRoute = {
      queryParamMap: {
        subscribe: (fn: (params: { get: (key: string) => string | null }) => void) => {
          queryListeners.push(fn);
          fn({ get: (key: string) => currentQueryParams.get(key) ?? null });
          return {
            unsubscribe: () => {
              const idx = queryListeners.indexOf(fn);
              if (idx >= 0) queryListeners.splice(idx, 1);
            },
          };
        },
      },
      snapshot: {
        queryParamMap: {
          get: (key: string) => currentQueryParams.get(key) ?? null,
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [DealsComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: BreakpointObserver, useValue: mockBreakpoint },
        { provide: DealsService, useValue: mockDealsService },
        { provide: DealModalService, useValue: mockDealModalService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    scrollToSpy = vi.spyOn(window, 'scrollTo').mockReturnValue();

    fixture = TestBed.createComponent(DealsComponent);
    component = fixture.componentInstance;
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with default tab 0 (Flyers) when query param is absent (D-02)', async () => {
    fixture.detectChanges();
    expect(component.selectedTabIndex()).toBe(0);

    const tabGroup = await loader.getHarness(
      MatTabGroupHarness.with({ selector: '.deals-tab-group' }),
    );
    const tabs = await tabGroup.getTabs();
    expect(tabs.length).toBe(2);
    const selectedTab = await tabGroup.getSelectedTab();
    expect(await selectedTab.getLabel()).toBe('Flyers');
  });

  it('selects tab 1 (Search Deals) when URL query param has tab=search (D-01)', async () => {
    currentQueryParams.set('tab', 'search');
    for (const listener of queryListeners) {
      listener({ get: (key: string) => currentQueryParams.get(key) ?? null });
    }
    fixture.detectChanges();
    expect(component.selectedTabIndex()).toBe(1);

    const tabGroup = await loader.getHarness(
      MatTabGroupHarness.with({ selector: '.deals-tab-group' }),
    );
    const selectedTab = await tabGroup.getSelectedTab();
    expect(await selectedTab.getLabel()).toBe('Search Deals');
  });

  it('navigates with query parameter and resets window scroll on tab change (D-01)', async () => {
    fixture.detectChanges();
    const tabGroup = await loader.getHarness(
      MatTabGroupHarness.with({ selector: '.deals-tab-group' }),
    );
    await tabGroup.selectTab({ label: 'Search Deals' });

    expect(component.selectedTabIndex()).toBe(1);
    expect(navigateSpy).toHaveBeenCalledWith([], {
      relativeTo: component.route,
      queryParams: { tab: 'search' },
      queryParamsHandling: 'merge',
    });
    expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
  });

  it('renders postal code guidance card when household has no postal code (D-16)', async () => {
    mockHouseholdData.set({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Sunny Home',
      postalCode: '',
      timezone: 'America/Toronto',
      role: 'admin',
      joinedAt: '2026-01-01T00:00:00Z',
      createdAt: '2026-01-01T00:00:00Z',
    });
    fixture.detectChanges();

    const card = await loader.getHarness(
      MatCardHarness.with({ selector: '.postal-guidance-card' }),
    );
    expect(await card.getTitleText()).toBe('Set Household Postal Code');

    const settingsBtn = await loader.getHarness(
      MatButtonHarness.with({ text: /Set Household Postal Code/ }),
    );
    expect(settingsBtn).toBeTruthy();

    const tabGroups = await loader.getAllHarnesses(
      MatTabGroupHarness.with({ selector: '.deals-tab-group' }),
    );
    expect(tabGroups.length).toBe(0);
  });

  it('hides postal guidance card and renders tab group when postal code is present across mobile and desktop breakpoints', async () => {
    mockBreakpoint.setMatches('mobile');
    fixture.detectChanges();

    const cards = await loader.getAllHarnesses(
      MatCardHarness.with({ selector: '.postal-guidance-card' }),
    );
    expect(cards.length).toBe(0);

    const tabGroup = await loader.getHarness(
      MatTabGroupHarness.with({ selector: '.deals-tab-group' }),
    );
    expect(tabGroup).toBeTruthy();

    mockBreakpoint.setMatches('desktop');
    fixture.detectChanges();
    expect(await tabGroup.getTabs()).toHaveLength(2);
  });

  it('displays refreshing state in freshness status chip when refreshing is true (D-16)', () => {
    mockFlyersData.set({
      flyers: [],
      stale: false,
      refreshing: true,
      asOf: '2026-11-27T10:00:00Z',
    });
    fixture.detectChanges();

    expect(component.isRefreshing()).toBe(true);
    expect(component.freshnessLabel()).toBe('Refreshing circulars...');
    const compiled = fixture.nativeElement as HTMLElement;
    const freshnessChip = compiled.querySelector('.freshness-chip');
    expect(freshnessChip?.textContent ?? '').toContain('Refreshing circulars...');

    component.onTabChange(1);
    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({ queryParams: { tab: 'search' } }),
    );
    component.onTabChange(0);
    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({ queryParams: { tab: 'flyers' } }),
    );

    mockFlyersData.set({
      flyers: [],
      stale: true,
      refreshing: false,
      asOf: null,
    });
    fixture.detectChanges();
    expect(component.freshnessLabel()).toBeTruthy();

    mockFlyersData.set(undefined as never);
    fixture.detectChanges();
    expect(component.isRefreshing()).toBe(false);
  });
});
