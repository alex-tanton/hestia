# Roadmap: Hestia

## Milestones

- ✅ **[v1.0 Hearth — Cleanup and Hardening](milestones/v1.0/ROADMAP.md)** — Phases 1-6 (shipped 2026-10-25)
- ✅ **[v2.0 Hestia — Domain Migration and Rebrand](milestones/v2.0-ROADMAP.md)** — Phases 7-11 (shipped 2026-11-02)
- ✅ **[v2.1 Grocery & Deals Intelligence](milestones/v2.1-ROADMAP.md)** — Phases 12-16 (shipped 2026-11-10)
- ✅ **[v3.0 Material Design 3 Overhaul](milestones/v3.0-ROADMAP.md)** — Phases 17-21 (shipped 2026-11-20)
- ✅ **[v3.1 Strict Angular Material 3 UI](milestones/v3.1-ROADMAP.md)** — Phases 22-28 (shipped 2026-12-23)

## Phases

<details>
<summary>✅ v1.0 Hearth — Cleanup and Hardening (Phases 1-6) — SHIPPED 2026-10-25</summary>

- [x] Phase 1: Published History & Branch Policy (5/5 plans) — completed 2026-10-24
- [x] Phase 2: Test Suite Determinism & Lint Fencing (8/8 plans) — completed 2026-10-24
- [x] Phase 3: Dead Code & Redundancy Reduction (12/12 plans) — completed 2026-10-24
- [x] Phase 4: Bug Fixes & Security Hardening (10/10 plans) — completed 2026-10-25
- [x] Phase 5: CI/CD Pipeline & Tooling Consolidation (8/8 plans) — completed 2026-10-25
- [x] Phase 6: Code Quality Gates & Ratchet Enforcement (17/17 plans) — completed 2026-10-25

</details>

<details>
<summary>✅ v2.0 Hestia — Domain Migration and Rebrand (Phases 7-11) — SHIPPED 2026-11-02</summary>

- [x] Phase 7: Planning Cleanup & Documentation Restructure (4/4 plans) — completed 2026-10-25
- [x] Phase 8: Full Rebrand to Hestia (7/7 plans) — completed 2026-10-26
- [x] Phase 9: Domain & Network Migration (Cloudflare Tunnel & Ingress) (5/5 plans) — completed 2026-11-01
- [x] Phase 10: Magic Links & Transactional Email (3/3 plans) — completed 2026-11-01
- [x] Phase 11: Web Push & Edge Hardening (4/4 plans) — completed 2026-11-02

</details>

<details>
<summary>✅ v2.1 Grocery & Deals Intelligence (Phases 12-16) — SHIPPED 2026-11-10</summary>

- [x] Phase 12: Store & Deal Image Delivery (2/2 plans) — completed 2026-11-09
- [x] Phase 13: Deal Pricing Engine & Ingestion Performance (3/3 plans) — completed 2026-11-09
- [x] Phase 14: Barcode Scanning & Grocery List Integration (3/3 plans) — completed 2026-11-10
- [x] Phase 15: Flexible Meal Planning (Custom Items & Recipes) (2/2 plans) — completed 2026-11-10
- [x] Phase 16: Verification & Real-World Test Hardening (3/3 plans) — completed 2026-11-10

</details>

<details>
<summary>✅ v3.0 Material Design 3 Overhaul (Phases 17-21) — SHIPPED 2026-11-20</summary>

- [x] Phase 17: MD3 Foundation, Token Pipeline & UI Primitives (15/15 plans) — completed 2026-11-14
- [x] Phase 18: Adaptive MD3 Navigation Shell & Route Chrome (3/3 plans) — completed 2026-11-14
- [x] Phase 19: Entry, Dashboard & Grocery Ecosystem Screens (5/5 plans) — completed 2026-11-15
- [x] Phase 20: Meals, Bills, Chores & Settings Screens (4/4 plans) — completed 2026-11-15
- [x] Phase 21: Legacy Stack Cleanup & Full Verification (4/4 plans) — completed 2026-11-20

</details>

### v3.1 Strict Angular Material 3 UI (Phases 22-28)

- [x] **Phase 22: Angular 19 & Material Design 3 Foundation** (completed 2026-11-24)
  - Goal: Initialize Angular 19+ standalone application architecture in `apps/web`, configure `@angular/material` with Hestia Warm Terracotta M3 theming and design tokens (zero bespoke CSS), register inline SVG Material Symbols via `MatIconRegistry`, and establish `@tanstack/angular-query-experimental` with IDB cache.
  - Requirements: FND-01, FND-02, FND-03, FND-04
  - Plans: 4 plans
  - Success Criteria:
    1. `apps/web` builds and runs cleanly with zero Tailwind and zero bespoke CSS files.
    2. `@angular/material` M3 tokens and palettes are loaded globally with correct light/dark theme variables.
    3. Inline SVG Material Symbols render via `<mat-icon>` without external font CDN network requests.
    4. QueryClient hydrates and persists query cache with `idb-keyval` and provides native Signal hooks.

- [x] **Phase 23: Core Services, Auth & Adaptive Shell** (completed 2026-11-25)
  - Goal: Build singleton Angular core services (Supabase auth, API client, offline queue) and the adaptive MD3 layout shell with responsive navigation and feedback.
  - Requirements: NAV-01, NAV-02, NAV-03, NAV-04
  - Plans: 3 plans
  - Plans:
    - [x] 23-01-PLAN.md — End-to-end core architecture tracer slice and feedback / offline services (completed 2026-11-24)
    - [x] 23-02-PLAN.md — Supabase auth service, session boot lifecycle, and API client (completed 2026-11-25)
    - [x] 23-03-PLAN.md — Adaptive MD3 layout shell, Top App Bar chrome, and visual confirmation gate (completed 2026-11-25)
  - Success Criteria:
    1. `BreakpointObserver` automatically adapts layout between mobile bottom Navigation Bar (<600px) and desktop Navigation Rail (>=600px).
    2. Top App Bar displays single-`<h1>` title, action buttons, and active household switcher menu.
    3. `MatSnackBar` single-slot FIFO queue handles success, error, and Undo action toasts reliably.
    4. Offline banner surfaces when connectivity is lost, indicating queued writes.

- [x] **Phase 24: Authentication, Onboarding & Dashboard** (completed 2026-11-26)
  - Goal: Implement user authentication screens (password, magic link request and 6-character code verification), onboarding stepper, and the responsive Dashboard summary.
  - Requirements: AUTH-01, AUTH-02, AUTH-03, DASH-01, DASH-02
  - Plans: 3 plans
  - Success Criteria:
    1. Centered 440px M3 surface card enables password and passwordless magic link sign-in.
    2. Onboarding stepper guides household creation/joining and favorite store selection.
    3. Dashboard renders responsive summary cards for today's meals, urgent chores, upcoming bills, and list shortcuts.
    4. Primary FAB provides quick actions on the Dashboard.

- [x] **Phase 25: Shopping Lists & Barcode Scanner**
  - Goal: Build the shopping list ecosystem with optimistic check-off, item entry sheet/dialog, and device camera barcode scanner integration.
  - Requirements: LIST-01, LIST-02, LIST-03, LIST-04
  - Success Criteria:
    1. Shopping lists display items grouped by store with real-time/optimistic checkbox check-off and Undo toast.
    2. Add/Edit Item modal opens as `MatBottomSheet` on mobile (<600px) and `MatDialog` on desktop (>=600px).
    3. Camera barcode scanner opens full-screen dialog, captures EAN/UPC barcodes, plays Web Audio feedback, and populates item details from Open Food Facts proxy.

- [x] **Phase 26: Grocery Deals & Flyers**
  - Goal: Build grocery deal discovery with store flyer cards, filter chips, discount badges, and one-tap list addition.
  - Requirements: DEAL-01, DEAL-02, DEAL-03
  - Plans: 3 plans
  - Success Criteria:
    1. Weekly flyers render in elevated store cards with circular logos and active date ranges.
    2. Deal search filters items by store and category using M3 filter chips (`mat-chip-set`).
    3. Deal cards display computed discount badges, strike-through original prices, and add directly to grocery lists.

- [x] **Phase 27: Meals, Bills, Chores & Household Settings** (completed 2026-12-03)
  - Goal: Build the remaining core household management screens (7-day meal planner, bills & recurrence, chores & rotation, household settings & push toggles).
  - Requirements: CORE-01, CORE-02, CORE-03, CORE-04
  - Success Criteria:
    1. 7-day meal planner displays slots, recipe card grid, and quick placement suggestion chips.
    2. Bills list shows recurrence frequency, autopay status, and records payments.
    3. Chores list displays assignee chips, rotation drag-and-drop reordering, and completion toggle.
    4. Household settings page allows toggling Web Push notification preferences (`mat-slide-toggle`) and copying member invite links.

- [x] **Phase 28: Verification, Test Hardening & CI Ratchets** (completed 2026-12-22)
  - Goal: Harden the new Angular Material 3 frontend with full unit test coverage using component test harnesses, end-to-end Playwright journeys, and WCAG 2.1 AA accessibility audits.
  - Requirements: VERIFY-01, VERIFY-02, VERIFY-03
  - Success Criteria:
    1. All Angular unit and component harness tests pass with zero regressions.
    2. Playwright E2E suites pass across mobile and desktop viewports covering all critical journeys.
    3. Automated accessibility audits confirm 100% WCAG 2.1 AA compliance across light and dark themes.
    4. Monorepo CI gates (typecheck, lint, test, build) pass cleanly.

## Phase Details

### Phase 22: Angular 19 & Material Design 3 Foundation

**Goal**: Initialize Angular 19+ standalone application architecture in `apps/web`, configure `@angular/material` with Hestia Warm Terracotta M3 theming and design tokens (zero bespoke CSS), register inline SVG Material Symbols via `MatIconRegistry`, and establish `@tanstack/angular-query-experimental` with IDB cache.
**Requirements**: FND-01, FND-02, FND-03, FND-04
**Success Criteria** (what must be TRUE):
  1. `apps/web` builds and runs cleanly with zero Tailwind and zero bespoke CSS files.
  2. `@angular/material` M3 tokens and palettes are loaded globally with correct light/dark theme variables.
  3. Inline SVG Material Symbols render via `<mat-icon>` without external font CDN network requests.
  4. QueryClient hydrates and persists query cache with `idb-keyval` and provides native Signal hooks.

**Plans:** 4/4 plans complete

Plans:
**Wave 1**
- [x] 22-01-PLAN.md — Angular 19 Standalone Scaffold, Vitest Testing & End-to-End Tracer Slice (`FND-01`)

**Wave 2** *(blocked on Wave 1)*
- [x] 22-02-PLAN.md — Warm Terracotta M3 Theming Pipeline, Dark Mode & Visual Confirmation Gate (`FND-02`)

**Wave 3** *(blocked on Wave 2)*
- [x] 22-03-PLAN.md — Material Symbols Rounded Inline SVG Registry & PWA Service Worker (`FND-01`, `FND-03`)
- [x] 22-04-PLAN.md — TanStack Angular Query with IndexedDB Persistence & Reactive Domain Services (`FND-04`)

**UI hint**: yes

### Phase 23: Core Services, Auth & Adaptive Shell

**Goal**: Build singleton Angular core services (Supabase auth, API client, offline queue) and the adaptive MD3 layout shell with responsive navigation and feedback.
**Depends on**: Phase 22
**Requirements**: NAV-01, NAV-02, NAV-03, NAV-04
**Success Criteria** (what must be TRUE):
  1. `BreakpointObserver` automatically adapts layout between mobile bottom Navigation Bar (<600px) and desktop Navigation Rail (>=600px).
  2. Top App Bar displays single-`<h1>` title, action buttons, and active household switcher menu.
  3. `MatSnackBar` single-slot FIFO queue handles success, error, and Undo action toasts reliably.
  4. Offline banner surfaces when connectivity is lost, indicating queued writes.

Plans:
- [x] 23-01-PLAN.md — Core Services, Auth Guard & Adaptive Shell Tracer Slice (`NAV-03`, `NAV-04`)
- [x] 23-02-PLAN.md — Adaptive Shell, Top Bar, Navigation & Household Switcher (`NAV-01`, `NAV-02`)
- [x] 23-03-PLAN.md — Offline Banner, Full Navigation Integration & Shell Verification (`NAV-04`)

**UI hint**: yes

### Phase 24: Authentication, Onboarding & Dashboard

**Goal**: Implement user authentication screens (password, magic link request and 6-character code verification), onboarding stepper, and the responsive Dashboard summary.
**Depends on**: Phase 23
**Requirements**: AUTH-01, AUTH-02, AUTH-03, DASH-01, DASH-02
**Success Criteria** (what must be TRUE):
  1. Centered 440px M3 surface card enables password and passwordless magic link sign-in.
  2. Onboarding stepper guides household creation/joining and favorite store selection.
  3. Dashboard renders responsive summary cards for today's meals, urgent chores, upcoming bills, and list shortcuts.
  4. Primary FAB provides quick actions on the Dashboard.

**Plans:** 3/3 plans complete

Plans:
**Wave 1**
- [x] 24-01-PLAN.md — Authentication flow, password credentials, and magic link OTP verification (`AUTH-01`, `AUTH-02`)

**Wave 2** *(blocked on Wave 1)*
- [x] 24-02-PLAN.md — Isolated onboarding stepper flow, household setup, and store selection (`AUTH-03`)

**Wave 3** *(blocked on Wave 2)*
- [x] 24-03-PLAN.md — Responsive 2x2 dashboard grid, inline mutations, primary FAB menu, and visual confirmation gate (`DASH-01`, `DASH-02`)

**UI hint**: yes

### Phase 25: Shopping Lists & Barcode Scanner

**Goal**: Build the shopping list ecosystem with optimistic check-off, item entry sheet/dialog, and device camera barcode scanner integration.
**Depends on**: Phase 24
**Requirements**: LIST-01, LIST-02, LIST-03, LIST-04
**Success Criteria** (what must be TRUE):
  1. Shopping lists display items grouped by store with real-time/optimistic checkbox check-off and Undo toast.
  2. Add/Edit Item modal opens as `MatBottomSheet` on mobile (<600px) and `MatDialog` on desktop (>=600px).
  3. Camera barcode scanner opens full-screen dialog, captures EAN/UPC barcodes, plays Web Audio feedback, and populates item details from Open Food Facts proxy.

**Plans:** 3/3 plans complete

Plans:
**Wave 1**
- [x] 25-01-PLAN.md — Shopping list domain, store grouping, in-place check-off, Undo snackbar, CDK drag-drop aisle reordering, responsive switcher & empty state card (`LIST-01`, `LIST-02`) (completed 2026-11-26)

**Wave 2** *(blocked on Wave 1)*
- [x] 25-02-PLAN.md — Responsive Add/Edit Item modal, bottom-right FAB, 2-field fast entry form with store choice chips, collapsible More options & item mutations (`LIST-03`) (completed 2026-11-26)

**Wave 3** *(blocked on Wave 2)*
- [x] 25-03-PLAN.md — Full-screen dark camera Barcode Scanner HUD, Web Audio chime & haptics, Open Food Facts proxy lookup, mode toggle & Visual Confirmation Gate (`LIST-04`) (completed 2026-11-26)

**UI hint**: yes

### Phase 26: Grocery Deals & Flyers

**Goal**: Build grocery deal discovery with store flyer cards, filter chips, discount badges, and one-tap list addition.
**Depends on**: Phase 25
**Requirements**: DEAL-01, DEAL-02, DEAL-03
**Success Criteria** (what must be TRUE):
  1. Weekly flyers render in elevated store cards with circular logos and active date ranges.
  2. Deal search filters items by store and category using M3 filter chips (`mat-chip-set`).
  3. Deal cards display computed discount badges, strike-through original prices, and add directly to grocery lists.

**Plans:** 3/3 plans complete

Plans:
**Wave 1**
- [x] 26-01-PLAN.md — Domain service foundation, route wiring, deals Primary Tabs hub & postal code guidance (`DEAL-01`, `DEAL-02`, `DEAL-03`) (completed 2026-11-27)

**Wave 2** *(blocked on Wave 1)*
- [x] 26-02-PLAN.md — Weekly store flyers catalog, elevated store cards & dedicated flyer drill-down (`DEAL-01`) (completed 2026-11-27)

**Wave 3** *(blocked on Wave 2)*
- [x] 26-03-PLAN.md — Deal search, pricing & discount badges, one-tap add/toggle with Undo toast & Visual Confirmation Gate (`DEAL-02`, `DEAL-03`) (completed 2026-11-27)

**UI hint**: yes

### Phase 27: Meals, Bills, Chores & Household Settings

**Goal**: Build the remaining core household management screens (7-day meal planner, bills & recurrence, chores & rotation, household settings & push toggles).
**Depends on**: Phase 26
**Requirements**: CORE-01, CORE-02, CORE-03, CORE-04
**Success Criteria** (what must be TRUE):
  1. 7-day meal planner displays slots, recipe card grid, and quick placement suggestion chips.
  2. Bills list shows recurrence frequency, autopay status, and records payments.
  3. Chores list displays assignee chips, rotation drag-and-drop reordering, and completion toggle.
  4. Household settings page allows toggling Web Push notification preferences (`mat-slide-toggle`) and copying member invite links.

**Plans:** 5/5 plans complete

Plans:
- [x] 27-05-PLAN.md

**Wave 1**
- [x] 27-01-PLAN.md — Meals & Recipes: 7-day planner board/agenda, tabbed placement modal, recipe browser & ingredient export (`CORE-01`)

**Wave 2** *(blocked on Wave 1)*
- [x] 27-02-PLAN.md — Bills & Subscriptions: spend summary hero card, grouped sections, 1-tap mark paid with Undo & /bills/:id history (`CORE-02`)

**Wave 3** *(blocked on Wave 2)*
- [x] 27-03-PLAN.md — Chores, Rotations & Errands: primary tabs, time-grouped sections, completion checkbox with next-assignee Undo & CDK rotation editor (`CORE-03`)

**Wave 4** *(blocked on Wave 3)*
- [x] 27-04-PLAN.md — Household Settings, Push Notifications, Hub Launcher Grid & Visual Confirmation Gate (`CORE-04`)

**UI hint**: yes

### Phase 28: Verification, Test Hardening & CI Ratchets

**Goal**: Harden the new Angular Material 3 frontend with full unit test coverage using component test harnesses, end-to-end Playwright journeys, and WCAG 2.1 AA accessibility audits.
**Depends on**: Phase 27
**Requirements**: VERIFY-01, VERIFY-02, VERIFY-03
**Success Criteria** (what must be TRUE):
  1. All Angular unit and component harness tests pass with zero regressions.
  2. Playwright E2E suites pass across mobile and desktop viewports covering all critical journeys.
  3. Automated accessibility audits confirm 100% WCAG 2.1 AA compliance across light and dark themes.
  4. Monorepo CI gates (typecheck, lint, test, build) pass cleanly.

**Plans:** 8/8 plans complete

Plans:
**Wave 1**
- [x] 28-01-PLAN.md — Unit test hardening tracer, shared mocks, console.error/NG0* guard & Shell/TopBar/Core Material harnesses (`VERIFY-01`)

**Wave 2** *(blocked on Wave 1)*
- [x] 28-02-PLAN.md — QueryPersister, Auth, Onboarding, Dashboard & Hub Material harnesses (`VERIFY-01`)
- [x] 28-03-PLAN.md — Lists, Barcode Scanner & Meals Material harnesses (`VERIFY-01`)
- [x] 28-04-PLAN.md — Deals & Flyers Material harnesses (`VERIFY-01`)
- [x] 28-05-PLAN.md — Bills, Chores & Settings Material harnesses (`VERIFY-01`)

**Wave 3** *(blocked on Wave 2)*
- [x] 28-06-PLAN.md — 85/80/80/85 coverage closure, Knip & Angular M3 build ratchets (`VERIFY-01`)

**Wave 4** *(blocked on Wave 3)*
- [x] 28-07-PLAN.md — Playwright E2E infrastructure overhaul, legacy spec cleanup & fresh Angular M3 user/security journeys (`VERIFY-02`, `VERIFY-03`)

**Wave 5** *(blocked on Wave 4)*
- [x] 28-08-PLAN.md — 4-way WCAG 2.1 AA accessibility matrix, Settings h1 fix & full E2E + CI gate verification (`VERIFY-02`, `VERIFY-03`)

**UI hint**: yes
