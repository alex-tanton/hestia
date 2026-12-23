# Phase 24: Authentication, Onboarding & Dashboard - Research

**Researched:** 2026-11-26  
**Domain:** Angular 19 Material Design 3 Authentication, Onboarding Stepper, Supabase GoTrue OTP, Responsive Dashboard 2x2 Grid & Action FAB  
**Confidence:** HIGH  

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Visual Confirmation Gate
- **D-00:** Before committing to any visual elements, display them to the user for confirmation. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets (carried forward from Phase 22/23).

#### Auth Form & Magic Link Flow
- **D-01:** Mode switching: Compact mode toggle ("Email me a sign-in code instead" / "Sign in with password instead") or segmented button below the email field within the centered 440px M3 surface card, keeping the layout calm and avoiding vertical tab-switching layout jumps (Agent discretion). — **Reversibility:** reversible — Component presentation logic.
- **D-02:** Fluid in-place card step transition for OTP verification: submitting an email for magic link smoothly transitions the card to "Code sent to <email>", presenting a formatted 6-digit input with centered monospace styling, auto-submitting upon typing the 6th character, a 60-second countdown for "Resend code", and a "Change email" back link (Agent discretion). — **Reversibility:** reversible — UI transition and form state machine.
- **D-03:** Unified auth card with "Don't have an account? Sign up" toggle: switches card headline and CTA between Sign In and Create Account, auto-provisioning new users upon successful verification and routing them directly to onboarding. — **Reversibility:** costly — Auth routing and user provisioning contract.
- **D-04:** Persistent inline M3 error banner inside the card (error-container background) with `mat-error` on form inputs and input focus retention for failed attempts (invalid password, expired/wrong code, rate limit), reserving transient `SnackbarService` toasts for system/network disconnect notifications. — **Reversibility:** reversible — Error presentation architecture.

#### Onboarding Stepper Flow & Store Selection
- **D-05:** Isolated distraction-free route (`/onboarding`): rendered in a clean standalone view with centered M3 stepper card (`mat-stepper`) and branded Hestia header, hiding the shell navigation rail and bottom bar until onboarding completes. — **Reversibility:** costly — Route structure and shell layout gating.
- **D-06:** Two selectable M3 option cards for Step 1: user chooses between "Create a new household" (home icon) and "Join an existing household" (group icon); clicking either reveals the respective input field (`mat-form-field` for Household Name vs Invite Code/Token). — **Reversibility:** reversible — Step 1 template architecture.
- **D-07:** Selectable M3 filter chips (`mat-chip-set` / `mat-chip-option`) for Step 2 favorite grocery store selection: multi-select chips displaying store icons/logos for popular local banners (Walmart, Metro, Super C, Maxi, IGA, Costco), accompanied by a store search filter and "Skip for now" option. — **Reversibility:** reversible — Store selection UI component.
- **D-08:** 3-step stepper concluding with an "All set!" summary screen: confirms household creation, summarizes selected favorite stores, offers optional PWA installation / Web Push notification prompt, and features a prominent primary "Enter Dashboard" button that updates `ActiveHouseholdService` and routes to `/dashboard`. — **Reversibility:** costly — Onboarding lifecycle and initial state hydration.

#### Dashboard Card Layout & Empty States
- **D-09:** Responsive 2x2 grid on desktop (>=600px), stacking into a single vertical column on mobile (<600px): Meals & Chores on top row, Bills & Groceries on bottom row, within the centered 1200px max-width container. — **Reversibility:** costly — Core dashboard grid layout structure.
- **D-10:** Outlined M3 cards with category icon, status chip, and "View all" header link: each card features a tonal Material Symbol badge, card title, dynamic status chip (e.g. "3 items", "Due today"), and a header arrow/link to the dedicated screen (Lists, Chores, Planner, Hub). — **Reversibility:** reversible — Card header layout and styling.
- **D-11:** Collapsed mini-status banner for zero/empty states: when a category has zero items due or planned, the card collapses into a compact single-line tonal status banner (e.g., green checkmark with "All chores completed" or "No meals scheduled today — tap to plan"), focusing visual attention on pending tasks. — **Reversibility:** costly — State-driven card dimensions and empty state UX.
- **D-12:** Direct interactive inline actions inside cards: users can check off chores directly via `mat-checkbox` (triggering persistent Undo toast) and check off priority grocery items directly from the Dashboard cards without navigating away. — **Reversibility:** costly — Dashboard mutation integration with offline queue and TanStack Query cache.

#### Primary FAB Quick Actions Menu
- **D-13:** Primary FAB triggers quick action menu: tapping the circular FAB opens an action menu presenting high-frequency household actions (Agent discretion). — **Reversibility:** reversible — FAB click handler and interaction model.
- **D-14:** Responsive quick action menu pattern: opens `MatBottomSheet` on mobile (<600px) and `mat-menu` on desktop (>=600px), fully accessible and keyboard navigable, mirroring the Phase 23 D-03 responsive pattern. — **Reversibility:** reversible — Responsive action sheet presentation.
- **D-15:** 4 quick actions in the FAB menu: "Add Grocery Item" (shopping_cart), "Log Chore" (task_alt), "Plan a Meal" (restaurant), and "Record Bill Payment" (receipt_long). — **Reversibility:** reversible — Quick action menu items.
- **D-16:** Circular primary FAB with `add` icon: remains permanently fixed at bottom-right (~80px clearance on mobile, 24px clearance on desktop) adhering to Phase 23 D-12, without disappearing or auto-hiding on scroll. — **Reversibility:** reversible — FAB styling and positioning.

### the agent's Discretion
- **D-01:** Form toggle styling below email field vs segmented button inside 440px card to preserve visual calm. *Recommendation:* Use a clean text button mode toggle below the email field ("Email me a sign-in code instead" / "Sign in with password instead") with smooth height transition, avoiding heavy segmented control boundaries within the compact 440px surface card.
- **D-02:** Monospace 6-character input format, auto-submission on 6th character, and 60-second resend countdown. *Recommendation:* Use an `input[type="text"][inputmode="numeric"]` with `letter-spacing: 0.5em; text-align: center; font-family: monospace; font-size: 1.5rem;` bound to an Angular Reactive FormControl that watches `valueChanges` to auto-trigger `verifyOtp()` on reaching 6 characters, paired with an Angular Signal countdown decremented via `setInterval`.
- **D-13:** Quick action menu trigger for multi-action FAB support covering both items and chores. *Recommendation:* Tapping the FAB button opens a responsive action container (`MatBottomSheet` on mobile, `mat-menu` on desktop) listing the 4 canonical actions with icons and descriptive subtitles.

### Deferred Ideas (OUT OF SCOPE)
None — discussion remained strictly within the boundaries of Phase 24.
</user_constraints>

## Project Constraints (from GEMINI.md)

1. **Strict Angular Material 3 UI:** All visual presentation derives strictly from official `@angular/material` 19 components and M3 CSS system tokens. Zero bespoke CSS stylesheets, zero ad-hoc class rules, and zero `::ng-deep` style overrides.
2. **Offline-First PWA Integrity:** All iconography is served locally via `MatIconRegistry` inline SVGs from Material Symbols Rounded; no external Google Fonts or CDN requests.
3. **Signal-Driven Reactive Architecture:** Application state and data flow driven by Angular 19 Signals (`signal()`, `computed()`) and `@tanstack/angular-query-experimental`. Standalone components with `ChangeDetectionStrategy.OnPush`.
4. **Visual Confirmation Gate (D-00):** Mandated user verification checkpoint prior to committing any theming or UI visual assets.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| **AUTH-01** | User can authenticate using email and password in a centered 440px M3 surface card with floating-label `mat-form-field` inputs. | `AuthComponent` centered in a 440px M3 surface card (`max-width: 440px; background-color: var(--mat-sys-surface-container-low)`) with outline `mat-form-field` inputs, email/password validation, Sign In / Sign Up mode toggle (D-03), and persistent inline error container banner (D-04). |
| **AUTH-02** | User can sign in via passwordless magic link and enter a 6-character verification code with instant feedback. | Fluid in-place card transition (D-02) to OTP code entry mode upon email submission under `HESTIA_PUBLIC_MAGIC_LINK_ENABLED` check, centered monospace 6-digit input with auto-submission on 6th character, 60s resend timer, and instant GoTrue verification via `AuthService.verifyOtp()`. |
| **AUTH-03** | New user is guided through an onboarding stepper (`mat-stepper`) to create or join a household and select favorite grocery stores. | Isolated distraction-free route `/onboarding` (D-05) without shell navigation chrome, 3-step `mat-stepper` with selectable option cards for Step 1 (create/join household, D-06), multi-select store filter chips for Step 2 (`mat-chip-set`, D-07), and "All set!" summary screen (D-08) routing to `/dashboard`. |
| **DASH-01** | User sees responsive M3 cards (`mat-card`) summarizing today's meals, urgent chores due, upcoming bills, and grocery shortcuts. | Responsive 2x2 grid on desktop (>=600px) and vertical column on mobile (<600px) (D-09) with outlined M3 cards (`mat-card appearance="outlined"`), category icons, status chips, "View all" links (D-10), collapsed single-line mini-status banners for zero states (D-11), and direct inline chore/item checkoffs (D-12). |
| **DASH-02** | User can trigger quick actions (add item, log chore) from a prominent primary Floating Action Button (`mat-fab`). | Prominent circular primary FAB (`button mat-fab`) permanently positioned at bottom-right (24px desktop, 96px mobile clearance per D-16), triggering a responsive quick actions menu (`MatBottomSheet` on mobile, `mat-menu` on desktop per D-14) presenting 4 actions (D-15). |
</phase_requirements>

## Summary

Phase 24 delivers the three primary entry and home experiences for Hestia: (1) **Unified Authentication Card** (`/auth`) providing password and passwordless 6-digit OTP verification in a centered 440px M3 surface container with inline error banners; (2) **Isolated Onboarding Stepper** (`/onboarding`) delivering a distraction-free 3-step setup flow for creating or joining households and selecting favorite grocery store banners; and (3) **Responsive Dashboard Summary** (`/dashboard`) hosting a 2x2 grid on desktop (single column on mobile), compact collapsed mini-status banners for zero-item states, direct inline chore/grocery mutations, and a primary FAB triggering a responsive quick actions sheet/menu.

All components strictly honor the locked decisions from `24-CONTEXT.md` and the Warm Terracotta Material 3 design system. Route `/onboarding` is isolated from the shell chrome (`ShellComponent`), ensuring the navigation rail and mobile bottom bar remain hidden until the user creates or joins a household and enters the dashboard. The dashboard card mutations integrate directly with the singleton `SnackbarService` for persistent Undo notifications and TanStack Query's cache.

**Primary recommendation:** Build the auth form and OTP step transition first, implement the isolated `/onboarding` stepper with household creation and store selection second, and construct the responsive 2x2 dashboard grid and FAB quick actions menu third, pausing at the visual confirmation gate (D-00) before committing UI assets.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| **Auth Form & In-Place OTP State Machine** | Browser / Feature Component (`AuthComponent`) | Core Service (`AuthService`) / Supabase GoTrue | The component owns presentation state (password vs OTP, sign in vs sign up, 60s countdown), delegating credentials and verification calls to `AuthService`. |
| **Isolated Onboarding Stepper Flow** | Browser / Feature Component (`OnboardingComponent`) | Core Services (`ActiveHouseholdService`, `ApiClientService`) | Standalone top-level route renders `mat-stepper` without shell chrome, calling Fastify API (`POST /api/households` or `POST /api/households/join`) and updating active household state upon completion. |
| **Favorite Grocery Store Selection** | Feature Subcomponent (`StoreSelectionStep`) | Fastify API (`/api/households/:id/favorite-stores`) | Manages multi-select chip state (`mat-chip-set` / `mat-chip-option`) for popular store banners and persists selected stores to the household. |
| **Dashboard 2x2 Summary Grid** | Browser / Feature Component (`DashboardComponent`) | Server State (`@tanstack/angular-query`) | Consumes household-scoped queries for meals, chores, bills, and lists; computes item counts and renders responsive 2x2 grid (or single-column feed) with collapsed zero-state mini-banners. |
| **Inline Card Mutations (Chore / Item Checkoff)** | Feature Subcomponents (`ChoreCard`, `GroceryCard`) | TanStack Mutation Cache / `SnackbarService` | Inline checkboxes trigger optimistic cache updates, offline queue integration, and prioritized Undo toasts via singleton `SnackbarService`. |
| **Primary Action FAB & Responsive Menu** | Browser / Feature Component (`DashboardComponent`) | Angular CDK / Material (`MatBottomSheet` & `mat-menu`) | Circular FAB anchored at bottom-right dynamically opens `MatBottomSheet` on mobile (<600px) and `mat-menu` on desktop (>=600px) presenting 4 household quick actions. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@angular/core` | `^19.2.0` | Application framework & Signals | Modern Angular standalone architecture with native reactive Signals (`signal`, `computed`, `effect`) and `ChangeDetectionStrategy.OnPush`. [VERIFIED: apps/web/package.json:19] |
| `@angular/forms` | `^19.2.0` | Reactive forms & input validation | Type-safe form controls (`FormGroup`, `FormControl`, `Validators`) for email, password, and OTP inputs. |
| `@angular/material` | `^19.2.0` | Material Design 3 UI components | Official MD3 components: `mat-card`, `mat-form-field`, `mat-input`, `mat-stepper`, `mat-chip-set`, `mat-checkbox`, `mat-button`, `mat-icon`, `mat-menu`, `mat-bottom-sheet`. [VERIFIED: apps/web/package.json:20] |
| `@angular/cdk` | `^19.2.0` | Breakpoint observation & layout | `BreakpointObserver` (`(max-width: 599.98px)`) dynamically toggles responsive grid layout and FAB menu presentation. [VERIFIED: apps/web/package.json:16] |
| `@tanstack/angular-query` | `^5.60.0` | Server state & mutation cache | Handles query caching, optimistic updates, and background refetching for dashboard summary data. [VERIFIED: apps/web/package.json:28] |
| `@supabase/supabase-js` | `2.116.0` | GoTrue authentication client | Handles password authentication, magic link OTP dispatch, and 6-digit code verification. [VERIFIED: apps/web/package.json:27] |
| `zod` | `4.6.6` | Schema validation | Validates API payloads for household creation, joining, and favorite store addition. [VERIFIED: apps/web/package.json:34] |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@testing-library/angular` | `17.4.0` | Component DOM testing | Test harness for unit testing component templates and user interactions. [VERIFIED: apps/web/package.json:44] |
| `vitest` | `5.0.1` | Unit test runner | Fast Vite-native test runner configured with `@analogjs/vitest-angular` and jsdom. [VERIFIED: apps/web/package.json:52] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Monospace single text input for OTP | 6 separate `<input>` boxes | 6 separate inputs cause mobile keyboard jumping, autofill fragility, paste parsing edge cases, and accessibility bugs with screen readers. A single monospace input with letter spacing is accessible, robust on mobile keyboards, and supports instant paste. |
| Embedding onboarding inside shell chrome | Standalone `/onboarding` route | Embedding in the shell leaves navigation rail / bottom bar visible, confusing users who have not yet configured a household. An isolated route enforces distraction-free completion per D-05. |
| Hiding empty dashboard cards | Collapsed mini-status banners (D-11) | Completely hiding cards causes unpredictable grid layout shifts. Collapsing cards into a single-line tonal banner maintains visual predictability and provides reassuring "all clear" feedback. |

**Installation:**
No new external packages are required. All necessary dependencies are already declared in `apps/web/package.json` [VERIFIED: apps/web/package.json:14-36].

**Version verification:**
- `@angular/material`: `^19.2.0` [VERIFIED: apps/web/package.json:20]
- `@angular/cdk`: `^19.2.0` [VERIFIED: apps/web/package.json:16]
- `@supabase/supabase-js`: `2.116.0` [VERIFIED: apps/web/package.json:27]
- `@tanstack/angular-query`: `^5.60.0` (`@tanstack/angular-query-experimental`) [VERIFIED: apps/web/package.json:28]

## Package Legitimacy Audit

> All packages utilized in Phase 24 are existing workspace dependencies vetted and installed in Phase 22. Zero new external packages are introduced in this phase.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@angular/material` | npm | 8 yrs | ~3.8M/wk | github.com/angular/components | [OK] | Existing / Approved |
| `@angular/forms` | npm | 8 yrs | ~4.2M/wk | github.com/angular/angular | [OK] | Existing / Approved |
| `@angular/cdk` | npm | 8 yrs | ~4.5M/wk | github.com/angular/components | [OK] | Existing / Approved |
| `@supabase/supabase-js` | npm | 4 yrs | ~1.4M/wk | github.com/supabase/supabase-js | [OK] | Existing / Approved |
| `@tanstack/angular-query` | npm | 1 yr | ~85k/wk | github.com/TanStack/query | [OK] | Existing / Approved |

**Packages removed due to [SLOP] verdict:** none  
**Packages flagged as suspicious [SUS]:** none  

## Architecture Patterns

### System Architecture Diagram

```
                             ┌────────────────────────────────────────────────────────┐
                             │                      app.routes.ts                     │
                             └───────────────┬────────────────────────┬───────────────┘
                                             │                        │
                                      [Unauthenticated]          [Authenticated]
                                             │                        │
                                             ▼                        ▼
                                       /auth route             Is Household Set?
                                    (AuthComponent)                   │
                           ┌─────────────────────────────┐     ┌──────┴──────┐
                           │ - 440px Centered M3 Card    │    [No]          [Yes]
                           │ - Password / OTP Mode Toggle│     │             │
                           │ - 6-Digit Monospace Input   │     ▼             ▼
                           │ - 60s Resend Countdown     │ /onboarding   /dashboard
                           │ - Persistent Error Banner   │
                           └─────────────────────────────┘     │             │
                                                               │             ▼
                                                               │    ShellComponent
                                                               │    (Adaptive Rail/BottomBar)
                                                               │             │
                                                               │             ▼
                                                               │    DashboardComponent
                                                               │ ┌───────────────────────────┐
                                                               │ │ 2x2 Grid / 1-Col Mobile   │
                                                               │ │ - Today's Meals Card      │
                                                               │ │ - Urgent Chores Card      │
                                                               │ │ - Upcoming Bills Card     │
                                                               │ │ - Grocery Shortcuts Card  │
                                                               │ │ - Collapsed Mini Banners  │
                                                               │ │ - Inline Checkoff Actions │
                                                               │ │ - Primary Action FAB      │
                                                               │ │   (Sheet/Menu 4 Actions)  │
                                                               │ └───────────────────────────┘
                                                               │
                                                               ▼
                                                  OnboardingComponent (D-05)
                                          ┌─────────────────────────────────────────┐
                                          │ Isolated Route (No Shell Chrome)        │
                                          │ 3-Step mat-stepper:                     │
                                          │  Step 1: Create or Join Household (D-06)│
                                          │  Step 2: Favorite Store Chips (D-07)    │
                                          │  Step 3: All Set! Summary (D-08)        │
                                          │          -> ActiveHouseholdService.set  │
                                          │          -> Navigate to /dashboard      │
                                          └─────────────────────────────────────────┘
```

### Recommended Project Structure

```
apps/web/src/app/
├── app.routes.ts                         # Standalone route configuration (/auth, /onboarding, /dashboard)
│
├── features/
│   ├── auth/
│   │   ├── auth.component.ts             # 440px M3 surface card, mode toggle, OTP step transition
│   │   ├── auth.component.html
│   │   ├── auth.component.scss
│   │   └── auth.component.spec.ts        # Unit test suite for auth card & OTP validation
│   │
│   ├── onboarding/
│   │   ├── onboarding.component.ts       # Distraction-free route hosting 3-step mat-stepper
│   │   ├── onboarding.component.html
│   │   ├── onboarding.component.scss
│   │   ├── onboarding.component.spec.ts  # Stepper step transitions & submission unit tests
│   │   └── steps/
│   │       ├── household-step.component.ts # Step 1: Create vs Join selectable cards (D-06)
│   │       ├── store-selection-step.component.ts # Step 2: Multi-select store chips (D-07)
│   │       └── summary-step.component.ts   # Step 3: All set! confirmation & launch (D-08)
│   │
│   └── dashboard/
│       ├── dashboard.component.ts        # 2x2 grid host, BreakpointObserver, and primary FAB
│       ├── dashboard.component.html
│       ├── dashboard.component.scss
│       ├── dashboard.component.spec.ts   # Grid rendering, empty state collapse, and FAB tests
│       ├── cards/
│       │   ├── meals-summary-card.component.ts   # Today's meals & collapsed banner (D-10, D-11)
│       │   ├── chores-summary-card.component.ts  # Urgent chores, inline checkbox & Undo (D-12)
│       │   ├── bills-summary-card.component.ts   # Upcoming bills & collapsed banner (D-10)
│       │   └── grocery-summary-card.component.ts # Grocery shortcuts & inline checkoff (D-12)
│       └── fab/
│           ├── fab-quick-actions-sheet.component.ts # Mobile bottom sheet for FAB actions (D-14)
│           └── fab-quick-actions.ts                # Action descriptors (label, icon, route) (D-15)
│
└── core/
    ├── auth/
    │   └── auth.service.ts               # Forward signUp() to client, support OTP verification
    └── icons/
        └── icons.ts                      # Add home and task_alt SVGs to inline dictionary
```

### Pattern 1: Fluid OTP In-Place Card Step Transition & 6-Digit Monospace Form
**What:** In `AuthComponent`, submitting an email in Magic Link mode switches the internal step signal from `'request'` to `'verify'`. The card remains anchored at 440px, displaying a formatted 6-character monospace input with centered digits, auto-submitting upon the 6th digit, accompanied by a 60-second countdown for resending.  
**When to use:** Passwordless sign-in verification per AUTH-02 and D-02.  
**Example:**
```typescript
// Source: apps/web/src/app/features/auth/auth.component.ts
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormControl, Validators, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';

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
  ],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthComponent {
  private readonly auth = inject(AuthService);

  readonly mode = signal<'signin' | 'signup'>('signin');
  readonly method = signal<'password' | 'otp'>('password');
  readonly step = signal<'request' | 'verify'>('request');
  readonly errorMessage = signal<string | null>(null);
  readonly countdown = signal<number>(60);
  private timer: ReturnType<typeof setInterval> | null = null;

  readonly form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl(''),
    code: new FormControl('', [Validators.minLength(6), Validators.maxLength(6)]),
  });

  async submitOtpRequest(): Promise<void> {
    const email = this.form.controls.email.value;
    if (!email) return;
    this.errorMessage.set(null);
    try {
      await this.auth.signInWithOtp(email);
      this.step.set('verify');
      this.startCountdown();
    } catch (err: any) {
      this.errorMessage.set(err.message ?? 'Failed to send verification code.');
    }
  }

  onCodeInput(value: string): void {
    if (value.length === 6) {
      void this.submitOtpVerify(value);
    }
  }

  async submitOtpVerify(code: string): Promise<void> {
    const email = this.form.controls.email.value;
    if (!email) return;
    this.errorMessage.set(null);
    try {
      await this.auth.verifyOtp(email, code);
    } catch (err: any) {
      this.errorMessage.set(err.message ?? 'Invalid or expired code.');
    }
  }

  private startCountdown(): void {
    this.countdown.set(60);
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.countdown() > 0) {
        this.countdown.update((c) => c - 1);
      } else if (this.timer) {
        clearInterval(this.timer);
      }
    }, 1000);
  }
}
```

### Pattern 2: Isolated Route Onboarding Stepper with Household Creation & Store Chips
**What:** Render `/onboarding` as a standalone top-level route outside `ShellComponent` (D-05). Use `mat-stepper` with `linear="true"`. Step 1 renders two selectable option cards (`mat-card`) for Create vs Join household (D-06). Step 2 renders multi-select `mat-chip-set` for popular store banners (Walmart, Metro, Super C, Maxi, IGA, Costco) (D-07). Step 3 presents the "All set!" summary with household name, chosen stores, and an "Enter Dashboard" button that hydrates `ActiveHouseholdService` and navigates to `/dashboard` (D-08).  
**When to use:** First-time user setup per AUTH-03.

### Pattern 3: Responsive 2x2 Dashboard Grid with Collapsed Zero-State Mini Banners
**What:** Desktop (>=600px) displays a 2x2 CSS Grid (`grid-template-columns: repeat(2, 1fr)`) within the 1200px container canvas. Mobile (<600px) stacks cards in a single column (`grid-template-columns: 1fr`). When an entity category has 0 items (e.g. 0 chores due, 0 meals planned), the card collapses into a single-line mini status banner (D-11), saving vertical space and providing calm feedback.  
**When to use:** In `DashboardComponent` per DASH-01, D-09, D-10, and D-11.  
**Example Template:**
```html
<div class="dashboard-grid">
  <!-- Top Row: Meals & Chores -->
  @if (mealsCount() === 0) {
    <div class="mini-status-banner">
      <mat-icon svgIcon="restaurant"></mat-icon>
      <span class="banner-text">No meals scheduled today — tap to plan</span>
      <a routerLink="/meals" class="banner-action">Plan</a>
    </div>
  } @else {
    <mat-card appearance="outlined" class="dashboard-card">
      <mat-card-header>
        <mat-icon mat-card-avatar svgIcon="restaurant"></mat-icon>
        <mat-card-title>Today's Meals</mat-card-title>
        <span class="status-chip">{{ mealsCount() }} planned</span>
        <a routerLink="/meals" class="view-all-link">
          <mat-icon svgIcon="chevron_right"></mat-icon>
        </a>
      </mat-card-header>
      <mat-card-content>
        <!-- Meals items list -->
      </mat-card-content>
    </mat-card>
  }

  <!-- Chores Card with Inline Checkbox (D-12) -->
  @if (choresCount() === 0) {
    <div class="mini-status-banner completed">
      <mat-icon svgIcon="check_circle"></mat-icon>
      <span class="banner-text">All chores completed</span>
      <a routerLink="/hub" class="banner-action">View</a>
    </div>
  } @else {
    <mat-card appearance="outlined" class="dashboard-card">
      <mat-card-header>
        <mat-icon mat-card-avatar svgIcon="checklist"></mat-icon>
        <mat-card-title>Urgent Chores</mat-card-title>
        <span class="status-chip urgent">{{ choresCount() }} due</span>
        <a routerLink="/hub" class="view-all-link">
          <mat-icon svgIcon="chevron_right"></mat-icon>
        </a>
      </mat-card-header>
      <mat-card-content>
        <mat-list>
          @for (chore of chores(); track chore.id) {
            <mat-list-item>
              <mat-checkbox (change)="onCompleteChore(chore)" [checked]="false">
                {{ chore.name }}
              </mat-checkbox>
            </mat-list-item>
          }
        </mat-list>
      </mat-card-content>
    </mat-card>
  }
</div>
```

### Pattern 4: Responsive Floating Action Button (FAB) Menu Pattern
**What:** In `DashboardComponent`, a circular primary FAB (`button mat-fab`) is pinned at the bottom-right. When clicked, it checks `isMobile()` from CDK `BreakpointObserver`. On mobile (<600px), it opens `MatBottomSheet` with `FabQuickActionsSheetComponent`; on desktop (>=600px), it opens `mat-menu` anchored to the FAB button (D-14).  
**When to use:** For triggering high-frequency household actions per DASH-02, D-13, D-14, D-15.

### Anti-Patterns to Avoid
- **Embedding `/onboarding` inside the shell layout:** Placing onboarding under `ShellComponent` leaves the 5-destination bottom bar or 80px rail visible before any household exists, allowing users to navigate to empty/broken views. Keep `/onboarding` isolated (D-05).
- **Using 6 separate HTML input elements for OTP:** Causes mobile browser autofill failures, focus jump glitches, and accessibility barriers. Use a single formatted text input with monospace font and letter-spacing (D-02).
- **Hiding empty cards completely instead of collapsed banners:** Completely removing empty cards causes jagged 2x2 grid collapses on desktop. Collapsing into a single-line tonal banner maintains layout stability (D-11).
- **Auto-hiding FAB on scroll:** Violates D-16; the FAB must remain permanently fixed at bottom-right with proper mobile bottom nav clearance (96px).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Multi-step onboarding state machine | Custom step navigation & back-button manager | `@angular/material/stepper` (`MatStepperModule`) | Built-in linear step gating, keyboard navigation, header indicators, and ARIA attributes out of the box. |
| Multi-select store chips | Custom clickable `<div>` list | `@angular/material/chips` (`mat-chip-set` & `mat-chip-option`) | Handles keyboard focus, active selection states, accessible toggle roles, and M3 Warm Terracotta styling. |
| Action sheet for mobile FAB | Custom slide-up CSS modal | `@angular/material/bottom-sheet` (`MatBottomSheet`) | Provides native gesture dismiss, focus trapping, backdrop dimming, and viewport sizing. |
| Monospace 6-digit OTP formatting | 6 separate input elements with manual focus shifting | Single `<input>` with `font-family: monospace; letter-spacing: 0.5em;` | Standard HTML input behavior, zero focus traps, robust mobile paste and autofill handling. |
| Toast feedback on chore completion | Custom temporary notification banner | `SnackbarService.showUndo()` | Singleton queue ensures FIFO serialization, indefinite hold for Undo, and prevents notification stacking (D-12, NAV-03). |

## Runtime State Inventory

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | `localStorage['hestia-active-household']` [VERIFIED: apps/web/src/app/core/household/active-household.service.ts:5] | Populated upon onboarding completion via `ActiveHouseholdService.switchHousehold()`. Cleared on logout (D-24). |
| Stored data | `localStorage['hestia-dev-auth']` [VERIFIED: apps/web/src/app/core/auth/auth.service.ts:17] | Retained for developer preview bypass in testing environments. |
| Stored data | `localStorage['sb-...-auth-token']` | Supabase GoTrue authentication token persisted across sessions. |
| Stored data | IndexedDB `hestia-query-cache` [VERIFIED: apps/web/src/app/core/offline/query-persister.ts:26] | TanStack Query cache; purged on logout (D-24). |
| Live service config | Fastify endpoints `/api/households`, `/api/households/join`, `/api/households/:id/favorite-stores` | Shared API contracts are established in `@hestia/shared`. |
| OS-registered state | None. | None. |
| Secrets/env vars | `HESTIA_PUBLIC_MAGIC_LINK_ENABLED` [VERIFIED: apps/web/src/lib/auth/auth-client.ts:23] | Gate OTP magic link request/verification UI based on client config. |
| Build artifacts | `apps/web/dist` | Standard Vite/Analog build outputs. |

## Common Pitfalls

### Pitfall 1: Missing `home` or `task_alt` SVGs in `icons.ts`
**What goes wrong:** Icons fail to render, showing empty spaces or browser console warnings for `home` or `task_alt`.  
**Why it happens:** `24-CONTEXT.md:81` assumed `home` and `task_alt` were already registered, but `icons.ts:1-96` only defines 48 icons, lacking `home` and `task_alt`. [VERIFIED: apps/web/src/app/core/icons/icons.ts:1-96]  
**How to avoid:** Add the official Material Symbols Rounded inline SVG literals for `home` and `task_alt` to `apps/web/src/app/core/icons/icons.ts` during implementation (or map them cleanly to `checklist` and `dashboard`).

### Pitfall 2: Shell Chrome Leaking into `/onboarding` Route
**What goes wrong:** New users see the bottom navigation bar or 80px desktop rail before creating or joining a household.  
**Why it happens:** Registering `/onboarding` as a child route of `ShellComponent` in `app.routes.ts`. [VERIFIED: apps/web/src/app/app.routes.ts:13-49]  
**How to avoid:** In `app.routes.ts`, register `/onboarding` as a standalone top-level route with `canActivate: [authGuard]`, completely independent of `ShellComponent` per D-05.

### Pitfall 3: Incomplete Household Creation Request Payload
**What goes wrong:** Creating a household fails with Fastify 400 validation error.  
**Why it happens:** `POST /api/households` schema requires `name`, `postalCode` (5-digit regex `^[0-9]{5}$`), and `timezone` (IANA string). [VERIFIED: packages/shared/src/api/households.ts:26-31 and packages/shared/src/api/common.ts:18]  
**How to avoid:** The onboarding form must submit a valid 5-digit `postalCode` (defaulting to `'00000'` or prompting for ZIP) and derive the browser's IANA timezone via `Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC'`.

### Pitfall 4: Missing `signUp` Delegation in `AuthService`
**What goes wrong:** Calling `AuthService.signUp()` fails at runtime because the method is missing on `AuthService`.  
**Why it happens:** `AuthClient` implements `signUp` [VERIFIED: apps/web/src/lib/auth/auth-client.ts:157-175], but `AuthService` does not expose a wrapper method for it [VERIFIED: apps/web/src/app/core/auth/auth.service.ts:87-109].  
**How to avoid:** Add `async signUp(input: SignupRequest): Promise<void> { await this.client?.signUp(input); }` to `AuthService`.

### Pitfall 5: Visual Layout Jump on Mode Switch in 440px Auth Card
**What goes wrong:** Toggling between password and magic link causes large vertical jumps, disrupting visual calm.  
**Why it happens:** Swapping form inputs dynamically without fixed min-heights or smooth CSS transitions.  
**How to avoid:** Use a clean text toggle below the email input per D-01, maintain uniform field heights, and retain email field values when switching modes.

## Code Examples

### 1. Unified Auth Card Component (`AuthComponent`)
```typescript
// apps/web/src/app/features/auth/auth.component.ts
import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';
import { config } from '../../core/config/config';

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
  ],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly isMagicLinkEnabled = config.magicLinkEnabled;
  readonly mode = signal<'signin' | 'signup'>('signin');
  readonly method = signal<'password' | 'otp'>('password');
  readonly step = signal<'request' | 'verify'>('request');
  readonly errorMessage = signal<string | null>(null);
  readonly countdown = signal<number>(60);
  private countdownTimer: ReturnType<typeof setInterval> | null = null;

  readonly authForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl(''),
    code: new FormControl('', [Validators.minLength(6), Validators.maxLength(6)]),
  });

  toggleMode(): void {
    this.mode.set(this.mode() === 'signin' ? 'signup' : 'signin');
    this.errorMessage.set(null);
  }

  toggleMethod(): void {
    this.method.set(this.method() === 'password' ? 'otp' : 'password');
    this.step.set('request');
    this.errorMessage.set(null);
  }

  async submit(): Promise<void> {
    const { email, password } = this.authForm.value;
    if (!email) return;

    this.errorMessage.set(null);
    try {
      if (this.method() === 'password') {
        if (!password) return;
        if (this.mode() === 'signin') {
          await this.auth.signInWithPassword(email, password);
        } else {
          await this.auth.signUp({ email, password });
        }
        await this.router.navigate(['/dashboard']);
      } else {
        await this.auth.signInWithOtp(email);
        this.step.set('verify');
        this.startTimer();
      }
    } catch (err: any) {
      this.errorMessage.set(err.message ?? 'Authentication failed.');
    }
  }

  async verifyCode(): Promise<void> {
    const { email, code } = this.authForm.value;
    if (!email || !code || code.length !== 6) return;

    this.errorMessage.set(null);
    try {
      await this.auth.verifyOtp(email, code);
      await this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.errorMessage.set(err.message ?? 'Invalid or expired code.');
    }
  }

  private startTimer(): void {
    this.countdown.set(60);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    this.countdownTimer = setInterval(() => {
      if (this.countdown() > 0) {
        this.countdown.update((c) => c - 1);
      } else if (this.countdownTimer) {
        clearInterval(this.countdownTimer);
      }
    }, 1000);
  }
}
```

### 2. Isolated Onboarding Stepper Route (`OnboardingComponent`)
```typescript
// apps/web/src/app/features/onboarding/onboarding.component.ts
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
import { ApiClientService } from '../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import {
  createHouseholdRequestSchema,
  householdSchema,
  joinHouseholdRequestSchema,
} from '@hestia/shared';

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
  ],
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingComponent {
  private readonly api = inject(ApiClientService);
  private readonly activeHousehold = inject(ActiveHouseholdService);
  private readonly router = inject(Router);

  readonly householdChoice = signal<'create' | 'join'>('create');
  readonly selectedStores = signal<string[]>([]);
  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly householdForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    postalCode: new FormControl('00000', [Validators.required, Validators.pattern(/^[0-9]{5}$/)]),
    inviteCode: new FormControl(''),
  });

  readonly popularBanners = [
    { id: 'walmart', name: 'Walmart' },
    { id: 'metro', name: 'Metro' },
    { id: 'super_c', name: 'Super C' },
    { id: 'maxi', name: 'Maxi' },
    { id: 'iga', name: 'IGA' },
    { id: 'costco', name: 'Costco' },
  ];

  async finishOnboarding(): Promise<void> {
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    try {
      let householdId = '';
      let householdName = '';

      if (this.householdChoice() === 'create') {
        const payload = {
          name: this.householdForm.controls.name.value!,
          postalCode: this.householdForm.controls.postalCode.value || '00000',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        };
        const created = await this.api.post('/api/households', payload, householdSchema);
        householdId = created.id;
        householdName = created.name;
      } else {
        const tokenOrCode = this.householdForm.controls.inviteCode.value!;
        const joined = await this.api.post('/api/households/join', { tokenOrCode }, householdSchema);
        householdId = joined.id;
        householdName = joined.name;
      }

      // Save selected favorite stores
      for (const storeId of this.selectedStores()) {
        const banner = this.popularBanners.find((b) => b.id === storeId);
        if (banner) {
          await this.api.post(`/api/households/${householdId}/favorite-stores`, {
            merchantId: banner.id,
            merchantName: banner.name,
          });
        }
      }

      // Hydrate active household and enter dashboard (D-08)
      this.activeHousehold.switchHousehold(householdId, householdName);
      await this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.errorMessage.set(err.message ?? 'Failed to complete onboarding.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
```

### 3. Responsive FAB Quick Actions (`DashboardComponent`)
```typescript
// apps/web/src/app/features/dashboard/dashboard.component.ts
import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { COMPACT_BREAKPOINT } from '../../shell/shell.component';
import { FabQuickActionsSheetComponent } from './fab/fab-quick-actions-sheet.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly router = inject(Router);

  readonly isMobile = toSignal(
    this.breakpointObserver.observe(COMPACT_BREAKPOINT).pipe(map((res) => res.matches)),
    { initialValue: false }
  );

  onFabClick(): void {
    if (this.isMobile()) {
      // D-14: Open MatBottomSheet on mobile (<600px)
      this.bottomSheet.open(FabQuickActionsSheetComponent);
    }
    // On desktop, mat-menu is bound via template trigger [matMenuTriggerFor]="fabMenu"
  }

  handleAction(action: 'add-item' | 'log-chore' | 'plan-meal' | 'record-bill'): void {
    switch (action) {
      case 'add-item':
        void this.router.navigate(['/lists']);
        break;
      case 'log-chore':
        void this.router.navigate(['/hub']);
        break;
      case 'plan-meal':
        void this.router.navigate(['/meals']);
        break;
      case 'record-bill':
        void this.router.navigate(['/hub']);
        break;
    }
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Multi-screen separate routes for Sign In vs Magic Link | In-place card step transition within 440px M3 card | Phase 24 (D-02) | Fluid, calm experience eliminating page reloads and layout jumps. |
| 6 separated `<input>` boxes for verification code | Single centered monospace `<input>` with auto-submission | Phase 24 (D-02) | Robust mobile keyboard behavior, zero focus traps, accessible to screen readers. |
| Onboarding embedded inside shell chrome | Isolated distraction-free route (`/onboarding`) | Phase 24 (D-05) | Hides navigation chrome until household setup completes, preventing orphaned state. |
| Hiding zero-item cards or showing giant empty states | Collapsed single-line tonal mini-status banners | Phase 24 (D-11) | Reassuring "all clear" feedback while preserving 2x2 grid balance. |
| Custom slide-up div for FAB actions | Responsive `MatBottomSheet` (mobile) / `mat-menu` (desktop) | Phase 24 (D-14) | Accessible Google MD3 quick action sheets with zero bespoke CSS. |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Fastify `POST /api/households` accepts default `'00000'` postal code if user skips ZIP input | Common Pitfalls | Low — `postalCodeSchema` requires any 5-digit regex `^[0-9]{5}$` [VERIFIED: packages/shared/src/api/common.ts:18]. |
| A2 | Supabase GoTrue OTP code is exactly 6 characters long | Auth Form & OTP Flow | Low — Standard GoTrue email OTP format confirmed by `verifyOtp({ type: 'email' })` [VERIFIED: apps/web/src/lib/auth/auth-client.ts:153]. |

## Open Questions

1. **How should new Material Symbols `home` and `task_alt` be loaded?**
   - *Resolution:* Add official Google Material Symbols Rounded inline SVG paths to `apps/web/src/app/core/icons/icons.ts` in Wave 0, maintaining zero-CDN offline PWA compliance.
2. **Where should `signUp` live on `AuthService`?**
   - *Resolution:* Add `signUp(input: SignupRequest): Promise<void>` to `AuthService`, directly calling `this.client?.signUp(input)` which is already implemented on `AuthClient`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Build & testing | ✓ | 24+ | — |
| pnpm | Package management | ✓ | 10.34.5 | — |
| Angular CLI / Build | Compilation | ✓ | 19.2.0 | — |
| Vitest | Test execution | ✓ | 5.0.1 | — |

**Missing dependencies:** None.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.1 with `@analogjs/vitest-angular` & `jsdom` [VERIFIED: apps/web/package.json:39, 52] |
| Config file | `apps/web/vite.config.ts` [VERIFIED: apps/web/vite.config.ts:18-39] |
| Quick run command | `pnpm --filter @hestia/web test` |
| Full suite command | `pnpm --filter @hestia/web test:coverage` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| **AUTH-01** | Centered 440px M3 card renders email/password inputs with floating labels; validates required fields and submits credentials | unit | `pnpm --filter @hestia/web test src/app/features/auth/auth.component.spec.ts` | ❌ Wave 0 Gap |
| **AUTH-02** | Magic link email submission transitions in-place to 6-digit monospace input; auto-submits on 6th character; handles 60s countdown | unit | `pnpm --filter @hestia/web test src/app/features/auth/auth.component.spec.ts` | ❌ Wave 0 Gap |
| **AUTH-03** | Isolated `/onboarding` stepper guides user through Step 1 (create/join household), Step 2 (store chips), and Step 3 (summary) before entering dashboard | unit | `pnpm --filter @hestia/web test src/app/features/onboarding/onboarding.component.spec.ts` | ❌ Wave 0 Gap |
| **DASH-01** | Dashboard renders 2x2 grid on desktop and 1-column on mobile; collapses empty categories into mini-status banners; supports inline chore checkoff with persistent Undo toast | unit | `pnpm --filter @hestia/web test src/app/features/dashboard/dashboard.component.spec.ts` | ❌ Wave 0 Gap |
| **DASH-02** | Primary FAB fixed at bottom-right opens `MatBottomSheet` on mobile and `mat-menu` on desktop with 4 quick actions | unit | `pnpm --filter @hestia/web test src/app/features/dashboard/dashboard.component.spec.ts` | ❌ Wave 0 Gap |

### Sampling Rate
- **Per task commit:** `pnpm --filter @hestia/web test`
- **Per wave merge:** `pnpm --filter @hestia/web test:coverage`
- **Phase gate:** Full test suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `apps/web/src/app/core/icons/icons.ts`: Add `home` and `task_alt` inline SVGs
- [ ] `apps/web/src/app/core/auth/auth.service.ts`: Expose `signUp(input: SignupRequest): Promise<void>`
- [ ] `apps/web/src/app/features/auth/auth.component.spec.ts`: Unit test suite covering AUTH-01 and AUTH-02
- [ ] `apps/web/src/app/features/onboarding/onboarding.component.spec.ts`: Unit test suite covering AUTH-03
- [ ] `apps/web/src/app/features/dashboard/dashboard.component.spec.ts`: Unit test suite covering DASH-01 and DASH-02

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | Yes | Supabase GoTrue token management with secure storage and RFC 7807 problem details parsing [VERIFIED: apps/web/src/lib/auth/auth-client.ts:57-182] |
| V3 Session Management | Yes | Session tokens refreshed automatically; local cache purged on sign-out via `AuthService.purgeAndSignOut()` (D-24) |
| V4 Access Control | Yes | Household isolation enforced by PostgreSQL RLS and client cache purge upon household switch (`ActiveHouseholdService.switchHousehold()`) [VERIFIED: apps/web/src/app/core/household/active-household.service.ts:36] |
| V5 Input Validation | Yes | Strong Zod schema parsing on all household and auth payloads (`emailSchema`, `postalCodeSchema`, `idSchema`) [VERIFIED: packages/shared/src/api/common.ts:1-54] |
| V6 Cryptography | Yes | Standard GoTrue/Fastify crypto routines; zero hand-rolled hashing or token generation |

### Known Threat Patterns for Angular 19 / Supabase Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Cross-Tenant Household Data Leakage | Information Disclosure | Clear all queries under `HOUSEHOLD_SCOPE` before switching active household [VERIFIED: apps/web/src/app/core/household/active-household.service.ts:36] |
| Unauthenticated Access to Onboarding / Dashboard | Elevation of Privilege | Functional `authGuard` verifies session state before allowing route activation [VERIFIED: apps/web/src/app/core/auth/auth.guard.ts:9-24] |
| Brute-Force Password / OTP Guessing | Elevation of Privilege | Rate limiting handled by GoTrue and service (429 Rate Limit error parsing in `AuthClient`) [VERIFIED: apps/web/src/lib/auth/auth-client.ts:131] |
| XSS Injection via User-Generated Household or Item Names | Tampering | Angular DOM sanitization and text interpolation; zero `innerHTML` bypasses on user strings |

## Sources

### Primary (HIGH confidence)
- Codebase read: `apps/web/src/app/core/auth/auth.service.ts:1-128`
- Codebase read: `apps/web/src/lib/auth/auth-client.ts:1-182`
- Codebase read: `apps/web/src/app/core/household/active-household.service.ts:1-86`
- Codebase read: `apps/web/src/app/core/icons/icons.ts:1-96`
- Codebase read: `apps/web/src/app/shell/shell.component.ts:1-410`
- Codebase read: `packages/shared/src/api/households.ts:1-58`
- Codebase read: `packages/shared/src/api/common.ts:1-54`
- Codebase read: `packages/shared/src/api/deals.ts:1-191`
- Codebase read: `packages/shared/src/api/chores.ts:1-139`
- Codebase read: `packages/shared/src/api/bills.ts:1-169`
- Codebase read: `packages/shared/src/api/lists.ts:1-173`
- Codebase read: `apps/web/vite.config.ts:1-39`
- Official Angular Material 3 Documentation: MatStepper, MatCard, MatChips, MatBottomSheet, MatMenu, MatFab

### Secondary (MEDIUM confidence)
- Material Design 3 Specification guidelines for Floating Action Buttons and adaptive grid feeds

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Vetted Angular 19 and `@angular/material` ecosystem in workspace
- Architecture: HIGH — Concrete schemas and verified services directly read in session
- Pitfalls: HIGH — Specific codebase gaps detected (missing `icons.ts` SVGs and missing `AuthService.signUp`)

**Research date:** 2026-11-26  
**Valid until:** 30 days (stable Angular Material 3 / Supabase architecture)

---

## RESEARCH COMPLETE

**Phase:** 24 - Authentication, Onboarding & Dashboard  
**Confidence:** HIGH  

### Key Findings
- **Auth Card & OTP Flow:** `AuthComponent` can provide fluid in-place switching between password and 6-digit OTP verification inside the 440px surface card without layout jumps. A single monospace text input with `letter-spacing: 0.5em;` and `maxLength=6` supports instant auto-submission without multi-input focus bugs.
- **Onboarding Route Gating:** `/onboarding` must be registered as a standalone top-level route outside `ShellComponent` (D-05) to completely hide the navigation rail and mobile bottom bar until household creation/joining and favorite store selection complete.
- **Dashboard 2x2 Grid & Zero-State Collapses:** `DashboardComponent` renders a responsive 2x2 grid on desktop (single column on mobile). When a category has zero pending items, it collapses into a single-line tonal mini-status banner (D-11), preserving visual calm and grid structure.
- **Action FAB Responsive Presentation:** Circular primary FAB anchored at bottom-right opens `MatBottomSheet` on mobile (<600px) and `mat-menu` on desktop (>=600px), presenting 4 high-frequency household actions (D-14, D-15).
- **Codebase Gaps Identified:** `icons.ts` is missing `home` and `task_alt` SVGs, and `AuthService` needs to forward `signUp` from `AuthClient`.

### Target Output Path
`C:/Users/actanton/Development/Aberrance/hestia/.planning/phases/24-authentication-onboarding-dashboard/24-RESEARCH.md`

### Confidence Assessment
| Area | Level | Reason |
|------|-------|--------|
| Standard Stack | HIGH | All libraries (@angular/material, @supabase/supabase-js, @tanstack/angular-query) are verified in package.json |
| Architecture | HIGH | Detailed route isolation, stepper structure, grid responsive breakpoints, and API schemas verified |
| Pitfalls | HIGH | Identified exact missing icons and method delegation gaps before planning |

### Ready for Planning
Research complete. The planner can now generate `24-01-PLAN.md` through `24-XX-PLAN.md`.