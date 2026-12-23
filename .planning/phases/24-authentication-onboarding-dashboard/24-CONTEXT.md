# Phase 24: Authentication, Onboarding & Dashboard - Context

**Gathered:** 2026-11-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement user authentication screens (password, magic link request, and 6-character code verification), isolated onboarding stepper (household creation/joining and favorite grocery store selection), and the responsive Dashboard summary (2x2 grid on desktop, single-column feed on mobile, collapsible empty states, and primary FAB quick actions menu). Covers requirements AUTH-01 through AUTH-03 and DASH-01 through DASH-02:
- AUTH-01: User can authenticate using email and password in a centered 440px M3 surface card with floating-label `mat-form-field` inputs.
- AUTH-02: User can sign in via passwordless magic link and enter a 6-character verification code with instant feedback.
- AUTH-03: New user is guided through an onboarding stepper (`mat-stepper`) to create or join a household and select favorite grocery stores.
- DASH-01: User sees responsive M3 cards (`mat-card`) summarizing today's meals, urgent chores due, upcoming bills, and grocery shortcuts.
- DASH-02: User can trigger quick actions (add item, log chore) from a prominent primary Floating Action Button (`mat-fab`).
</domain>

<decisions>
## Implementation Decisions

### Visual Confirmation Gate
- **D-00:** Before committing to any visual elements, display them to the user for confirmation. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets (carried forward from Phase 22/23).

### Auth Form & Magic Link Flow
- **D-01:** Mode switching: Compact mode toggle ("Email me a sign-in code instead" / "Sign in with password instead") or segmented button below the email field within the centered 440px M3 surface card, keeping the layout calm and avoiding vertical tab-switching layout jumps (Agent discretion). — **Reversibility:** reversible — Component presentation logic.
- **D-02:** Fluid in-place card step transition for OTP verification: submitting an email for magic link smoothly transitions the card to "Code sent to <email>", presenting a formatted 6-digit input with centered monospace styling, auto-submitting upon typing the 6th character, a 60-second countdown for "Resend code", and a "Change email" back link (Agent discretion). — **Reversibility:** reversible — UI transition and form state machine.
- **D-03:** Unified auth card with "Don't have an account? Sign up" toggle: switches card headline and CTA between Sign In and Create Account, auto-provisioning new users upon successful verification and routing them directly to onboarding. — **Reversibility:** costly — Auth routing and user provisioning contract.
- **D-04:** Persistent inline M3 error banner inside the card (error-container background) with `mat-error` on form inputs and input focus retention for failed attempts (invalid password, expired/wrong code, rate limit), reserving transient `SnackbarService` toasts for system/network disconnect notifications. — **Reversibility:** reversible — Error presentation architecture.

### Onboarding Stepper Flow & Store Selection
- **D-05:** Isolated distraction-free route (`/onboarding`): rendered in a clean standalone view with centered M3 stepper card (`mat-stepper`) and branded Hestia header, hiding the shell navigation rail and bottom bar until onboarding completes. — **Reversibility:** costly — Route structure and shell layout gating.
- **D-06:** Two selectable M3 option cards for Step 1: user chooses between "Create a new household" (home icon) and "Join an existing household" (group icon); clicking either reveals the respective input field (`mat-form-field` for Household Name vs Invite Code/Token). — **Reversibility:** reversible — Step 1 template architecture.
- **D-07:** Selectable M3 filter chips (`mat-chip-set` / `mat-chip-option`) for Step 2 favorite grocery store selection: multi-select chips displaying store icons/logos for popular local banners (Walmart, Metro, Super C, Maxi, IGA, Costco), accompanied by a store search filter and "Skip for now" option. — **Reversibility:** reversible — Store selection UI component.
- **D-08:** 3-step stepper concluding with an "All set!" summary screen: confirms household creation, summarizes selected favorite stores, offers optional PWA installation / Web Push notification prompt, and features a prominent primary "Enter Dashboard" button that updates `ActiveHouseholdService` and routes to `/dashboard`. — **Reversibility:** costly — Onboarding lifecycle and initial state hydration.

### Dashboard Card Layout & Empty States
- **D-09:** Responsive 2x2 grid on desktop (>=600px), stacking into a single vertical column on mobile (<600px): Meals & Chores on top row, Bills & Groceries on bottom row, within the centered 1200px max-width container. — **Reversibility:** costly — Core dashboard grid layout structure.
- **D-10:** Outlined M3 cards with category icon, status chip, and "View all" header link: each card features a tonal Material Symbol badge, card title, dynamic status chip (e.g. "3 items", "Due today"), and a header arrow/link to the dedicated screen (Lists, Chores, Planner, Hub). — **Reversibility:** reversible — Card header layout and styling.
- **D-11:** Collapsed mini-status banner for zero/empty states: when a category has zero items due or planned, the card collapses into a compact single-line tonal status banner (e.g., green checkmark with "All chores completed" or "No meals scheduled today — tap to plan"), focusing visual attention on pending tasks. — **Reversibility:** costly — State-driven card dimensions and empty state UX.
- **D-12:** Direct interactive inline actions inside cards: users can check off chores directly via `mat-checkbox` (triggering persistent Undo toast) and check off priority grocery items directly from the Dashboard cards without navigating away. — **Reversibility:** costly — Dashboard mutation integration with offline queue and TanStack Query cache.

### Primary FAB Quick Actions Menu
- **D-13:** Primary FAB triggers quick action menu: tapping the circular FAB opens an action menu presenting high-frequency household actions (Agent discretion). — **Reversibility:** reversible — FAB click handler and interaction model.
- **D-14:** Responsive quick action menu pattern: opens `MatBottomSheet` on mobile (<600px) and `mat-menu` on desktop (>=600px), fully accessible and keyboard navigable, mirroring the Phase 23 D-03 responsive pattern. — **Reversibility:** reversible — Responsive action sheet presentation.
- **D-15:** 4 quick actions in the FAB menu: "Add Grocery Item" (shopping_cart), "Log Chore" (task_alt), "Plan a Meal" (restaurant), and "Record Bill Payment" (receipt_long). — **Reversibility:** reversible — Quick action menu items.
- **D-16:** Circular primary FAB with `add` icon: remains permanently fixed at bottom-right (~80px clearance on mobile, 24px clearance on desktop) adhering to Phase 23 D-12, without disappearing or auto-hiding on scroll. — **Reversibility:** reversible — FAB styling and positioning.

### the agent's Discretion
- D-01: Form toggle styling below email field vs segmented button inside 440px card to preserve visual calm.
- D-02: Monospace 6-character input format, auto-submission on 6th character, and 60-second resend countdown.
- D-13: Quick action menu trigger for multi-action FAB support covering both items and chores.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture & Design
- `.planning/research/ARCHITECTURE.md` — Component structure, Signals data flow, and CDK BreakpointObserver strategy
- `.planning/research/FEATURES.md` — Target component mappings for Auth, Stepper, and Dashboard cards
- `.planning/research/PITFALLS.md` — Critical anti-patterns (no ::ng-deep, no custom HTML wrappers, responsive breakpoints)

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — AUTH-01 through AUTH-03, DASH-01, DASH-02
- `.planning/PROJECT.md` — Core values, passwordless magic links, single-tenant household isolation
- `.planning/ROADMAP.md` — Phase 24 scope, goals, and success criteria

### Prior Phase Decisions
- `.planning/phases/23-core-services-auth-adaptive-shell/23-CONTEXT.md` — Core services, responsive bottom sheet / menu pattern (D-03), single-`<h1>` rule (D-10), FAB offset (D-12), FIFO notifications (D-16), offline session trust (D-23)
- `.planning/phases/22-angular-19-material-design-3-foundation/22-CONTEXT.md` — Angular Material 3 Warm Terracotta theming, inline SVG symbols, TanStack Query persister
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `apps/web/src/app/core/auth/auth.service.ts`: Singleton AuthService wrapping Supabase GoTrue with `signInWithPassword`, `signInWithOtp`, and `verifyOtp`.
- `apps/web/src/app/core/household/active-household.service.ts`: Active household signal, household switcher, and cache isolation.
- `apps/web/src/app/core/feedback/snackbar.service.ts`: Single-slot persistent FIFO snackbar service with Undo support.
- `apps/web/src/app/core/icons/icon-registry.ts`: Material Symbols Rounded inline SVGs (including `home`, `group`, `shopping_cart`, `task_alt`, `restaurant`, `receipt_long`, `add`, `check_circle`, `chevron_right`).
- `apps/web/src/lib/auth/auth-client.ts`: Supabase client loader and authentication state types.

### Established Patterns
- Angular 19 standalone components with `ChangeDetectionStrategy.OnPush`.
- Angular CDK `BreakpointObserver` (`(max-width: 599.98px)` for mobile vs `(min-width: 600px)` for desktop/rail).
- Zero bespoke CSS and zero `::ng-deep`: all visual styles derive from `@angular/material` and CDK tokens.
- Single `<h1>` in TopBar; inner card/section headings demoted to `<h2>` or lower.

### Integration Points
- `apps/web/src/app/app.routes.ts`: Standalone route declarations (`/auth`, `/onboarding`, `/dashboard`).
- `apps/web/src/app/features/auth/auth.component.ts`: Auth component to be upgraded from dev placeholder to full form.
- `apps/web/src/app/features/dashboard/dashboard.component.ts`: Dashboard view hosting the 2x2 summary grid and primary FAB.
- `apps/web/src/app/shell/shell.component.ts`: Shell host displaying the adaptive navigation chrome.
</code_context>

<specifics>
## Specific Ideas

- **Collapsed Mini-Status Banners:** When a dashboard category has 0 items due, it collapses to a single-line compact status banner, providing immediate calm and highlighting active tasks.
- **6-Digit In-Place Code Input:** Monospace styling with auto-focus and auto-submit on the 6th character for frictionless magic link sign-in.
- **Responsive Menu for FAB:** Opens `MatBottomSheet` on mobile (<600px) and `mat-menu` on desktop (>=600px), consistent with Hestia's multi-device UX pattern.
</specifics>

<deferred>
## Deferred Ideas

None — discussion remained strictly within the boundaries of Phase 24.
</deferred>

---

*Phase: 24-Authentication, Onboarding & Dashboard*
*Context gathered: 2026-11-26*
