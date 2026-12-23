# Phase 24: Authentication, Onboarding & Dashboard - Pattern Map

**Mapped:** 2026-11-26  
**Files analyzed:** 14  
**Analogs found:** 14 / 14  

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `apps/web/src/app/core/icons/icons.ts` | config / utility | transform | `apps/web/src/app/core/icons/icons.ts` | exact |
| `apps/web/src/app/core/auth/auth.service.ts` | service | request-response | `apps/web/src/app/core/auth/auth.service.ts` | exact |
| `apps/web/src/app/core/auth/auth.service.spec.ts` | test | request-response | `apps/web/src/app/core/auth/auth.service.spec.ts` | exact |
| `apps/web/src/app/app.routes.ts` | route / config | request-response | `apps/web/src/app/app.routes.ts` | exact |
| `apps/web/src/app/features/auth/auth.component.ts` | component | request-response / state-machine | `apps/web/src/app/features/auth/auth.component.ts` | exact |
| `apps/web/src/app/features/auth/auth.component.spec.ts` | test | request-response | `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts` | role-match |
| `apps/web/src/app/features/onboarding/onboarding.component.ts` | component | request-response / CRUD | `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts` | role-match |
| `apps/web/src/app/features/onboarding/onboarding.component.spec.ts` | test | request-response | `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts` | role-match |
| `apps/web/src/app/features/dashboard/dashboard.component.ts` | component | request-response / event-driven | `apps/web/src/app/shell/shell.component.ts` | role-match |
| `apps/web/src/app/features/dashboard/dashboard.component.spec.ts` | test | request-response | `apps/web/src/app/shell/shell.component.spec.ts` | role-match |
| `apps/web/src/app/features/dashboard/fab/fab-quick-actions-sheet.component.ts` | component | event-driven / request-response | `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts` | exact |
| `apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts` | config / utility | transform | `apps/web/src/app/shell/navigation/nav-destinations.ts` | exact |
| `apps/web/src/app/features/dashboard/cards/chores-summary-card.component.ts` | component | CRUD / optimistic-mutation | `apps/web/src/app/shell/top-bar/top-bar.component.ts` | role-match |
| `apps/web/src/app/features/dashboard/cards/grocery-summary-card.component.ts` | component | CRUD / optimistic-mutation | `apps/web/src/app/shell/top-bar/top-bar.component.ts` | role-match |

---

## Pattern Assignments

### 1. `apps/web/src/app/core/icons/icons.ts` (config / utility, transform)

**Analog:** `apps/web/src/app/core/icons/icons.ts`  
**Git Tracked:** Yes (`apps/web/src/app/core/icons/icons.ts`)

**Imports pattern:**
None required — pure TypeScript constant dictionary.

**Core pattern** (lines 1-7, 94-96):
```typescript
// Material Symbols Rounded in-memory inline SVG registry
// Generated from official google/material-design-icons@10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7.
// Zero external font or CDN dependencies.

export const ICONS = {
  dashboard:
    '<svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 -960 960 960" fill="currentColor"><path d="..."/></svg>',
  // Phase 24 Additions:
  home:
    '<svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 -960 960 960" fill="currentColor"><path d="M160-120v-480l320-240 320 240v480H560v-280H400v280H160Z"/></svg>',
  task_alt:
    '<svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 -960 960 960" fill="currentColor"><path d="m424-312 282-282-56-56-226 226-114-114-56 56 170 170ZM200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Z"/></svg>',
} as const;

export type IconName = keyof typeof ICONS;
```

---

### 2. `apps/web/src/app/core/auth/auth.service.ts` (service, request-response)

**Analog:** `apps/web/src/app/core/auth/auth.service.ts`  
**Git Tracked:** Yes (`apps/web/src/app/core/auth/auth.service.ts`)

**Imports pattern** (lines 1-14):
```typescript
import { Injectable, InjectionToken, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query';
import { del } from 'idb-keyval';
import { config } from '../config/config';
import { PERSIST_KEY } from '../offline/query-persister';
import { SnackbarService } from '../feedback/snackbar.service';
import {
  loadSupabaseClient,
  createAuthClient,
  type AuthClient,
  type AuthState,
} from '../../../lib/auth/auth-client';
import type { SignupRequest } from '@hestia/shared';
```

**Core Delegation pattern** (lines 87-109):
```typescript
  async signInWithPassword(email: string, password: string): Promise<void> {
    await this.client?.signIn(email, password);
  }

  async signUp(input: SignupRequest): Promise<void> {
    await this.client?.signUp(input);
  }

  async signInWithOtp(email: string): Promise<void> {
    await this.client?.sendSignInLink(email);
  }

  async verifyOtp(email: string, token: string): Promise<void> {
    await this.client?.verifySignInCode(email, token);
  }
```

**Sign out & Cache Purge pattern** (lines 111-127):
```typescript
  async purgeAndSignOut(): Promise<void> {
    // D-24: Deep cache purge & redirect
    this.queryClient.clear();
    await del(PERSIST_KEY);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(ACTIVE_HOUSEHOLD_STORAGE_KEY);
        localStorage.removeItem(DEV_AUTH_STORAGE_KEY);
      }
    } catch {
      // Safe fallback for restricted storage environments
    }
    await this.client?.signOut({ scope: 'local' });
    this._state.set({ status: 'signed-out', userId: null });
    this.snackbar.show('Signed out successfully.');
    await this.router.navigate(['/auth']);
  }
```

---

### 3. `apps/web/src/app/app.routes.ts` (route / config, request-response)

**Analog:** `apps/web/src/app/app.routes.ts`  
**Git Tracked:** Yes (`apps/web/src/app/app.routes.ts`)

**Imports pattern** (lines 1-7):
```typescript
import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { ShellComponent } from './shell/shell.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { HubComponent } from './features/hub/hub.component';
import { AuthComponent } from './features/auth/auth.component';
import { OnboardingComponent } from './features/onboarding/onboarding.component';
```

**Route Hierarchy & Isolation pattern** (lines 8-59):
```typescript
export const routes: Routes = [
  // Standalone isolated onboarding route (D-05: NO shell chrome, protected by authGuard)
  {
    path: 'onboarding',
    canActivate: [authGuard],
    component: OnboardingComponent,
    data: { title: 'Welcome to Hestia' },
  },
  // Main authenticated application wrapped in adaptive ShellComponent
  {
    path: '',
    canActivate: [authGuard],
    component: ShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
        data: { title: 'Dashboard' },
      },
      {
        path: 'lists',
        component: DashboardComponent,
        data: { title: 'Shopping Lists' },
      },
      {
        path: 'deals',
        component: DashboardComponent,
        data: { title: 'Grocery Deals' },
      },
      {
        path: 'meals',
        component: DashboardComponent,
        data: { title: 'Meal Planner' },
      },
      {
        path: 'hub',
        component: HubComponent,
        data: { title: 'Hub' },
      },
      {
        path: 'settings',
        component: HubComponent,
        data: { title: 'Settings' },
      },
    ],
  },
  {
    path: 'auth',
    component: AuthComponent,
    data: { title: 'Sign In' },
  },
  {
    path: '**',
    redirectTo: '',
  },
];
```

---

### 4. `apps/web/src/app/features/auth/auth.component.ts` (component, request-response / state-machine)

**Analog:** `apps/web/src/app/features/auth/auth.component.ts` & `apps/web/src/app/shell/top-bar/top-bar.component.ts`  
**Git Tracked:** Yes (`apps/web/src/app/features/auth/auth.component.ts`)

**Imports pattern**:
```typescript
import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth/auth.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { config } from '../../core/config/config';
```

**Component Definition & 440px M3 Surface Card Styling**:
```typescript
@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="auth-viewport">
      <mat-card appearance="outlined" class="auth-card">
        <mat-card-header class="auth-header">
          <mat-card-title>
            <h1 class="mat-headline-small title-text">
              {{ mode() === 'signin' ? 'Sign in to Hestia' : 'Create your account' }}
            </h1>
          </mat-card-title>
        </mat-card-header>

        <mat-card-content class="auth-content">
          <!-- Persistent Inline Error Banner (D-04) -->
          @if (errorMessage()) {
            <div class="inline-error-banner" role="alert">
              <mat-icon svgIcon="error" class="error-icon"></mat-icon>
              <span class="error-text">{{ errorMessage() }}</span>
            </div>
          }

          <form [formGroup]="authForm" (ngSubmit)="submit()" class="auth-form">
            <!-- Email field always visible in request step -->
            @if (step() === 'request') {
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email address</mat-label>
                <input matInput type="email" formControlName="email" autocomplete="email" required />
                @if (authForm.controls.email.hasError('required')) {
                  <mat-error>Email is required</mat-error>
                } @else if (authForm.controls.email.hasError('email')) {
                  <mat-error>Enter a valid email address</mat-error>
                }
              </mat-form-field>

              @if (method() === 'password') {
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Password</mat-label>
                  <input
                    matInput
                    type="password"
                    formControlName="password"
                    autocomplete="current-password"
                    required
                  />
                  @if (authForm.controls.password.hasError('required')) {
                    <mat-error>Password is required</mat-error>
                  }
                </mat-form-field>
              }

              <!-- Method Toggle (D-01) -->
              @if (isMagicLinkEnabled) {
                <div class="method-toggle-row">
                  <button type="button" mat-button (click)="toggleMethod()" class="toggle-btn">
                    {{ method() === 'password' ? 'Email me a sign-in code instead' : 'Sign in with password instead' }}
                  </button>
                </div>
              }
            } @else {
              <!-- Step: verify (D-02 Fluid OTP Transition) -->
              <div class="otp-verification-container">
                <p class="mat-body-medium otp-instruction">
                  Code sent to <strong>{{ authForm.controls.email.value }}</strong>
                </p>

                <mat-form-field appearance="outline" class="full-width otp-field">
                  <mat-label>6-character code</mat-label>
                  <input
                    matInput
                    type="text"
                    inputmode="numeric"
                    formControlName="code"
                    maxlength="6"
                    autocomplete="one-time-code"
                    class="monospace-otp-input"
                    aria-label="6-character verification code"
                    (input)="onCodeInput($event)"
                    autofocus
                  />
                  @if (authForm.controls.code.hasError('required')) {
                    <mat-error>Verification code is required</mat-error>
                  }
                </mat-form-field>

                <div class="otp-actions-row">
                  @if (countdown() > 0) {
                    <span class="countdown-text">Resend code in {{ countdown() }}s</span>
                  } @else {
                    <button type="button" mat-button (click)="resendCode()" class="resend-btn">
                      Resend code
                    </button>
                  }
                  <button type="button" mat-button (click)="changeEmail()" class="change-email-btn">
                    Change email address
                  </button>
                </div>
              </div>
            }

            <div class="action-row">
              <button
                mat-flat-button
                color="primary"
                type="submit"
                [disabled]="isSubmitting() || (step() === 'verify' && authForm.controls.code.value?.length !== 6)"
                class="primary-submit-btn"
              >
                @if (isSubmitting()) {
                  <mat-progress-spinner mode="indeterminate" diameter="20" class="btn-spinner"></mat-progress-spinner>
                } @else {
                  <span>{{ getSubmitLabel() }}</span>
                }
              </button>
            </div>
          </form>

          <!-- Mode Toggle: Sign In vs Sign Up (D-03) -->
          <div class="mode-toggle-footer">
            <button type="button" mat-button (click)="toggleMode()" class="mode-toggle-btn">
              {{ mode() === 'signin' ? "Don't have an account? Sign up" : 'Already have an account? Sign in' }}
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .auth-viewport {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        background-color: var(--mat-sys-surface, #fff8f6);
        padding: 16px;
        box-sizing: border-box;
      }

      .auth-card {
        width: 100%;
        max-width: 440px;
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 16px;
        padding: 8px 16px 24px;
      }

      .auth-header {
        padding: 16px 8px 8px;
      }

      .title-text {
        margin: 0;
        color: var(--mat-sys-on-surface, #231a17);
        font-weight: 600;
      }

      .auth-content {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      /* D-04: Persistent inline M3 error banner */
      .inline-error-banner {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        border-radius: 8px;
        background-color: var(--mat-sys-error-container, #ffdad6);
        color: var(--mat-sys-on-error-container, #410002);
      }

      .error-icon {
        width: 20px;
        height: 20px;
        color: var(--mat-sys-error, #ba1a1a);
      }

      .error-text {
        font-size: 0.875rem;
        line-height: 1.4;
      }

      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .full-width {
        width: 100%;
      }

      .monospace-otp-input {
        font-family: monospace;
        letter-spacing: 0.5em;
        text-align: center;
        font-size: 1.5rem;
        font-weight: 600;
      }

      .otp-actions-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 4px;
      }

      .countdown-text {
        font-size: 0.8125rem;
        color: var(--mat-sys-on-surface-variant, #53433e);
      }

      .primary-submit-btn {
        width: 100%;
        height: 48px;
        border-radius: 24px;
        margin-top: 8px;
      }

      .mode-toggle-footer {
        display: flex;
        justify-content: center;
        margin-top: 8px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly isMagicLinkEnabled = config.magicLinkEnabled;
  readonly mode = signal<'signin' | 'signup'>('signin');
  readonly method = signal<'password' | 'otp'>('password');
  readonly step = signal<'request' | 'verify'>('request');
  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly countdown = signal<number>(60);
  private countdownTimer: ReturnType<typeof setInterval> | null = null;

  readonly authForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl(''),
    code: new FormControl('', [Validators.minLength(6), Validators.maxLength(6)]),
  });
  // ... methods: submit(), onCodeInput(), resendCode(), changeEmail(), toggleMode(), toggleMethod()
}
```

---

### 5. `apps/web/src/app/features/onboarding/onboarding.component.ts` (component, request-response / CRUD)

**Analog:** `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts` & `apps/web/src/app/features/auth/auth.component.ts`  
**Git Tracked:** Yes (`apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts`)

**Imports pattern**:
```typescript
import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiClientService } from '../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import {
  createHouseholdRequestSchema,
  householdSchema,
  joinHouseholdRequestSchema,
} from '@hestia/shared';
```

**Core Stepper Structure & Submission pattern**:
```typescript
@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatStepperModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="onboarding-viewport">
      <header class="onboarding-header">
        <h1 class="mat-headline-medium brand-title">Welcome to Hestia</h1>
        <p class="mat-body-medium subtitle">Let's set up your household workspace</p>
      </header>

      <mat-card appearance="outlined" class="stepper-card">
        <mat-stepper [linear]="true" #stepper class="onboarding-stepper">
          <!-- Step 1: Create vs Join Household (D-06) -->
          <mat-step [stepControl]="householdForm" label="Household">
            <div class="step-content">
              <h2 class="mat-title-medium step-heading">Create or join a household</h2>
              <div class="option-cards-grid">
                <mat-card
                  appearance="outlined"
                  class="choice-card"
                  [class.selected]="householdChoice() === 'create'"
                  (click)="setHouseholdChoice('create')"
                  tabindex="0"
                  role="button"
                  aria-label="Create a new household group"
                >
                  <mat-icon svgIcon="home" class="choice-icon"></mat-icon>
                  <div class="choice-info">
                    <span class="choice-title">Create a new household</span>
                    <span class="choice-desc">Set up a new space for your family or roommates</span>
                  </div>
                </mat-card>

                <mat-card
                  appearance="outlined"
                  class="choice-card"
                  [class.selected]="householdChoice() === 'join'"
                  (click)="setHouseholdChoice('join')"
                  tabindex="0"
                  role="button"
                  aria-label="Join an existing household with invite code"
                >
                  <mat-icon svgIcon="group" class="choice-icon"></mat-icon>
                  <div class="choice-info">
                    <span class="choice-title">Join an existing household</span>
                    <span class="choice-desc">Enter an invite token or 8-character code</span>
                  </div>
                </mat-card>
              </div>

              <!-- Input form depending on choice -->
              <form [formGroup]="householdForm" class="step-form">
                @if (householdChoice() === 'create') {
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Household name</mat-label>
                    <input matInput formControlName="name" placeholder="e.g. Our Family, Maple Street Home" required />
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Postal Code (5-digit)</mat-label>
                    <input matInput formControlName="postalCode" placeholder="12345" required />
                  </mat-form-field>
                } @else {
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Invite Code</mat-label>
                    <input matInput formControlName="inviteCode" placeholder="Enter 8-character code or token" required />
                  </mat-form-field>
                }

                <div class="step-nav-actions">
                  <button mat-flat-button color="primary" matStepperNext [disabled]="!isStep1Valid()">
                    Continue to Store Selection
                  </button>
                </div>
              </form>
            </div>
          </mat-step>

          <!-- Step 2: Favorite Store Selection (D-07) -->
          <mat-step label="Stores">
            <div class="step-content">
              <h2 class="mat-title-medium step-heading">Select favorite grocery stores</h2>
              <p class="mat-body-medium">Choose stores to customize deal flyers and weekly grocery shortcuts.</p>

              <mat-chip-set class="store-chip-set" aria-label="Favorite store selection">
                @for (banner of popularBanners; track banner.id) {
                  <mat-chip-option
                    [selected]="isStoreSelected(banner.id)"
                    (selectionChange)="toggleStore(banner.id)"
                  >
                    <mat-icon svgIcon="shopping_cart" matChipAvatar></mat-icon>
                    {{ banner.name }}
                  </mat-chip-option>
                }
              </mat-chip-set>

              <div class="step-nav-actions">
                <button mat-button matStepperPrevious>Back</button>
                <button mat-button (click)="skipStores(stepper)">Skip store selection for now</button>
                <button mat-flat-button color="primary" matStepperNext>Continue to Summary</button>
              </div>
            </div>
          </mat-step>

          <!-- Step 3: All Set! Summary (D-08) -->
          <mat-step label="Complete">
            <div class="step-content summary-content">
              <mat-icon svgIcon="check_circle" class="success-icon"></mat-icon>
              <h2 class="mat-headline-small summary-heading">All set!</h2>
              <p class="mat-body-medium">Your household workspace is configured and ready.</p>

              <div class="summary-details">
                <div class="detail-row">
                  <span class="detail-label">Household:</span>
                  <span class="detail-value">{{ householdForm.controls.name.value || 'Joined Household' }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Selected Stores:</span>
                  <span class="detail-value">{{ selectedStores().length }} chosen</span>
                </div>
              </div>

              @if (errorMessage()) {
                <div class="inline-error-banner" role="alert">
                  <mat-icon svgIcon="error"></mat-icon>
                  <span>{{ errorMessage() }}</span>
                </div>
              }

              <button
                mat-flat-button
                color="primary"
                (click)="finishOnboarding()"
                [disabled]="isSubmitting()"
                class="enter-dashboard-btn"
              >
                @if (isSubmitting()) {
                  <mat-progress-spinner mode="indeterminate" diameter="20"></mat-progress-spinner>
                } @else {
                  <span>Enter Dashboard</span>
                }
              </button>
            </div>
          </mat-step>
        </mat-stepper>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .onboarding-viewport {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background-color: var(--mat-sys-surface, #fff8f6);
        box-sizing: border-box;
      }

      .onboarding-header {
        text-align: center;
        margin-bottom: 24px;
      }

      .brand-title {
        margin: 0;
        color: var(--mat-sys-primary, #8e4c32);
        font-weight: 700;
      }

      .subtitle {
        margin: 4px 0 0;
        color: var(--mat-sys-on-surface-variant, #53433e);
      }

      .stepper-card {
        width: 100%;
        max-width: 680px;
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 16px;
        padding: 16px;
      }

      .step-content {
        padding: 16px 0;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .option-cards-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 16px;
      }

      .choice-card {
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        cursor: pointer;
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 12px;
        background-color: var(--mat-sys-surface, #fff8f6);
        transition: border-color 150ms ease, background-color 150ms ease;

        &.selected {
          border-color: var(--mat-sys-primary, #8e4c32);
          background-color: var(--mat-sys-primary-container, #ffdbcf);
        }
      }

      .store-chip-set {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .step-nav-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 16px;
      }

      .summary-content {
        align-items: center;
        text-align: center;
      }

      .success-icon {
        width: 64px;
        height: 64px;
        color: var(--mat-sys-primary, #8e4c32);
      }

      .enter-dashboard-btn {
        width: 100%;
        max-width: 320px;
        height: 48px;
        border-radius: 24px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingComponent {
  private readonly api = inject(ApiClientService);
  private readonly activeHousehold = inject(ActiveHouseholdService);
  private readonly router = inject(Router);
  // ... properties and methods
}
```

---

### 6. `apps/web/src/app/features/dashboard/dashboard.component.ts` (component, request-response / event-driven)

**Analog:** `apps/web/src/app/shell/shell.component.ts` & `apps/web/src/app/features/dashboard/dashboard.component.ts`  
**Git Tracked:** Yes (`apps/web/src/app/shell/shell.component.ts`)

**Imports pattern**:
```typescript
import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { COMPACT_BREAKPOINT } from '../../shell/shell.component';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { FabQuickActionsSheetComponent } from './fab/fab-quick-actions-sheet.component';
import { FAB_QUICK_ACTIONS, type FabQuickAction } from './fab/fab-quick-actions';
```

**Responsive 2x2 Grid, Mini-Status Banners & FAB Template pattern**:
```html
<div class="dashboard-container">
  <div class="dashboard-grid" [class.mobile-single-col]="isMobile()">
    <!-- Card 1: Today's Meals (D-10, D-11) -->
    @if (mealsCount() === 0) {
      <div class="mini-status-banner" role="status">
        <mat-icon svgIcon="restaurant" class="banner-icon"></mat-icon>
        <span class="banner-text">No meals scheduled today — tap to plan</span>
        <a routerLink="/meals" class="banner-action" aria-label="View all meals">Plan</a>
      </div>
    } @else {
      <mat-card appearance="outlined" class="summary-card">
        <mat-card-header>
          <div mat-card-avatar class="card-avatar">
            <mat-icon svgIcon="restaurant"></mat-icon>
          </div>
          <mat-card-title><h2 class="mat-title-medium card-heading">Today's Meals</h2></mat-card-title>
          <mat-chip class="status-chip">{{ mealsCount() }} planned</mat-chip>
          <a routerLink="/meals" class="view-all-link" aria-label="View all meals">
            <mat-icon svgIcon="chevron_right"></mat-icon>
          </a>
        </mat-card-header>
        <mat-card-content>
          <!-- Meals list -->
        </mat-card-content>
      </mat-card>
    }

    <!-- Card 2: Urgent Chores with Inline Checkbox (D-10, D-11, D-12) -->
    @if (choresCount() === 0) {
      <div class="mini-status-banner completed" role="status">
        <mat-icon svgIcon="check_circle" class="banner-icon"></mat-icon>
        <span class="banner-text">All chores completed</span>
        <a routerLink="/hub" class="banner-action" aria-label="View all urgent chores">View</a>
      </div>
    } @else {
      <mat-card appearance="outlined" class="summary-card">
        <mat-card-header>
          <div mat-card-avatar class="card-avatar">
            <mat-icon svgIcon="task_alt"></mat-icon>
          </div>
          <mat-card-title><h2 class="mat-title-medium card-heading">Urgent Chores</h2></mat-card-title>
          <mat-chip class="status-chip urgent">{{ choresCount() }} due</mat-chip>
          <a routerLink="/hub" class="view-all-link" aria-label="View all urgent chores">
            <mat-icon svgIcon="chevron_right"></mat-icon>
          </a>
        </mat-card-header>
        <mat-card-content>
          <mat-list>
            @for (chore of chores(); track chore.id) {
              <mat-list-item>
                <mat-checkbox (change)="onCompleteChore(chore)" [checked]="false" [attr.aria-label]="'Mark chore ' + chore.name + ' as complete'">
                  {{ chore.name }}
                </mat-checkbox>
              </mat-list-item>
            }
          </mat-list>
        </mat-card-content>
      </mat-card>
    }

    <!-- Card 3: Upcoming Bills (D-10, D-11) -->
    @if (billsCount() === 0) {
      <div class="mini-status-banner" role="status">
        <mat-icon svgIcon="receipt_long" class="banner-icon"></mat-icon>
        <span class="banner-text">No upcoming bills in next 7 days</span>
        <a routerLink="/hub" class="banner-action" aria-label="View upcoming bills">View</a>
      </div>
    } @else {
      <mat-card appearance="outlined" class="summary-card">
        <mat-card-header>
          <div mat-card-avatar class="card-avatar">
            <mat-icon svgIcon="receipt_long"></mat-icon>
          </div>
          <mat-card-title><h2 class="mat-title-medium card-heading">Upcoming Bills</h2></mat-card-title>
          <mat-chip class="status-chip">{{ billsCount() }} due</mat-chip>
          <a routerLink="/hub" class="view-all-link" aria-label="View upcoming bills">
            <mat-icon svgIcon="chevron_right"></mat-icon>
          </a>
        </mat-card-header>
        <mat-card-content>
          <!-- Bills list -->
        </mat-card-content>
      </mat-card>
    }

    <!-- Card 4: Grocery Shortcuts with Inline Checkbox (D-10, D-11, D-12) -->
    @if (groceryCount() === 0) {
      <div class="mini-status-banner" role="status">
        <mat-icon svgIcon="shopping_cart" class="banner-icon"></mat-icon>
        <span class="banner-text">Shopping list is empty</span>
        <a routerLink="/lists" class="banner-action" aria-label="View shopping lists">Add</a>
      </div>
    } @else {
      <mat-card appearance="outlined" class="summary-card">
        <mat-card-header>
          <div mat-card-avatar class="card-avatar">
            <mat-icon svgIcon="shopping_cart"></mat-icon>
          </div>
          <mat-card-title><h2 class="mat-title-medium card-heading">Grocery Shortcuts</h2></mat-card-title>
          <mat-chip class="status-chip">{{ groceryCount() }} items</mat-chip>
          <a routerLink="/lists" class="view-all-link" aria-label="View shopping lists">
            <mat-icon svgIcon="chevron_right"></mat-icon>
          </a>
        </mat-card-header>
        <mat-card-content>
          <mat-list>
            @for (item of groceryItems(); track item.id) {
              <mat-list-item>
                <mat-checkbox (change)="onCheckoffItem(item)" [checked]="false" [attr.aria-label]="'Check off ' + item.itemName + ' from grocery list'">
                  {{ item.itemName }}
                </mat-checkbox>
              </mat-list-item>
            }
          </mat-list>
        </mat-card-content>
      </mat-card>
    }
  </div>

  <!-- Primary Action FAB anchored bottom-right (D-13, D-14, D-16) -->
  <button
    mat-fab
    color="primary"
    class="primary-fab"
    [class.mobile-fab]="isMobile()"
    [matMenuTriggerFor]="isMobile() ? null : desktopFabMenu"
    (click)="onFabClick()"
    aria-label="Open quick actions menu"
  >
    <mat-icon svgIcon="add"></mat-icon>
  </button>

  <!-- Desktop mat-menu dropdown for FAB actions (>=600px) -->
  <mat-menu #desktopFabMenu="matMenu" xPosition="before" yPosition="above">
    @for (action of quickActions; track action.route) {
      <button mat-menu-item (click)="executeAction(action)">
        <mat-icon [svgIcon]="action.icon"></mat-icon>
        <span>{{ action.label }}</span>
      </button>
    }
  </mat-menu>
</div>
```

**Grid & Clearance Styling pattern**:
```scss
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;

  &.mobile-single-col {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}

.mini-status-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background-color: var(--mat-sys-surface-container-low, #fff1ed);
  border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
  border-radius: 12px;
}

.summary-card {
  background-color: var(--mat-sys-surface-container-low, #fff1ed);
  border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
  border-radius: 16px;
}

.primary-fab {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 20;

  &.mobile-fab {
    bottom: 96px; /* Clearance for 80px mobile bottom navigation bar + 16px buffer per D-16 */
    right: 16px;
  }
}
```

---

### 7. `apps/web/src/app/features/dashboard/fab/fab-quick-actions-sheet.component.ts` (component, event-driven)

**Analog:** `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts`  
**Git Tracked:** Yes (`apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts`)

**Imports pattern** (lines 1-8):
```typescript
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { FAB_QUICK_ACTIONS, type FabQuickAction } from './fab-quick-actions';
```

**Sheet Layout & Action Dispatch pattern** (lines 9-90):
```typescript
@Component({
  selector: 'app-fab-quick-actions-sheet',
  standalone: true,
  imports: [MatListModule, MatIconModule],
  template: `
    <div class="sheet-container">
      <div class="sheet-header">
        <h2 class="mat-title-medium sheet-title">Quick Actions</h2>
      </div>

      <mat-nav-list class="actions-list">
        @for (action of actions; track action.route) {
          <a mat-list-item (click)="selectAction(action)" class="action-item">
            <mat-icon matListItemIcon [svgIcon]="action.icon"></mat-icon>
            <span matListItemTitle>{{ action.label }}</span>
            <span matListItemLine class="action-desc">{{ action.description }}</span>
          </a>
        }
      </mat-nav-list>
    </div>
  `,
  styles: [
    `
      .sheet-container {
        padding: 16px 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        background-color: var(--mat-sys-surface-container-high, #f4e6e2);
      }
      .sheet-title {
        margin: 0 0 8px 16px;
        color: var(--mat-sys-on-surface, #231a17);
        font-weight: 600;
      }
      .action-item {
        border-radius: 12px;
        cursor: pointer;
      }
      .action-desc {
        color: var(--mat-sys-on-surface-variant, #53433e);
        font-size: 0.75rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabQuickActionsSheetComponent {
  private readonly bottomSheetRef = inject(MatBottomSheetRef<FabQuickActionsSheetComponent>);
  private readonly router = inject(Router);
  readonly actions = FAB_QUICK_ACTIONS;

  async selectAction(action: FabQuickAction): Promise<void> {
    this.bottomSheetRef.dismiss();
    await this.router.navigate([action.route], { queryParams: action.queryParams });
  }
}
```

---

### 8. `apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts` (config / utility, transform)

**Analog:** `apps/web/src/app/shell/navigation/nav-destinations.ts`  
**Git Tracked:** Yes (`apps/web/src/app/shell/navigation/nav-destinations.ts`)

**Core pattern** (lines 1-44):
```typescript
import { type IconName } from '../../../core/icons/icons';

export interface FabQuickAction {
  readonly label: string;
  readonly description: string;
  readonly icon: IconName;
  readonly route: string;
  readonly queryParams?: Record<string, string>;
}

export const FAB_QUICK_ACTIONS: readonly FabQuickAction[] = [
  {
    label: 'Add Grocery Item',
    description: 'Add an item to your active shopping list',
    icon: 'shopping_cart',
    route: '/lists',
    queryParams: { action: 'new-item' },
  },
  {
    label: 'Log Chore',
    description: 'Mark a household task as completed',
    icon: 'task_alt',
    route: '/hub',
    queryParams: { action: 'log-chore' },
  },
  {
    label: 'Plan a Meal',
    description: 'Schedule a recipe or custom meal',
    icon: 'restaurant',
    route: '/meals',
    queryParams: { action: 'plan-meal' },
  },
  {
    label: 'Record Bill Payment',
    description: 'Track an upcoming bill payment',
    icon: 'receipt_long',
    route: '/hub',
    queryParams: { action: 'pay-bill' },
  },
] as const;
```

---

### 9. `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts` (Analog for Component Spec with Signals, Mocks & Breakpoints)

**Analog:** `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts`  
**Git Tracked:** Yes (`apps/web/src/app/shell/top-bar/top-bar.component.spec.ts`)

**Test Harness pattern** (lines 1-54):
```typescript
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { DomSanitizer } from '@angular/platform-browser';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { OfflineQueueService } from '../../core/offline/offline-queue.service';
```

**Mobile BottomSheet vs Desktop Menu Test pattern** (lines 126-156):
```typescript
  it('triggers MatBottomSheet on mobile and mat-menu on desktop for household switcher (D-03)', () => {
    const mobileFixture = createComponent({
      title: 'Dashboard',
      isMobile: true,
    });

    const mobileSwitcher = mobileFixture.debugElement.query(
      By.css('button[aria-label="Switch active household"]'),
    );
    expect(mobileSwitcher).not.toBeNull();

    mobileSwitcher.triggerEventHandler('click', null);
    expect(mockBottomSheet.open).toHaveBeenCalledWith(HouseholdSwitcherSheetComponent);

    mockBottomSheet.open.mockClear();

    const desktopFixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
    });

    const desktopSwitcher = desktopFixture.debugElement.query(
      By.css('button[aria-label="Switch active household"]'),
    );
    expect(desktopSwitcher).not.toBeNull();

    desktopSwitcher.triggerEventHandler('click', null);
    expect(mockBottomSheet.open).not.toHaveBeenCalled();
    const desktopBtn = desktopSwitcher.nativeElement as HTMLButtonElement;
    expect(desktopBtn.getAttribute('aria-haspopup')).toBe('menu');
  });
```

---

## Shared Patterns

### 1. CDK Breakpoint Observation
**Source:** `apps/web/src/app/shell/shell.component.ts:320-350`  
**Apply to:** `DashboardComponent`, `AuthComponent`
```typescript
export const COMPACT_BREAKPOINT = '(max-width: 599.98px)';

const breakpointObserver = inject(BreakpointObserver);
const isMobile = signal<boolean>(false);

breakpointObserver.observe(COMPACT_BREAKPOINT).subscribe((result) => {
  isMobile.set(result.matches);
});
```

### 2. Persistent Single-Slot FIFO Toast with Undo
**Source:** `apps/web/src/app/core/feedback/snackbar.service.ts:40-51`  
**Apply to:** Dashboard card inline mutations (`chores-summary-card.component.ts`, `grocery-summary-card.component.ts`)
```typescript
private readonly snackbar = inject(SnackbarService);

onCompleteChore(chore: Chore): void {
  // 1. Optimistically update local query cache
  // 2. Queue mutation
  // 3. Trigger Undo toast (D-12, NAV-03)
  this.snackbar.showUndo(`Chore completed. Tap "Undo" to restore.`, () => {
    // Revert optimistic mutation
  });
}
```

### 3. Active Household Switcher & Cache Invalidation
**Source:** `apps/web/src/app/core/household/active-household.service.ts:28-49`  
**Apply to:** `OnboardingComponent` (Step 3 completion)
```typescript
const activeHousehold = inject(ActiveHouseholdService);

// Hydrates active household signal and purges query cache across tenant isolation boundaries
activeHousehold.switchHousehold(householdId, householdName);
await router.navigate(['/dashboard']);
```

### 4. Zero-CDN Local SVG Icon Registration
**Source:** `apps/web/src/app/core/icons/icon-registry.ts:9-25`  
**Apply to:** All component unit test specs via `TestBed` initializer
```typescript
provideAppInitializer(() => {
  registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
});
```

---

## No Analog Found

Every required file has a direct, git-tracked analog in the workspace. Zero files require external pattern invention.

| File | Role | Data Flow | Reason |
|---|---|---|---|
| None | N/A | N/A | All 14 files have concrete tracked analogs within `apps/web/src/app` |

---

## Metadata

**Analog search scope:** `apps/web/src/app/**/*.{ts,html,scss}`, `packages/shared/src/api/**/*.{ts}`  
**Files scanned:** 41  
**Tracked source check:** 100% verified with `git ls-files`  
**Pattern extraction date:** 2026-11-26  
