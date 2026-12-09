# Requirements: Hestia — Milestone v3.1 (Strict Angular Material 3 UI)

**Defined:** 2026-11-23  
**Core Value:** The application is securely reachable at `https://hestia.aberrance.app` with zero open router ports via Cloudflare Tunnel, features friction-free passwordless magic link authentication, delivers reliable mobile Web Push notifications, operates under the unified Hestia brand, provides intelligent grocery deal discovery with verified barcode scanning and flexible meal planning, and presents a calm, uncluttered Material Design 3 user experience across mobile and desktop.

## v3.1 Requirements

Requirements for Milestone v3.1 release. Each maps to roadmap phases.

### Foundation & Design System

- [x] **FND-01**: User experiences a fast, modern PWA powered by Angular 19+ standalone application architecture in `apps/web`.
- [x] **FND-02**: All visual presentation strictly adheres to official Google Material Design 3 via `@angular/material` with Hestia Warm Terracotta M3 theming and zero bespoke CSS stylesheets.
- [x] **FND-03**: All iconography is served locally via `MatIconRegistry` inline SVGs from Material Symbols Rounded without external font CDN requests.
- [x] **FND-04**: Application server state, background synchronization, and offline cache hydration are powered by `@tanstack/angular-query-experimental` with Angular Signals and `idb-keyval`.

### Adaptive Navigation & Shell

- [ ] **NAV-01**: User sees an adaptive layout that presents a bottom Navigation Bar on mobile viewports (<600px) and a side Navigation Rail on desktop/tablet viewports (>=600px) via CDK `BreakpointObserver`.
- [ ] **NAV-02**: Top App Bar (`mat-toolbar`) presents a single `<h1>` hierarchy, active household name, action icons, and household switcher dropdown menu.
- [x] **NAV-03**: User receives single-slot persistent feedback notifications via `MatSnackBar` with Undo action support.
- [ ] **NAV-04**: User sees a non-intrusive offline status banner when disconnected, indicating pending sync writes.

### Authentication & Onboarding

- [x] **AUTH-01**: User can authenticate using email and password in a centered 440px M3 surface card with floating-label `mat-form-field` inputs.
- [x] **AUTH-02**: User can sign in via passwordless magic link and enter a 6-character verification code with instant feedback.
- [x] **AUTH-03**: New user is guided through an onboarding stepper (`mat-stepper`) to create or join a household and select favorite grocery stores.

### Dashboard

- [x] **DASH-01**: User sees responsive M3 cards (`mat-card`) summarizing today's meals, urgent chores due, upcoming bills, and grocery shortcuts.
- [x] **DASH-02**: User can trigger quick actions (add item, log chore) from a prominent primary Floating Action Button (`mat-fab`).

### Shopping Lists & Barcode Scanner

- [x] **LIST-01**: User can view and manage shopping lists organized by store groups with item counts.
- [x] **LIST-02**: User can check off grocery items with optimistic checkbox state and instant `MatSnackBar` Undo option.
- [x] **LIST-03**: User can add and edit grocery items using an ergonomic modal (`MatBottomSheet` on mobile, `MatDialog` on desktop).
- [x] **LIST-04**: User can scan physical grocery item barcodes with the device camera, receiving Web Audio audio cues and instant product identification from Open Food Facts.

### Grocery Deals & Flyers

- [x] **DEAL-01**: User can browse active weekly flyers presented in elevated store cards with logos and valid date ranges.
- [x] **DEAL-02**: User can search grocery deals and filter by store and category using M3 filter chips (`mat-chip-set`).
- [x] **DEAL-03**: User can view calculated discount badges and original price comparisons on deal cards, and add deals directly to a shopping list.

### Meals, Bills, Chores & Settings

- [x] **CORE-01**: User can view a 7-day meal planner board, browse recipes in a card grid, and place custom meals onto slots with suggestion chips.
- [x] **CORE-02**: User can view scheduled bills with recurrence frequency, autopay indicators, and mark bills as paid.
- [x] **CORE-03**: User can view household chores with current assignee chips, reorder members in the rotation, and mark chores complete.
- [x] **CORE-04**: User can configure Web Push notification preferences with `mat-slide-toggle` and manage household member invites.

### Verification & Accessibility

- [x] **VERIFY-01**: All Angular components and services pass automated unit test suites with component test harnesses.
- [x] **VERIFY-02**: Playwright end-to-end test journeys pass across mobile (<600px) and desktop (>=600px) viewports with zero regressions.
- [x] **VERIFY-03**: All screens pass automated WCAG 2.1 AA accessibility audits across light and dark themes.

---

## Future Requirements

Deferred to future releases.

- **SYNC-01**: Peer-to-peer WebRTC local network synchronization for multi-device households.
- **REC-01**: Machine learning recipe recommendations based on upcoming flyer sales.

---

## Out of Scope

Explicitly excluded to protect focus and maintain architecture purity.

| Feature | Reason |
|---------|--------|
| Bespoke CSS stylesheets & ad-hoc styling classes | All visual styling must be governed strictly by Angular Material 3 components and design tokens. |
| Custom non-MD3 HTML element wrappers | Elements must adhere to standard Angular Material container semantics (`mat-card`, `mat-list`, etc.). |
| Google Fonts remote CDN loading | Violates offline-first PWA CSP; all icons use inline SVGs via `MatIconRegistry`. |
| Complex multi-tenant household schemes | Single household isolation model via PostgreSQL RLS is maintained. |
| `::ng-deep` style overrides | Violates Angular component encapsulation and leads to styling regressions across updates. |

---

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FND-01 | Phase 22 | Complete |
| FND-02 | Phase 22 | Complete |
| FND-03 | Phase 22 | Complete |
| FND-04 | Phase 22 | Complete |
| NAV-01 | Phase 23 | Pending |
| NAV-02 | Phase 23 | Pending |
| NAV-03 | Phase 23 | Complete |
| NAV-04 | Phase 23 | Pending |
| AUTH-01 | Phase 24 | Complete |
| AUTH-02 | Phase 24 | Complete |
| AUTH-03 | Phase 24 | Complete |
| DASH-01 | Phase 24 | Complete |
| DASH-02 | Phase 24 | Complete |
| LIST-01 | Phase 25 | Complete |
| LIST-02 | Phase 25 | Complete |
| LIST-03 | Phase 25 | Complete |
| LIST-04 | Phase 25 | Complete |
| DEAL-01 | Phase 26 | Complete |
| DEAL-02 | Phase 26 | Complete |
| DEAL-03 | Phase 26 | Complete |
| CORE-01 | Phase 27 | Complete |
| CORE-02 | Phase 27 | Complete |
| CORE-03 | Phase 27 | Complete |
| CORE-04 | Phase 27 | Complete |
| VERIFY-01 | Phase 28 | Complete |
| VERIFY-02 | Phase 28 | Complete |
| VERIFY-03 | Phase 28 | Complete |

**Coverage:**
- v3.1 requirements: 26 total
- Mapped to phases: 26
- Unmapped: 0 ✓

---
*Requirements defined: 2026-11-23*  
*Last updated: 2026-11-23 after v3.1 scoping*
