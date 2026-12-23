# Project Research Summary

**Project:** Hestia — Household Management PWA  
**Domain:** Household Management PWA (Single Household)  
**Researched:** 2026-11-23  
**Confidence:** HIGH  

## Executive Summary

Milestone v3.1 rebuilds Hestia's web frontend (`apps/web`) from a clean slate using **Angular 19+** and **Google Angular Material 3 (`@angular/material`)**. The core requirement of this milestone is to achieve strict, uncompromising Material Design 3 fidelity while completely eliminating bespoke CSS stylesheets and ad-hoc HTML layout wrappers.

In the previous milestone (v3.0), the application attempted to use `@material/web` (Web Components). However, because `@material/web` only provides atom-level interactive elements (buttons, inputs) and completely lacks layout and scaffolding primitives (no Top App Bar, Navigation Bar/Rail, or Scaffolds in stable), the project was forced to write hundreds of lines of custom CSS (`layout.css`, `gap-primitives.css`, domain stylesheets) and custom layout `<div>` wrappers. This caused styling friction and fragmentation.

By switching the web frontend to **Angular Material 19+**, Hestia gains a first-party, complete Material Design 3 implementation that covers both atoms and layout structures out-of-the-box. Angular Material natively provides responsive adaptive navigation (Navigation Rail on desktop, Navigation Bar on mobile), form fields, cards, lists, bottom sheets, dialogs, snackbars, and CDK layout directives. Everything is styled through official M3 design tokens (`mat.theme`), achieving a cohesive, polished user experience with **zero bespoke CSS files**.

---

## Key Findings

### Recommended Stack

Angular 19+ with standalone components and Angular Signals provides the foundation. Server-state management and offline persistence are managed by `@tanstack/angular-query-experimental`, preserving Hestia's existing query keys, caching behavior, and offline synchronization logic.

**Core technologies:**
- **Angular 19+**: Modern standalone components, modern control flow (`@if`, `@for`), and native Signals reactivity.
- **@angular/material 19+**: Canonical Google Material Design 3 implementation for the web. Built-in M3 theming, design tokens, and components.
- **@angular/cdk 19+**: Layout primitives, `BreakpointObserver` for responsive window size classes, and accessibility overlays.
- **@tanstack/angular-query-experimental 5.60+**: Native Signals-based TanStack Query adapter for caching and background synchronization.
- **@supabase/supabase-js 2.46+**: Supabase authentication and realtime subscriptions.
- **idb-keyval 6.2+**: Offline storage for query caches and mutation queues.

### Expected Features

**Must have (table stakes):**
- **Adaptive MD3 Navigation Shell**: Top App Bar with single-h1 hierarchy and household switcher; bottom Navigation Bar on mobile (<600px), side Navigation Rail on desktop (>=600px).
- **Authentication & Onboarding**: Clean 440px M3 cards for password sign-in and passwordless magic link requests/verification.
- **Shopping Lists & Barcode Scanner**: Checkbox list rows, swipe/delete, add item sheet/dialog, and camera barcode scanner with sensory audio feedback.
- **Grocery Deals & Flyers**: Circular store flyer cards, deal search with category filter chips, and pagination.
- **Meals & Recipe Planner**: 7-day schedule board, recipe library with readiness badges, and quick food placement chips.
- **Bills & Subscriptions**: Due date tracking, autopay indicators, and recurrence setup.
- **Chores & Rotation**: Assignee chips, rotation reordering, and completion history.
- **Settings & Notifications**: Web Push toggle switches and household member invite management.

**Anti-features (strictly excluded):**
- Bespoke `.css` files and ad-hoc class names (`layout.css`, `gap-primitives.css`, etc.).
- Custom HTML layout hacks and wrapper `<div>` styling.
- External Google Fonts CDN downloads (violates PWA CSP).
- `::ng-deep` CSS rule overrides.

### Architecture Approach

The architecture adopts pure standalone components grouped by feature domains (`features/auth`, `features/dashboard`, `features/lists`, `features/deals`, `features/meals`, `features/bills`, `features/chores`, `features/settings`) under an adaptive `shell/`. Business logic and data access reside in singleton Angular services in `core/`.

Layout adaptations are managed via `@angular/cdk/layout` (`BreakpointObserver`) which converts screen size thresholds into reactive Signals, automatically choosing between mobile-friendly bottom sheets / bars and desktop-friendly dialogs / rails.

### Critical Pitfalls

1. **Leaking Bespoke CSS via `::ng-deep`**: Mitigated by strictly utilizing M3 design tokens (`--mat-sys-surface`) and Angular 19 component token override mixins (`@include mat.button-overrides(...)`) in the global `theme.scss`.
2. **Re-introducing Custom HTML Layout Wrappers**: Mitigated by composing exclusively with standard Angular Material containers (`mat-card`, `mat-list`, `mat-sidenav-container`) and CDK layout primitives.
3. **Inconsistent Responsive Ergonomics**: Mitigated by using `BreakpointObserver` in component controllers to swap between `MatBottomSheet` (<600px) and `MatDialog` (>=600px) at the service level.
4. **Offline PWA & CSP Font Failures**: Mitigated by using `MatIconRegistry.addSvgIconLiteral()` with Hestia's inline SVG Material Symbols Rounded registry.

---

## Implications for Roadmap

The implementation should proceed in structured, incremental phases:

1. **Phase 22 — Angular Material 3 Foundation & Build Setup**:
   Initialize Angular 19 standalone application in `apps/web` with pnpm workspace, configure `@angular/material` with Hestia's Warm Terracotta M3 theme, setup inline SVG `MatIconRegistry`, and establish build/dev tooling.
2. **Phase 23 — Core Services, Auth & Adaptive Shell**:
   Implement Supabase auth service, TanStack Angular Query configuration, offline IndexedDB persister, and the adaptive MD3 shell (Top App Bar, Navigation Bar <600px, Navigation Rail >=600px, persistent `MatSnackBar`).
3. **Phase 24 — Onboarding, Auth Screens & Dashboard**:
   Build Sign In, Sign Up, Magic Link verification, household setup stepper, and the responsive Dashboard summary cards and FAB.
4. **Phase 25 — Shopping Lists & Barcode Scanner**:
   Build shopping list overview, detail screen with optimistic check-off, item entry bottom sheet / dialog, and camera barcode scanner integration with Open Food Facts resolution.
5. **Phase 26 — Grocery Deals & Flyers**:
   Build circular store flyer cards, deal search with filter chips, discount badges, and deal-to-grocery-list placement.
6. **Phase 27 — Meals, Bills, Chores & Settings**:
   Build 7-day meal planner board, recipe library, bills list with recurrence, chore rotation list, and household settings with Web Push notification toggles.
7. **Phase 28 — Verification, Testing & CI Hardening**:
   Ensure all Angular component tests, Playwright E2E journeys across mobile and desktop viewports, WCAG 2.1 AA accessibility audits, Knip, and CI checks pass cleanly.

---

## Sources

- Official Angular 19 Documentation: [https://angular.dev](https://angular.dev)
- Official Angular Material 3 Documentation & Theming Guide: [https://material.angular.dev](https://material.angular.dev)
- TanStack Query Angular Adapter Guide: [https://tanstack.com/query/latest/docs/framework/angular/overview](https://tanstack.com/query/latest/docs/framework/angular/overview)
- Google Material Design 3 Web Specifications: [https://m3.material.io](https://m3.material.io)
