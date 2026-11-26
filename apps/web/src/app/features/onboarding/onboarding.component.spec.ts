import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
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

describe('OnboardingComponent - Task 1 Skeleton & Route Isolation', () => {
  let mockApi: {
    post: ReturnType<typeof vi.fn>;
  };
  let mockHousehold: {
    activeHouseholdId: ReturnType<typeof signal<string | null>>;
    switchHousehold: ReturnType<typeof vi.fn>;
  };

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
  });

  it('verifies /onboarding is a standalone route guarded by authGuard and outside ShellComponent (D-05, Pitfall 2)', () => {
    const onboardingRoute = routes.find((r) => r.path === 'onboarding');
    expect(onboardingRoute).toBeDefined();
    expect(onboardingRoute?.canActivate).toContain(authGuard);

    // Shell route contains children; onboarding must NOT be inside children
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

    // When Step 1 becomes valid and is marked completed
    fixture.componentInstance.householdName.set('Our Home');
    fixture.componentInstance.postalCode.set('12345');
    expect(fixture.componentInstance.isStep1Valid()).toBe(true);

    fixture.componentInstance.completeStep1(stepper);
    fixture.detectChanges();

    expect(fixture.componentInstance.isStep1Completed()).toBe(true);
    expect(stepper.selectedIndex).toBe(1);
  });
});
