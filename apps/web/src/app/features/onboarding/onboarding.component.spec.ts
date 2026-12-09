import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { expect, vi } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatStepperHarness } from '@angular/material/stepper/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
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

const flushPromises = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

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

  afterEach(() => {
    vi.restoreAllMocks();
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

  it('renders centered viewport container with branded Welcome to Hestia header (AUTH-03, D-05)', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const stepperCard = await loader.getHarness(MatCardHarness.with({ selector: '.stepper-card' }));
    expect(stepperCard).toBeTruthy();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-title')?.textContent).toContain('Welcome to Hestia');
    expect(compiled.querySelector('.subtitle')?.textContent).toContain(
      "Let's set up your household workspace",
    );
  });

  it('renders 3-step linear mat-stepper with Step 1: Household, Step 2: Favorite Stores, Step 3: All Set (D-08, UI-SPEC partial)', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const stepper = await loader.getHarness(MatStepperHarness);
    const steps = await stepper.getSteps();
    expect(steps).toHaveLength(3);

    expect(await steps[0]!.getLabel()).toBe('Household');
    expect(await steps[1]!.getLabel()).toBe('Favorite Stores');
    expect(await steps[2]!.getLabel()).toBe('All Set');
  });

  it('enforces linear stepper progression so Step 2 and Step 3 cannot be activated before Step 1 validation succeeds', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const stepper = await loader.getHarness(MatStepperHarness);
    const steps = await stepper.getSteps();

    expect(await steps[0]!.isSelected()).toBe(true);
    expect(fixture.componentInstance.isStep1Completed()).toBe(false);

    // Attempting to select Step 2 or Step 3 while Step 1 is incomplete must keep Step 1 selected
    await steps[1]!.select();
    expect(await steps[0]!.isSelected()).toBe(true);

    await steps[2]!.select();
    expect(await steps[0]!.isSelected()).toBe(true);
  });

  it('Step 1 displays two selectable M3 option cards and toggles between Create and Join forms (D-06)', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const cards = await loader.getAllHarnesses(MatCardHarness.with({ selector: '.choice-card' }));
    expect(cards).toHaveLength(2);

    const createCard = cards[0]!;
    const joinCard = cards[1]!;

    expect(await createCard.getText()).toContain('Create a new household');
    expect(await joinCard.getText()).toContain('Join an existing household');

    // Default choice is create
    expect(fixture.componentInstance.householdChoice()).toBe('create');
    expect(
      await loader.getAllHarnesses(
        MatFormFieldHarness.with({ floatingLabelText: 'Postal Code (5-digit)' }),
      ),
    ).toHaveLength(1);
    expect(
      await loader.getAllHarnesses(MatFormFieldHarness.with({ floatingLabelText: 'Invite Code' })),
    ).toHaveLength(0);

    // Click join card
    await (await joinCard.host()).click();
    expect(fixture.componentInstance.householdChoice()).toBe('join');
    expect(
      await loader.getAllHarnesses(MatFormFieldHarness.with({ floatingLabelText: 'Invite Code' })),
    ).toHaveLength(1);
    expect(
      await loader.getAllHarnesses(
        MatFormFieldHarness.with({ floatingLabelText: 'Postal Code (5-digit)' }),
      ),
    ).toHaveLength(0);

    // Click create card back
    await (await createCard.host()).click();
    expect(fixture.componentInstance.householdChoice()).toBe('create');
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
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Household name' }),
    );
    const postalField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Postal Code (5-digit)' }),
    );
    await (await nameField.getControl(MatInputHarness))?.setValue('Maple House');
    await (await postalField.getControl(MatInputHarness))?.setValue('12345');

    const ctaBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Continue to Store Selection' }),
    );
    expect(await ctaBtn.isDisabled()).toBe(false);
    await ctaBtn.click();
    await flushPromises();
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

    const stepper = await loader.getHarness(MatStepperHarness);
    const steps = await stepper.getSteps();
    expect(await steps[1]!.isSelected()).toBe(true);
    expect(fixture.componentInstance.createdHousehold()).toEqual({
      id: 'hh-1234',
      name: 'Maple House',
    });
  });

  it('renders progress spinner while household creation is pending', async () => {
    let resolvePost!: (val: Household) => void;
    mockApi.post.mockReturnValueOnce(
      new Promise<Household>((resolve) => {
        resolvePost = resolve;
      }),
    );

    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Household name' }),
    );
    const postalField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Postal Code (5-digit)' }),
    );
    await (await nameField.getControl(MatInputHarness))?.setValue('Maple House');
    await (await postalField.getControl(MatInputHarness))?.setValue('12345');

    const ctaBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Continue to Store Selection' }),
    );
    await ctaBtn.click();

    expect(await loader.getHarness(MatProgressSpinnerHarness)).toBeTruthy();

    resolvePost({
      id: 'hh-1234',
      name: 'Maple House',
      postalCode: '12345',
      timezone: 'UTC',
      role: 'admin',
      joinedAt: '2026-11-26T12:00:00.000Z',
      createdAt: '2026-11-26T12:00:00.000Z',
    });
    await fixture.whenStable();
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
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const cards = await loader.getAllHarnesses(MatCardHarness.with({ selector: '.choice-card' }));
    await (await cards[1]!.host()).click();

    const inviteField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Invite Code' }),
    );
    await (await inviteField.getControl(MatInputHarness))?.setValue('INVITE88');

    const joinBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Join Household Group' }),
    );
    await joinBtn.click();
    await flushPromises();
    fixture.detectChanges();

    expect(mockApi.post).toHaveBeenCalledWith(
      '/api/households/join',
      { tokenOrCode: 'INVITE88' },
      householdSchema,
    );

    const stepper = await loader.getHarness(MatStepperHarness);
    const steps = await stepper.getSteps();
    expect(await steps[1]!.isSelected()).toBe(true);
    expect(fixture.componentInstance.createdHousehold()).toEqual({
      id: 'hh-join-99',
      name: 'Shared Loft',
    });
  });

  it('displays inline error banner when household creation or joining fails (UI-SPEC copywriting)', async () => {
    mockApi.post.mockRejectedValue(new Error('Network failure'));

    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Household name' }),
    );
    const postalField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Postal Code (5-digit)' }),
    );
    await (await nameField.getControl(MatInputHarness))?.setValue('Failing Home');
    await (await postalField.getControl(MatInputHarness))?.setValue('12345');

    const createBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Continue to Store Selection' }),
    );
    await createBtn.click();
    await flushPromises();
    fixture.detectChanges();

    const stepper = await loader.getHarness(MatStepperHarness);
    const steps = await stepper.getSteps();
    expect(await steps[0]!.isSelected()).toBe(true);
    expect(fixture.componentInstance.errorMessage()).toBe(
      'Could not create household: Please check that your household name is not blank and postal code has 5 digits, then tap "Try Again".',
    );

    const errorBanner = (fixture.nativeElement as HTMLElement).querySelector(
      '.inline-error-banner[role="alert"]',
    );
    expect(errorBanner?.textContent).toContain(
      'Could not create household: Please check that your household name is not blank',
    );

    // Test join failure copy
    const cards = await loader.getAllHarnesses(MatCardHarness.with({ selector: '.choice-card' }));
    await (await cards[1]!.host()).click();

    const inviteField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Invite Code' }),
    );
    await (await inviteField.getControl(MatInputHarness))?.setValue('BADCODE');

    const joinBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Join Household Group' }),
    );
    await joinBtn.click();
    await flushPromises();
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe(
      'Could not join household: The invite code is invalid or expired. Check the code with your household administrator and tap "Try Again".',
    );
  });

  it('Step 2 renders multi-select store filter chips and toggles selections (D-07)', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const chips = await loader.getAllHarnesses(MatChipOptionHarness);
    expect(chips).toHaveLength(6);
    expect(fixture.componentInstance.selectedStores()).toEqual([]);

    const walmartChip = await loader.getHarness(MatChipOptionHarness.with({ text: /Walmart/ }));
    const costcoChip = await loader.getHarness(MatChipOptionHarness.with({ text: /Costco/ }));

    await walmartChip.select();
    expect(await walmartChip.isSelected()).toBe(true);
    expect(fixture.componentInstance.selectedStores()).toEqual(['walmart']);

    await costcoChip.select();
    expect(fixture.componentInstance.selectedStores()).toEqual(['walmart', 'costco']);

    await walmartChip.deselect();
    expect(await walmartChip.isSelected()).toBe(false);
    expect(fixture.componentInstance.selectedStores()).toEqual(['costco']);
  });

  it('Step 2 search filter narrows visible store chips and displays empty state on zero matches (UI-SPEC empty)', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const searchField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Search stores' }),
    );
    const searchInput = await searchField.getControl(MatInputHarness);

    await searchInput?.setValue('cost');
    const filteredChips = await loader.getAllHarnesses(MatChipOptionHarness);
    expect(filteredChips).toHaveLength(1);
    expect(await filteredChips[0]!.getText()).toContain('Costco');

    await searchInput?.setValue('xyz-nonexistent');
    expect(await loader.getAllHarnesses(MatChipOptionHarness)).toHaveLength(0);

    const emptyState = (fixture.nativeElement as HTMLElement).querySelector('.empty-stores-state');
    expect(emptyState).not.toBeNull();
    expect(emptyState?.textContent).toContain('No matching stores found');
    expect(emptyState?.textContent).toContain(
      'No stores match your search query. Try another name or tap "Skip for now" to continue.',
    );
  });

  it('Step 2 skip button advances to Step 3 without stores (D-07, UI-SPEC copywriting)', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    fixture.componentInstance.householdName.set('Our Home');
    fixture.componentInstance.postalCode.set('12345');
    fixture.componentInstance.completeStep1(fixture.componentInstance.stepper!);
    fixture.detectChanges();

    const walmartChip = await loader.getHarness(MatChipOptionHarness.with({ text: /Walmart/ }));
    await walmartChip.select();
    expect(fixture.componentInstance.selectedStores()).toEqual(['walmart']);

    const skipBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Skip store selection for now' }),
    );
    await skipBtn.click();

    expect(fixture.componentInstance.selectedStores()).toEqual([]);
    expect(fixture.componentInstance.isStep2Completed()).toBe(true);

    const stepper = await loader.getHarness(MatStepperHarness);
    const steps = await stepper.getSteps();
    expect(await steps[2]!.isSelected()).toBe(true);
  });

  it('Step 2 continue button posts favorite stores and transitions to Step 3 (D-07)', async () => {
    mockApi.post.mockResolvedValue({});

    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    fixture.componentInstance.createdHousehold.set({ id: 'hh-1234', name: 'Our Home' });
    fixture.componentInstance.householdName.set('Our Home');
    fixture.componentInstance.postalCode.set('12345');
    fixture.componentInstance.completeStep1(fixture.componentInstance.stepper!);
    fixture.detectChanges();

    const metroChip = await loader.getHarness(MatChipOptionHarness.with({ text: /Metro/ }));
    const costcoChip = await loader.getHarness(MatChipOptionHarness.with({ text: /Costco/ }));
    await metroChip.select();
    await costcoChip.select();

    const continueBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Continue to Summary' }),
    );
    await continueBtn.click();
    await flushPromises();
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
    const stepper = await loader.getHarness(MatStepperHarness);
    const steps = await stepper.getSteps();
    expect(await steps[2]!.isSelected()).toBe(true);
  });

  it('Step 3 displays household summary and clicking Enter Dashboard calls ActiveHouseholdService and routes to /dashboard (D-08, UI-SPEC long-text)', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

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
    expect(compiled.querySelector('.household-name-truncated')?.textContent).toContain(
      longHouseholdName,
    );
    expect(compiled.querySelector('.summary-details')?.textContent).toContain('3 stores selected');

    const enterBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Enter Dashboard' }));
    await enterBtn.click();
    await fixture.whenStable();

    expect(mockHousehold.switchHousehold).toHaveBeenCalledWith('hh-5555', longHouseholdName);
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });

  it('supports store filtering, toggleStore, onStoreSelectionChange deselect, and householdForm adapter', async () => {
    const fixture = TestBed.createComponent(OnboardingComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    comp.storeFilterQuery.set('Metro');
    expect(comp.filteredBanners().some((b) => b.id === 'metro')).toBe(true);

    comp.toggleStore('metro');
    expect(comp.isStoreSelected('metro')).toBe(true);
    comp.toggleStore('metro');
    expect(comp.isStoreSelected('metro')).toBe(false);

    comp.onStoreSelectionChange({ isUserInput: false, selected: true } as never, 'metro');
    expect(comp.isStoreSelected('metro')).toBe(false);

    comp.onStoreSelectionChange({ isUserInput: true, selected: true } as never, 'metro');
    expect(comp.isStoreSelected('metro')).toBe(true);
    comp.onStoreSelectionChange({ isUserInput: true, selected: false } as never, 'metro');
    expect(comp.isStoreSelected('metro')).toBe(false);

    comp.householdForm.controls.name.setValue('Test Home');
    comp.householdForm.controls.postalCode.setValue('12345');
    comp.householdForm.controls.inviteCode.setValue('ABC123');
    expect(comp.householdForm.controls.name.value).toBe('Test Home');
    expect(comp.householdForm.controls.postalCode.value).toBe('12345');
    expect(comp.householdForm.controls.inviteCode.value).toBe('ABC123');
    expect(comp.householdForm.valid).toBe(true);

    // Step 1 invalid guard, Step 2 skip/error, enterDashboard with null household
    comp.householdName.set('');
    await comp.submitStep1(comp.stepper!);
    expect(mockApi.post).not.toHaveBeenCalled();

    comp.createdHousehold.set({ id: 'hh-1', name: 'Test' });
    comp.selectedStores.set([]);
    await comp.submitStep2(comp.stepper!);
    expect(comp.isStep2Completed()).toBe(true);

    // Unknown store fallback + finishOnboarding with null createdHousehold
    mockApi.post.mockResolvedValueOnce(undefined);
    comp.selectedStores.set(['unknown-store-id']);
    await comp.submitStep2(comp.stepper!);
    expect(comp.isSubmitting()).toBe(false);

    const navSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    comp.createdHousehold.set(null);
    await comp.finishOnboarding();
    expect(navSpy).toHaveBeenCalledWith(['/dashboard']);
  });
});
