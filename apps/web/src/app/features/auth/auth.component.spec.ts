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
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { AuthComponent } from './auth.component';
import { AuthService } from '../../core/auth/auth.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { config } from '../../core/config/config';

const flushPromises = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('AuthComponent', () => {
  let mockAuth: {
    signInWithPassword: ReturnType<typeof vi.fn>;
    signUp: ReturnType<typeof vi.fn>;
    signInWithOtp: ReturnType<typeof vi.fn>;
    verifyOtp: ReturnType<typeof vi.fn>;
    setDevSession: ReturnType<typeof vi.fn>;
  };
  let mockHousehold: {
    activeHouseholdId: ReturnType<typeof signal<string | null>>;
    switchHousehold: ReturnType<typeof vi.fn>;
    hydrateFromServer: ReturnType<typeof vi.fn>;
  };
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    mockAuth = {
      signInWithPassword: vi.fn(() => Promise.resolve()),
      signUp: vi.fn(() => Promise.resolve()),
      signInWithOtp: vi.fn(() => Promise.resolve()),
      verifyOtp: vi.fn(() => Promise.resolve()),
      setDevSession: vi.fn(),
    };

    mockHousehold = {
      activeHouseholdId: signal<string | null>(null),
      switchHousehold: vi.fn(),
      hydrateFromServer: vi.fn(() => Promise.resolve()),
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

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders centered 440px M3 surface card with email and password inputs (AUTH-01, D-01)', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const card = await loader.getHarness(MatCardHarness.with({ selector: '.auth-card' }));
    expect(await card.getTitleText()).toContain('Sign in to Hestia');

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    const passwordField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Password' }),
    );
    expect(await emailField.getControl(MatInputHarness)).toBeTruthy();
    expect(await passwordField.getControl(MatInputHarness)).toBeTruthy();

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    expect(await submitBtn.getText()).toContain('Sign In');
  });

  it('toggles between Sign In and Create Account modes (D-03)', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const card = await loader.getHarness(MatCardHarness);
    const toggleBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.mode-toggle-btn' }),
    );
    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );

    expect(await toggleBtn.getText()).toContain("Don't have an account? Sign up");

    await toggleBtn.click();
    expect(fixture.componentInstance.mode()).toBe('signup');
    expect(await card.getTitleText()).toContain('Create your account');
    expect(await submitBtn.getText()).toContain('Create Account');
    expect(await toggleBtn.getText()).toContain('Already have an account? Sign in');

    await toggleBtn.click();
    expect(fixture.componentInstance.mode()).toBe('signin');
    expect(await card.getTitleText()).toContain('Sign in to Hestia');
    expect(await submitBtn.getText()).toContain('Sign In');
  });

  it('submitting with invalid inputs displays mat-error messages and does not call auth', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    expect(fixture.componentInstance.authForm.valid).toBe(false);

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    await submitBtn.click();
    await fixture.whenStable();

    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
    expect(mockAuth.signUp).not.toHaveBeenCalled();

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    const passwordField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Password' }),
    );

    expect(await emailField.getTextErrors()).toContain('Email is required');
    expect(await passwordField.getTextErrors()).toContain('Password is required');

    // Invalid email format shows format error
    const emailInput = await emailField.getControl(MatInputHarness);
    await emailInput?.setValue('not-an-email');
    await submitBtn.click();
    expect(await emailField.getTextErrors()).toContain('Enter a valid email address');
  });

  it('submitting with valid credentials calls AuthService.signInWithPassword in signin mode and routes to /dashboard', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    const passwordField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Password' }),
    );
    const emailInput = await emailField.getControl(MatInputHarness);
    const passwordInput = await passwordField.getControl(MatInputHarness);

    await emailInput?.setValue('user@example.com');
    await passwordInput?.setValue('Secret123!');

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    await submitBtn.click();
    await flushPromises();
    fixture.detectChanges();

    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith('user@example.com', 'Secret123!');
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
    expect(fixture.componentInstance.errorMessage()).toBeNull();
  });

  it('renders progress spinner and disables submit button while signInWithPassword is pending', async () => {
    let resolveAuth!: () => void;
    mockAuth.signInWithPassword.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        resolveAuth = resolve;
      }),
    );

    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    const passwordField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Password' }),
    );
    await (await emailField.getControl(MatInputHarness))?.setValue('user@example.com');
    await (await passwordField.getControl(MatInputHarness))?.setValue('Secret123!');

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    await submitBtn.click();

    expect(await submitBtn.isDisabled()).toBe(true);
    const spinner = await loader.getHarness(MatProgressSpinnerHarness);
    expect(spinner).toBeTruthy();

    resolveAuth();
    await flushPromises();
    fixture.detectChanges();

    expect(await loader.getAllHarnesses(MatProgressSpinnerHarness)).toHaveLength(0);
  });

  it('submitting with valid credentials calls AuthService.signUp in signup mode and routes to /onboarding', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const toggleBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.mode-toggle-btn' }),
    );
    await toggleBtn.click();

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    const passwordField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Password' }),
    );
    await (await emailField.getControl(MatInputHarness))?.setValue('newuser@example.com');
    await (await passwordField.getControl(MatInputHarness))?.setValue('NewPassword123!');

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    await submitBtn.click();
    await flushPromises();
    fixture.detectChanges();

    expect(mockAuth.signUp).toHaveBeenCalledWith({
      email: 'newuser@example.com',
      password: 'NewPassword123!',
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/onboarding']);
  });

  it('displays persistent inline error banner inside card with role="alert" when auth fails (D-04)', async () => {
    mockAuth.signInWithPassword.mockRejectedValue(new Error('Email or password is incorrect.'));

    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    const passwordField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Password' }),
    );
    await (await emailField.getControl(MatInputHarness))?.setValue('wrong@example.com');
    await (await passwordField.getControl(MatInputHarness))?.setValue('badpass');

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    await submitBtn.click();
    await flushPromises();
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe('Email or password is incorrect.');

    const cardHost = await (await loader.getHarness(MatCardHarness)).host();
    const banner = (fixture.nativeElement as HTMLElement).querySelector(
      '.inline-error-banner[role="alert"]',
    );
    expect(cardHost).toBeTruthy();
    expect(banner).not.toBeNull();
    expect(banner?.textContent).toContain('Email or password is incorrect.');
  });

  it('supports developer preview bypass via button click', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const devBtn = await loader.getHarness(MatButtonHarness.with({ selector: '.dev-preview-btn' }));
    await devBtn.click();

    expect(mockHousehold.switchHousehold).toHaveBeenCalledWith('dev-household-1', 'Our Home');
    expect(mockAuth.setDevSession).toHaveBeenCalled();
  });

  it('switches between password and OTP modes without clearing email when magicLinkEnabled is true (D-01, Pitfall 5)', async () => {
    vi.spyOn(config, 'magicLinkEnabled', 'get').mockReturnValue(true);

    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    const emailInput = await emailField.getControl(MatInputHarness);
    await emailInput?.setValue('retainme@example.com');

    const methodBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.method-toggle-btn' }),
    );
    expect(await methodBtn.getText()).toContain('Email me a sign-in code instead');

    await methodBtn.click();

    expect(fixture.componentInstance.method()).toBe('otp');
    expect(fixture.componentInstance.email()).toBe('retainme@example.com');
    expect(
      await loader.getAllHarnesses(MatFormFieldHarness.with({ floatingLabelText: 'Password' })),
    ).toHaveLength(0);
    expect(await methodBtn.getText()).toContain('Sign in with password instead');

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    expect(await submitBtn.getText()).toContain('Send Sign-In Code');

    await methodBtn.click();

    expect(fixture.componentInstance.method()).toBe('password');
    expect(fixture.componentInstance.email()).toBe('retainme@example.com');
    expect(
      await loader.getAllHarnesses(MatFormFieldHarness.with({ floatingLabelText: 'Password' })),
    ).toHaveLength(1);
    expect(await submitBtn.getText()).toContain('Sign In');
  });

  it('submitting email in OTP mode calls AuthService.signInWithOtp and transitions in-place to verify step (AUTH-02, D-02)', async () => {
    vi.spyOn(config, 'magicLinkEnabled', 'get').mockReturnValue(true);

    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const methodBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.method-toggle-btn' }),
    );
    await methodBtn.click();

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    await (await emailField.getControl(MatInputHarness))?.setValue('otpuser@example.com');

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    await submitBtn.click();
    await flushPromises();
    fixture.detectChanges();

    expect(mockAuth.signInWithOtp).toHaveBeenCalledWith('otpuser@example.com');
    expect(fixture.componentInstance.step()).toBe('verify');

    const codeField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Verification code' }),
    );
    expect(await codeField.getControl(MatInputHarness)).toBeTruthy();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.verify-instructions')?.textContent).toContain(
      'otpuser@example.com',
    );
  });

  it('displays inline error banner when signInWithOtp fails', async () => {
    vi.spyOn(config, 'magicLinkEnabled', 'get').mockReturnValue(true);
    mockAuth.signInWithOtp.mockRejectedValue(new Error('Rate limit exceeded'));

    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const methodBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.method-toggle-btn' }),
    );
    await methodBtn.click();

    const emailField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Email address' }),
    );
    await (await emailField.getControl(MatInputHarness))?.setValue('otpuser@example.com');

    const submitBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    await submitBtn.click();
    await flushPromises();
    fixture.detectChanges();

    expect(fixture.componentInstance.step()).toBe('request');
    const banner = (fixture.nativeElement as HTMLElement).querySelector(
      '.inline-error-banner[role="alert"]',
    );
    expect(banner?.textContent).toContain('Rate limit exceeded');
  });

  it('verify step displays monospace 6-digit input and 60-second countdown (D-02, UI-SPEC)', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.componentInstance.method.set('otp');
    fixture.componentInstance.step.set('verify');
    fixture.componentInstance.authForm.controls.email.setValue('otpuser@example.com');
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const codeField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Verification code' }),
    );
    const codeInput = await codeField.getControl(MatInputHarness);
    const inputHost = await codeInput?.host();

    expect(await inputHost?.getAttribute('maxlength')).toBe('6');
    expect(await inputHost?.getAttribute('inputmode')).toBe('numeric');
    expect(await inputHost?.getAttribute('aria-label')).toBe('6-character verification code');

    const countdownText = (fixture.nativeElement as HTMLElement).querySelector('.countdown-text');
    expect(countdownText?.textContent).toContain('Resend code in 60s');
  });

  it('entering 6 characters in code input auto-triggers AuthService.verifyOtp and routes to /dashboard (D-02)', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.componentInstance.method.set('otp');
    fixture.componentInstance.step.set('verify');
    fixture.componentInstance.authForm.controls.email.setValue('otpuser@example.com');
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const codeField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Verification code' }),
    );
    const codeInput = await codeField.getControl(MatInputHarness);
    await codeInput?.setValue('654321');
    await fixture.whenStable();

    expect(mockAuth.verifyOtp).toHaveBeenCalledWith('otpuser@example.com', '654321');
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });

  it('failed OTP verification displays persistent inline error banner and retains code (D-04, UI-SPEC)', async () => {
    mockAuth.verifyOtp.mockRejectedValue(new Error('Invalid token'));

    const fixture = TestBed.createComponent(AuthComponent);
    fixture.componentInstance.method.set('otp');
    fixture.componentInstance.step.set('verify');
    fixture.componentInstance.authForm.controls.email.setValue('otpuser@example.com');
    fixture.componentInstance.code.set('999999');
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const verifyBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.primary-submit-btn' }),
    );
    await verifyBtn.click();
    await flushPromises();
    fixture.detectChanges();

    const expectedMsg =
      "Verification failed: The 6-character code is invalid or has expired. Tap 'Resend code' to request a new code.";
    expect(fixture.componentInstance.errorMessage()).toBe(expectedMsg);

    const banner = (fixture.nativeElement as HTMLElement).querySelector(
      '.inline-error-banner[role="alert"]',
    );
    expect(banner).not.toBeNull();
    expect(banner?.textContent).toContain(expectedMsg);
    expect(fixture.componentInstance.code()).toBe('999999');
  });

  it('resend code re-invokes signInWithOtp and restarts countdown when countdown reaches 0 (D-02)', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.componentInstance.method.set('otp');
    fixture.componentInstance.step.set('verify');
    fixture.componentInstance.authForm.controls.email.setValue('otpuser@example.com');
    fixture.componentInstance.countdown.set(0);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const resendBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.resend-code-btn' }),
    );
    expect(await resendBtn.getText()).toContain('Resend code');

    await resendBtn.click();
    await flushPromises();
    fixture.detectChanges();

    expect(mockAuth.signInWithOtp).toHaveBeenCalledWith('otpuser@example.com');
    expect(fixture.componentInstance.countdown()).toBe(60);
  });

  it('change email returns to request step while retaining email (D-02)', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.componentInstance.method.set('otp');
    fixture.componentInstance.step.set('verify');
    fixture.componentInstance.authForm.controls.email.setValue('change@example.com');
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const changeBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: '.change-email-btn' }),
    );
    await changeBtn.click();

    expect(fixture.componentInstance.step()).toBe('request');
    expect(fixture.componentInstance.email()).toBe('change@example.com');
  });

  it('handles OTP invalid email, OTP send/resend errors, short OTP guard, and authForm helpers', async () => {
    const fixture = TestBed.createComponent(AuthComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    // authForm helpers
    comp.authForm.controls.email.setValue('bad-email');
    comp.authForm.controls.password.setValue('pw');
    comp.authForm.controls.code.setValue('123');
    comp.authForm.markAllAsTouched();
    expect(comp.authForm.controls.email.hasError('email')).toBe(true);
    expect(comp.authForm.controls.password.hasError('required')).toBe(false);

    // OTP submit with invalid email
    comp.method.set('otp');
    comp.email.set('invalid');
    await comp.submit();
    expect(comp.isSubmitted()).toBe(true);

    // OTP send error with problem.detail
    comp.email.set('ok@example.com');
    mockAuth.signInWithOtp.mockRejectedValueOnce({ problem: { detail: 'Rate limited' } });
    await comp.submit();
    expect(comp.errorMessage()).toBe('Rate limited');

    // OTP verify step via submit() and short code guard
    comp.step.set('verify');
    comp.code.set('12');
    await comp.submitOtpVerify('12');
    expect(mockAuth.verifyOtp).not.toHaveBeenCalled();

    comp.code.set('123456');
    expect(comp.authForm.valid).toBe(true);
    await comp.submit();
    expect(mockAuth.verifyOtp).toHaveBeenCalledWith('ok@example.com', '123456');

    // resendCode while countdown > 0 is no-op, and error when countdown === 0
    comp.countdown.set(10);
    mockAuth.signInWithOtp.mockClear();
    await comp.resendCode();
    expect(mockAuth.signInWithOtp).not.toHaveBeenCalled();

    comp.countdown.set(0);
    mockAuth.signInWithOtp.mockRejectedValueOnce({ detail: 'Resend failed' });
    await comp.resendCode();
    expect(comp.errorMessage()).toBe('Resend failed');

    // Short code input does not auto-verify, and countdown reaches 0
    comp.onCodeInput({ target: { value: '123' } } as unknown as Event);
    expect(comp.code()).toBe('123');

    vi.useFakeTimers();
    comp.startCountdown();
    vi.advanceTimersByTime(60_000);
    expect(comp.countdown()).toBe(0);
    vi.useRealTimers();
  });
});
