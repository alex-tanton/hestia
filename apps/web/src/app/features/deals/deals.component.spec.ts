import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DealsComponent } from './deals.component';
import { DealsService } from './services/deals.service';
import { DealModalService } from './services/deal-modal.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import type { Household, FlyersResponse } from '@hestia/shared';

describe('DealsComponent', () => {
  let fixture: ComponentFixture<DealsComponent>;
  let component: DealsComponent;
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;
  let scrollToSpy: ReturnType<typeof vi.spyOn>;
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
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with default tab 0 (Flyers) when query param is absent (D-02)', () => {
    fixture.detectChanges();
    expect(component.selectedTabIndex()).toBe(0);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.deals-tab-group')).toBeTruthy();
  });

  it('selects tab 1 (Search Deals) when URL query param has tab=search (D-01)', () => {
    currentQueryParams.set('tab', 'search');
    for (const listener of queryListeners) {
      listener({ get: (key: string) => currentQueryParams.get(key) ?? null });
    }
    fixture.detectChanges();
    expect(component.selectedTabIndex()).toBe(1);
  });

  it('navigates with query parameter and resets window scroll on tab change (D-01)', () => {
    fixture.detectChanges();
    component.onTabChange(1);

    expect(component.selectedTabIndex()).toBe(1);
    expect(navigateSpy).toHaveBeenCalledWith([], {
      relativeTo: component.route,
      queryParams: { tab: 'search' },
      queryParamsHandling: 'merge',
    });
    expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
  });

  it('renders postal code guidance card when household has no postal code (D-16)', () => {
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

    const compiled = fixture.nativeElement as HTMLElement;
    const card = compiled.querySelector('.postal-guidance-card');
    expect(card).toBeTruthy();
    expect(card?.textContent ?? '').toContain('Set Household Postal Code');
    expect(compiled.querySelector('.deals-tab-group')).toBeNull();
  });

  it('hides postal guidance card and renders tab group when postal code is present', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.postal-guidance-card')).toBeNull();
    expect(compiled.querySelector('.deals-tab-group')).toBeTruthy();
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
  });
});
