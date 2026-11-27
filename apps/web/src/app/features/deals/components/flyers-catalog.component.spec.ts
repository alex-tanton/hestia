import { describe, expect, it, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { FlyersCatalogComponent } from './flyers-catalog.component';
import { DealsService } from '../services/deals.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Flyer, FlyersResponse } from '@hestia/shared';

function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').trim();
}

describe('FlyersCatalogComponent', () => {
  let fixture: ComponentFixture<FlyersCatalogComponent>;
  let component: FlyersCatalogComponent;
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
    component = fixture.componentInstance;
  });

  it('renders store scope options and populated flyer cards (D-14)', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const scopeOptions = compiled.querySelectorAll('mat-chip-option');
    expect(scopeOptions.length).toBe(2);
    expect(textOf(scopeOptions[0])).toBe('Favorite Stores');
    expect(textOf(scopeOptions[1])).toBe('All Stores');

    const cards = compiled.querySelectorAll('app-flyer-card');
    expect(cards.length).toBe(2);
  });

  it('navigates to /deals/flyers/:id when browse button is triggered (D-13)', () => {
    fixture.detectChanges();

    const first = mockFlyers[0];
    expect(first).toBeDefined();
    if (first) {
      component.onBrowseFlyer(first);
    }

    expect(navigateSpy).toHaveBeenCalledWith(['/deals/flyers', 'flyer-1']);
  });

  it('renders empty surface card with Refresh Deals button when zero flyers are found', () => {
    mockFlyersData.set({
      flyers: [],
      stale: false,
      refreshing: false,
      asOf: '2026-11-27T10:00:00Z',
    });
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty-surface-card')).toBeTruthy();
    expect(textOf(compiled.querySelector('.empty-headline'))).toBe('No active flyers found');

    const refreshBtn = compiled.querySelector<HTMLButtonElement>('.empty-surface-card button')!;
    refreshBtn.click();

    expect(mockRefetch).toHaveBeenCalled();
  });

  it('renders skeleton placeholders while loading (UI-SPEC)', () => {
    mockIsLoading.set(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const skeletons = compiled.querySelectorAll('.skeleton-flyer-card');
    expect(skeletons.length).toBe(3);
  });

  it('renders error surface card when query fails (UI-SPEC)', () => {
    mockIsError.set(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.error-surface-card')).toBeTruthy();
    expect(textOf(compiled.querySelector('mat-card-title'))).toBe('Unable to load flyers');
  });
});
