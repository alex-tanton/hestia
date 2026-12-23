import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { FlyersCatalogComponent } from './flyers-catalog.component';
import { DealsService } from '../services/deals.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Flyer, FlyersResponse } from '@hestia/shared';

describe('FlyersCatalogComponent', () => {
  let fixture: ComponentFixture<FlyersCatalogComponent>;
  let loader: HarnessLoader;
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  const mockFlyers: Flyer[] = [
    {
      flyerId: 'flyer-1',
      merchantId: 'm-nofrills',
      merchantName: 'No Frills',
      validFrom: '2026-11-24',
      validTo: '2026-11-30',
      thumbnailUrl: null,
      logoUrl: null,
      isFavorite: true,
      itemCount: 42,
    },
    {
      flyerId: 'flyer-2',
      merchantId: 'm-metro',
      merchantName: 'Metro',
      validFrom: '2026-11-24',
      validTo: '2026-11-30',
      thumbnailUrl: null,
      logoUrl: null,
      isFavorite: false,
      itemCount: 65,
    },
  ];

  const mockFlyersData = signal<FlyersResponse>({
    flyers: mockFlyers,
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
      isLoading: mockIsLoading,
      isError: mockIsError,
      refetch: mockRefetch,
    })),
  };

  beforeEach(async () => {
    mockFlyersData.set({
      flyers: mockFlyers,
      stale: false,
      refreshing: false,
      asOf: '2026-11-27T10:00:00Z',
    });
    mockIsLoading.set(false);
    mockIsError.set(false);
    mockRefetch.mockClear();

    await TestBed.configureTestingModule({
      imports: [FlyersCatalogComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: DealsService, useValue: mockDealsService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(FlyersCatalogComponent);
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('renders store scope options and populated flyer cards (D-14)', async () => {
    fixture.detectChanges();

    const scopeOptions = await loader.getAllHarnesses(MatChipOptionHarness);
    expect(scopeOptions.length).toBe(2);
    expect(await scopeOptions[0]!.getText()).toBe('Favorite Stores');
    expect(await scopeOptions[1]!.getText()).toBe('All Stores');

    const flyerCards = await loader.getAllHarnesses(
      MatCardHarness.with({ selector: '.flyer-card' }),
    );
    expect(flyerCards.length).toBe(2);
  });

  it('navigates to /deals/flyers/:id when browse button is clicked (D-13)', async () => {
    fixture.detectChanges();

    const browseButtons = await loader.getAllHarnesses(
      MatButtonHarness.with({ text: 'Browse Flyer' }),
    );
    expect(browseButtons.length).toBe(2);
    await browseButtons[0]!.click();

    expect(navigateSpy).toHaveBeenCalledWith(['/deals/flyers', 'flyer-1']);
  });

  it('renders empty surface card with Refresh Deals button when zero flyers are found', async () => {
    mockFlyersData.set({
      flyers: [],
      stale: false,
      refreshing: false,
      asOf: '2026-11-27T10:00:00Z',
    });
    fixture.detectChanges();

    const emptyCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.empty-surface-card' }),
    );
    expect(await emptyCard.getText()).toContain('No active flyers found');

    const refreshBtn = await emptyCard.getHarness(MatButtonHarness.with({ text: 'Refresh Deals' }));
    await refreshBtn.click();

    expect(mockRefetch).toHaveBeenCalled();
  });

  it('renders skeleton placeholders while loading (UI-SPEC)', () => {
    mockIsLoading.set(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const skeletons = compiled.querySelectorAll('.skeleton-flyer-card');
    expect(skeletons.length).toBe(3);
  });

  it('renders error surface card when query fails (UI-SPEC)', async () => {
    mockIsError.set(true);
    fixture.detectChanges();

    const errorCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.error-surface-card' }),
    );
    expect(await errorCard.getTitleText()).toBe('Unable to load flyers');

    const retryBtn = await errorCard.getHarness(
      MatButtonHarness.with({ text: 'Retry Connection' }),
    );
    await retryBtn.click();
    expect(mockRefetch).toHaveBeenCalled();
  });
});
