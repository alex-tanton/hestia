import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { OnboardingComponent } from './onboarding.component';
import { ApiClientService } from '../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { routes } from '../../app.routes';
import { authGuard } from '../../core/auth/auth.guard';
import { ShellComponent } from '../../shell/shell.component';
import { householdSchema, type Household } from '@hestia/shared';

describe('OnboardingComponent', () => {
  let mockApi: {
    post: ReturnType<typeof vi.fn>;
  };
  let mockHousehold: {
    activeHouseholdId: ReturnType<typeof signal<string | null>>;
    switchHousehold: ReturnType<typeof vi.fn>;
  };
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    mockApi = {
      post: vi.fn(),
    };
    mockHousehold = {
      activeHouseholdId: signal<string | null>(null),
      switchHousehold: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [OnboardingComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        { provide: ApiClientService, useValue: mockApi },
        { provide: ActiveHouseholdService, useValue: mockHousehold },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('verifies /onboarding is a standalone route guarded by authGuard and outside ShellComponent (D-05, Pitfall 2)', () => {
    const onboardingRoute = routes.find((r) => r.path === 'onboarding');
    expect(onboardingRoute).toBeDefined();
    expect(onboardingRoute?.canActivate).toContain(authGuard);

    const shellRoute = routes.find((r) => r.component === ShellComponent);
    expect(shellRoute).toBeDefined();
    const shellChildren = shellRoute?.children ?? [];
    const childOnboarding = shellChildren.find((r) => r.path === 'onboarding');
    expect(childOnboarding).toBeUndefined();
  });

  it('renders centered viewport container with branded Welcome to Hestia header (AUTH-03, D-05)', () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const viewport = compiled.querySelector('.onboarding-viewport');
    expect(viewport).not.toBeNull();

    const title = compiled.querySelector('.brand-title');
    expect(title?.textContent).toContain('Welcome to Hestia');

    const subtitle = compiled.querySelector('.subtitle');
    expect(subtitle?.textContent).toContain("Let's set up your household workspace");
  });

  it('renders 3-step linear mat-stepper with Step 1: Household, Step 2: Favorite Stores, Step 3: All Set (D-08, UI-SPEC partial)', () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const stepper = fixture.componentInstance.stepper;
    expect(stepper).toBeDefined();
    expect(stepper?.linear).toBe(true);

    const steps = stepper?.steps.toArray() ?? [];
    expect(steps.length).toBe(3);

    expect(steps[0]?.label).toBe('Household');
    expect(steps[1]?.label).toBe('Favorite Stores');
    expect(steps[2]?.label).toBe('All Set');
  });

  it('enforces linear stepper progression so Step 2 and Step 3 cannot be activated before Step 1 validation succeeds', () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const stepper = fixture.componentInstance.stepper!;
    expect(stepper.selectedIndex).toBe(0);
    expect(fixture.componentInstance.isStep1Completed()).toBe(false);

    // Attempting to jump directly to Step 2 or Step 3 while Step 1 is incomplete must fail
    stepper.selectedIndex = 1;
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(0);

    stepper.selectedIndex = 2;
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(0);
  });

  it('Step 1 displays two selectable M3 option cards and toggles between Create and Join forms (D-06)', () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll<HTMLElement>('.choice-card');
    expect(cards.length).toBe(2);

    const createCard = cards[0];
    const joinCard = cards[1];

    expect(createCard?.textContent).toContain('Create a new household');
    expect(createCard?.querySelector('mat-icon[svgIcon="home"]')).not.toBeNull();
    expect(joinCard?.textContent).toContain('Join an existing household');
    expect(joinCard?.querySelector('mat-icon[svgIcon="group"]')).not.toBeNull();

    // Default choice is create
    expect(fixture.componentInstance.householdChoice()).toBe('create');
    expect(createCard?.classList.contains('selected')).toBe(true);
    expect(compiled.querySelector('input[placeholder="12345"]')).not.toBeNull();
    expect(
      compiled.querySelector('input[placeholder="Enter 8-character code or token"]'),
    ).toBeNull();

    // Click join card
    joinCard?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.householdChoice()).toBe('join');
    expect(joinCard?.classList.contains('selected')).toBe(true);
    expect(
      compiled.querySelector('input[placeholder="Enter 8-character code or token"]'),
    ).not.toBeNull();
    expect(compiled.querySelector('input[placeholder="12345"]')).toBeNull();

    // Click create card back
    createCard?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.householdChoice()).toBe('create');
    expect(createCard?.classList.contains('selected')).toBe(true);
  });

  it('creates household with valid name, 5-digit postal code, and browser timezone, advancing to Step 2 (D-06, Pitfall 3)', async () => {
    const mockCreated: Household = {
      id: 'hh-1234',
      name: 'Maple House',
      postalCode: '12345',
      timezone: 'America/Montreal',
      role: 'admin',
      joinedAt: '2026-11-26T12:00:00.000Z',
      createdAt: '2026-11-26T12:00:00.000Z',
    };
    mockApi.post.mockResolvedValue(mockCreated);

    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const stepper = fixture.componentInstance.stepper!;
    fixture.componentInstance.householdName.set('Maple House');
    fixture.componentInstance.postalCode.set('12345');
    fixture.detectChanges();

    expect(fixture.componentInstance.isStep1Valid()).toBe(true);

    await fixture.componentInstance.submitStep1(stepper);
    fixture.detectChanges();

    expect(mockApi.post).toHaveBeenCalledWith(
      '/api/households',
      expect.objectContaining({
        name: 'Maple House',
        postalCode: '12345',
        timezone: expect.any(String) as unknown as string,
      }),
      householdSchema,
    );

    expect(fixture.componentInstance.createdHousehold()).toEqual({
      id: 'hh-1234',
      name: 'Maple House',
    });
    expect(fixture.componentInstance.isStep1Completed()).toBe(true);
    expect(stepper.selectedIndex).toBe(1);
  });

  it('joins household with valid invite code, advancing to Step 2 (D-06)', async () => {
    const mockJoined: Household = {
      id: 'hh-join-99',
      name: 'Shared Loft',
      postalCode: '00000',
      timezone: 'UTC',
      role: 'member',
      joinedAt: '2026-11-26T12:00:00.000Z',
      createdAt: '2026-11-26T12:00:00.000Z',
    };
    mockApi.post.mockResolvedValue(mockJoined);

    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const stepper = fixture.componentInstance.stepper!;
    fixture.componentInstance.setHouseholdChoice('join');
    fixture.componentInstance.inviteCode.set('INVITE88');
    fixture.detectChanges();

    expect(fixture.componentInstance.isStep1Valid()).toBe(true);

    await fixture.componentInstance.submitStep1(stepper);
    fixture.detectChanges();

    expect(mockApi.post).toHaveBeenCalledWith(
      '/api/households/join',
      { tokenOrCode: 'INVITE88' },
      householdSchema,
    );

    expect(fixture.componentInstance.createdHousehold()).toEqual({
      id: 'hh-join-99',
      name: 'Shared Loft',
    });
    expect(fixture.componentInstance.isStep1Completed()).toBe(true);
    expect(stepper.selectedIndex).toBe(1);
  });

  it('displays inline error banner when household creation or joining fails (UI-SPEC copywriting)', async () => {
    mockApi.post.mockRejectedValue(new Error('Network failure'));

    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const stepper = fixture.componentInstance.stepper!;
    fixture.componentInstance.householdName.set('Failing Home');
    fixture.componentInstance.postalCode.set('12345');
    fixture.detectChanges();

    await fixture.componentInstance.submitStep1(stepper);
    fixture.detectChanges();

    expect(stepper.selectedIndex).toBe(0);
    expect(fixture.componentInstance.errorMessage()).toBe(
      'Could not create household: Please check that your household name is not blank and postal code has 5 digits, then tap "Try Again".',
    );

    const compiled = fixture.nativeElement as HTMLElement;
    const errorBanner = compiled.querySelector('.inline-error-banner');
    expect(errorBanner).not.toBeNull();
    expect(errorBanner?.textContent).toContain(
      'Could not create household: Please check that your household name is not blank',
    );

    // Test join failure copy
    fixture.componentInstance.setHouseholdChoice('join');
    fixture.componentInstance.inviteCode.set('BADCODE');
    fixture.detectChanges();

    await fixture.componentInstance.submitStep1(stepper);
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe(
      'Could not join household: The invite code is invalid or expired. Check the code with your household administrator and tap "Try Again".',
    );
  });

  it('Step 2 renders multi-select store filter chips and toggles selections (D-07)', () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.popularBanners.length).toBe(6);
    expect(fixture.componentInstance.selectedStores()).toEqual([]);

    fixture.componentInstance.toggleStore('walmart');
    expect(fixture.componentInstance.selectedStores()).toEqual(['walmart']);
    expect(fixture.componentInstance.isStoreSelected('walmart')).toBe(true);

    fixture.componentInstance.toggleStore('costco');
    expect(fixture.componentInstance.selectedStores()).toEqual(['walmart', 'costco']);

    // Toggling again removes
    fixture.componentInstance.toggleStore('walmart');
    expect(fixture.componentInstance.selectedStores()).toEqual(['costco']);
    expect(fixture.componentInstance.isStoreSelected('walmart')).toBe(false);
  });

  it('Step 2 search filter narrows visible store chips and displays empty state on zero matches (UI-SPEC empty)', () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    fixture.componentInstance.storeFilterQuery.set('cost');
    expect(fixture.componentInstance.filteredBanners()).toEqual([{ id: 'costco', name: 'Costco' }]);

    fixture.componentInstance.storeFilterQuery.set('xyz-nonexistent');
    expect(fixture.componentInstance.filteredBanners().length).toBe(0);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const emptyState = compiled.querySelector('.empty-stores-state');
    expect(emptyState).not.toBeNull();
    expect(emptyState?.textContent).toContain('No matching stores found');
    expect(emptyState?.textContent).toContain(
      'No stores match your search query. Try another name or tap "Skip for now" to continue.',
    );
  });

  it('Step 2 skip button advances to Step 3 without stores (D-07, UI-SPEC copywriting)', () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const stepper = fixture.componentInstance.stepper!;
    // Advance to step 2 with valid step 1
    fixture.componentInstance.householdName.set('Our Home');
    fixture.componentInstance.postalCode.set('12345');
    fixture.componentInstance.completeStep1(stepper);
    fixture.detectChanges();

    expect(stepper.selectedIndex).toBe(1);

    fixture.componentInstance.selectedStores.set(['walmart']);
    fixture.componentInstance.skipStores(stepper);
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedStores()).toEqual([]);
    expect(fixture.componentInstance.isStep2Completed()).toBe(true);
    expect(stepper.selectedIndex).toBe(2);
  });

  it('Step 2 continue button posts favorite stores and transitions to Step 3 (D-07)', async () => {
    mockApi.post.mockResolvedValue({});

    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const stepper = fixture.componentInstance.stepper!;
    fixture.componentInstance.createdHousehold.set({ id: 'hh-1234', name: 'Our Home' });
    fixture.componentInstance.householdName.set('Our Home');
    fixture.componentInstance.postalCode.set('12345');
    fixture.componentInstance.completeStep1(stepper);
    fixture.detectChanges();

    expect(stepper.selectedIndex).toBe(1);

    fixture.componentInstance.selectedStores.set(['metro', 'costco']);
    fixture.detectChanges();

    await fixture.componentInstance.submitStep2(stepper);
    fixture.detectChanges();

    expect(mockApi.post).toHaveBeenCalledWith('/api/households/hh-1234/favorite-stores', {
      merchantId: 'metro',
      merchantName: 'Metro',
    });
    expect(mockApi.post).toHaveBeenCalledWith('/api/households/hh-1234/favorite-stores', {
      merchantId: 'costco',
      merchantName: 'Costco',
    });

    expect(fixture.componentInstance.isStep2Completed()).toBe(true);
    expect(stepper.selectedIndex).toBe(2);
  });

  it('Step 3 displays household summary and clicking Enter Dashboard calls ActiveHouseholdService and routes to /dashboard (D-08, UI-SPEC long-text)', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();

    const longHouseholdName = 'The Extremely Long Named Household Estate of Aberrance and Friends';
    fixture.componentInstance.createdHousehold.set({
      id: 'hh-5555',
      name: longHouseholdName,
    });
    fixture.componentInstance.householdName.set(longHouseholdName);
    fixture.componentInstance.postalCode.set('12345');
    fixture.componentInstance.selectedStores.set(['walmart', 'maxi', 'iga']);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const nameEl = compiled.querySelector('.household-name-truncated');
    expect(nameEl?.textContent).toContain(longHouseholdName);

    const storesEl = compiled.querySelector('.summary-details');
    expect(storesEl?.textContent).toContain('3 stores selected');

    await fixture.componentInstance.finishOnboarding();

    expect(mockHousehold.switchHousehold).toHaveBeenCalledWith('hh-5555', longHouseholdName);
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });
});
