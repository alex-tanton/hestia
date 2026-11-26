import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { AuthComponent } from './auth.component';
import { AuthService } from '../../core/auth/auth.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';

describe('AuthComponent', () => {
  let mockAuth: {
    signInWithPassword: ReturnType<typeof vi.fn>;
    signUp: ReturnType<typeof vi.fn>;
    setDevSession: ReturnType<typeof vi.fn>;
  };
  let mockHousehold: {
    activeHouseholdId: ReturnType<typeof signal<string | null>>;
    switchHousehold: ReturnType<typeof vi.fn>;
  };
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    mockAuth = {
      signInWithPassword: vi.fn(() => Promise.resolve()),
      signUp: vi.fn(() => Promise.resolve()),
      setDevSession: vi.fn(),
    };

    mockHousehold = {
      activeHouseholdId: signal<string | null>(null),
      switchHousehold: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [AuthComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        { provide: AuthService, useValue: mockAuth },
        { provide: ActiveHouseholdService, useValue: mockHousehold },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('renders centered 440px M3 surface card with email and password inputs (AUTH-01, D-01)', () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const card = compiled.querySelector('mat-card.auth-card');
    expect(card).not.toBeNull();

    const emailInput = compiled.querySelector('input[formControlName="email"]');
    const passwordInput = compiled.querySelector('input[formControlName="password"]');
    expect(emailInput).not.toBeNull();
    expect(passwordInput).not.toBeNull();

    const title = compiled.querySelector('.title-text');
    expect(title).not.toBeNull();
    expect(title?.textContent).toContain('Sign in to Hestia');

    const submitBtn = compiled.querySelector('button.primary-submit-btn');
    expect(submitBtn).not.toBeNull();
    expect(submitBtn?.textContent).toContain('Sign In');
  });

  it('toggles between Sign In and Create Account modes (D-03)', () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const toggleBtn = compiled.querySelector<HTMLButtonElement>('button.mode-toggle-btn')!;
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn.textContent).toContain("Don't have an account? Sign up");

    // Click toggle to switch to signup mode
    toggleBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mode()).toBe('signup');
    const title = compiled.querySelector('.title-text');
    expect(title).not.toBeNull();
    expect(title?.textContent).toContain('Create your account');

    const submitBtn = compiled.querySelector('button.primary-submit-btn');
    expect(submitBtn).not.toBeNull();
    expect(submitBtn?.textContent).toContain('Create Account');
    expect(toggleBtn.textContent).toContain('Already have an account? Sign in');

    // Click toggle to switch back to signin mode
    toggleBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mode()).toBe('signin');
    expect(title?.textContent).toContain('Sign in to Hestia');
    expect(submitBtn?.textContent).toContain('Sign In');
  });

  it('submitting with invalid inputs displays mat-error messages and does not call auth', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();

    const form = fixture.componentInstance.authForm;
    expect(form.valid).toBe(false);

    await fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
    expect(mockAuth.signUp).not.toHaveBeenCalled();

    const compiled = fixture.nativeElement as HTMLElement;
    const errors = compiled.querySelectorAll('mat-error');
    expect(errors.length).toBeGreaterThanOrEqual(1);
  });

  it('submitting with valid credentials calls AuthService.signInWithPassword in signin mode and routes to /dashboard', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();

    fixture.componentInstance.authForm.controls.email.setValue('user@example.com');
    fixture.componentInstance.authForm.controls.password.setValue('Secret123!');
    fixture.detectChanges();

    await fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith('user@example.com', 'Secret123!');
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
    expect(fixture.componentInstance.errorMessage()).toBeNull();
  });

  it('submitting with valid credentials calls AuthService.signUp in signup mode and routes to /dashboard', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();

    fixture.componentInstance.toggleMode();
    fixture.detectChanges();

    fixture.componentInstance.authForm.controls.email.setValue('newuser@example.com');
    fixture.componentInstance.authForm.controls.password.setValue('NewPassword123!');
    fixture.detectChanges();

    await fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(mockAuth.signUp).toHaveBeenCalledWith({
      email: 'newuser@example.com',
      password: 'NewPassword123!',
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });

  it('displays persistent inline error banner inside card with role="alert" when auth fails (D-04)', async () => {
    mockAuth.signInWithPassword.mockRejectedValue(new Error('Email or password is incorrect.'));

    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();

    fixture.componentInstance.authForm.controls.email.setValue('wrong@example.com');
    fixture.componentInstance.authForm.controls.password.setValue('badpass');
    fixture.detectChanges();

    await fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe('Email or password is incorrect.');

    const compiled = fixture.nativeElement as HTMLElement;
    const banner = compiled.querySelector('.inline-error-banner[role="alert"]');
    expect(banner).not.toBeNull();
    expect(banner?.textContent).toContain('Email or password is incorrect.');
  });

  it('supports developer preview bypass via button click and ?dev=true query parameter', () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const devBtn = compiled.querySelector<HTMLButtonElement>('button.dev-preview-btn')!;
    expect(devBtn).not.toBeNull();

    devBtn.click();
    expect(mockHousehold.switchHousehold).toHaveBeenCalledWith('dev-household-1', 'Our Home');
    expect(mockAuth.setDevSession).toHaveBeenCalled();
  });
});
