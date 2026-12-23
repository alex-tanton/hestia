---
phase: 31-angular-21-verification-e2e-ci-ratchets
plan: 02
subsystem: e2e
tags: [angular-21, playwright, wcag-2.1-aa, axe-core, theme-toggle, nav-badges, mobile]
requires:
  - phase: 31-angular-21-verification-e2e-ci-ratchets
    plan: 01
    provides: Verified Angular 21 unit coverage (85/80/80/85) and green monorepo CI ratchets
provides:
  - Desktop and mobile E2E coverage for Settings Appearance theme toggle persistence (POL-01)
  - Desktop and mobile E2E coverage for live ShellComponent MatBadge rendering and household-switch reset (POL-02)
  - Full 33-test Playwright E2E pass including 4-way zero-exclusion WCAG 2.1 AA matrix on Angular 21 (VER-02)
affects:
  - e2e-verification
tech-stack:
  added: []
  patterns:
    - "disableAnimations() uses 1ms instead of 0s so Chromium still emits animationend for Angular Material 21 overlay exits"
key-files:
  created:
    - .planning/phases/31-angular-21-verification-e2e-ci-ratchets/31-02-SUMMARY.md
  modified:
    - e2e/tests/06-meals-bills-chores-settings.spec.ts
    - e2e/support/axe.ts
    - e2e/tests/04-lists-scanner-and-offline.spec.ts
key-decisions:
  - "Changed disableAnimations() in e2e/support/axe.ts from 0s to 1ms so Angular Material 21 MatBottomSheetContainer.exit() reliably receives animationend in Chromium."
  - "Verified optimistic offline item visibility and settled the service-worker 504 response while offline in 04-lists-scanner-and-offline.spec.ts before reconnecting."
requirements-completed:
  - VER-02
status: complete
completed: 2026-12-23
---

# Phase 31 Plan 02: Playwright E2E & 4-Way WCAG 2.1 AA Matrix Summary

**Extended `06-meals-bills-chores-settings.spec.ts` with Settings Appearance theme toggle persistence and live `ShellComponent` nav badge assertions, resolved two test-harness timing issues discovered on Angular 21, and passed all 33 Playwright E2E tests (desktop + mobile) with zero WCAG 2.1 AA violations and zero axe-core exclusions.**

## Task 1: Extended `06-meals-bills-chores-settings.spec.ts` (VER-02)

Committed in `9960431`:
- Added `settings appearance theme toggle updates html.dark-theme and persists across reload` verifying 6 Settings cards, `card-appearance`, `appearance-toggle-group` Dark/Light/System transitions, immediate `html.dark-theme` and `localStorage['hestia-theme']` updates, reload persistence, zero-exclusion dark-mode axe check, and restoration to `'auto'`.
- Added `shell navigation renders live MatBadge counts and hides them on empty household` verifying live `Lists`/`Hub` `MatBadge` positive integer counts inside `nav.nav-rail` (desktop) and `nav.bottom-nav-bar` (mobile), zero-exclusion axe check, and `.mat-badge-hidden` reset on switching to `Empty House` when available.
- Passed `pnpm --filter @hestia/e2e typecheck`, `eslint --max-warnings=0`, and `prettier --check`.

## Task 2: Full Playwright E2E Suite & 4-Way WCAG 2.1 AA Matrix (VER-02)

Command: `pnpm test:e2e` (`retries: 0`, `workers: 1`, full Docker Compose stack behind Caddy via WSL `Ubuntu-24.04` Docker `29.8.1`) — **PASS: 33 passed (7.2m)**

- **`chromium` (1280×720):** 21/21 passed
  - `01-auth-and-onboarding.spec.ts`: 3/3 passed
  - `02-households-and-invites.spec.ts`: 3/3 passed
  - `03-dashboard-and-fab.spec.ts`: 1/1 passed (`5.5s`)
  - `04-lists-scanner-and-offline.spec.ts`: 2/2 passed (`7.0s`, `32.6s`)
  - `05-deals-and-flyers.spec.ts`: 1/1 passed (`4.3s`)
  - `06-meals-bills-chores-settings.spec.ts`: 6/6 passed (including Appearance toggle `5.3s` & live `MatBadge` `3.1s`)
  - `07-security-csp-and-rate-limits.spec.ts`: 3/3 passed
  - `08-accessibility-4way-matrix.spec.ts`: 2/2 passed (`58.1s` 4-way matrix across all 10 routes × Light/Dark × Desktop/Mobile, `12.0s` overlays/focus traps/Escape/offline/reduced-motion)
- **`mobile-chromium` (390×844 touch):** 12/12 passed
  - `02-households-and-invites.spec.ts`: 3/3 passed
  - `03-dashboard-and-fab.spec.ts`: 1/1 passed (`4.2s`)
  - `04-lists-scanner-and-offline.spec.ts`: 2/2 passed (`5.7s`, `33.5s`)
  - `06-meals-bills-chores-settings.spec.ts`: 6/6 passed (including Appearance toggle `3.4s` & live `MatBadge` `2.6s`)

## Deviations from Plan (Root-Cause Fixes)

1. **`e2e/support/axe.ts` (`disableAnimations`):** Run 1 passed 32/33; `[mobile-chromium] 03-dashboard-and-fab.spec.ts` hung after `Escape` on `MatBottomSheet`. Trace inspection showed `mat-bottom-sheet-container` entered `.mat-bottom-sheet-container-exit` (`mat-exit=""`), but because `disableAnimations()` injected `animation-duration: 0s !important`, Chromium skipped/dropped the `animationend` event Angular Material 21's `MatBottomSheetContainer` listens for to detach the overlay. Changed `0s` to `1ms` so animations still settle instantaneously while reliably firing `animationend`.
2. **`e2e/tests/04-lists-scanner-and-offline.spec.ts`:** Run 2 passed 32/33 (`03` mobile passed in `3.7s`); `[chromium] 04` hit a reconnect race where `context.setOffline(false)` ran just as the offline service worker returned synthetic `504 Gateway Timeout`, causing `lists.service.ts` to roll back the optimistic `Offline Almond Butter` entry because `navigator.onLine` had already flipped back to `true`. Added an offline visibility assertion and a `250ms` settle wait while still offline before reconnecting.

## Threat Register Status

- **T-31-03** (`ShellComponent` live `MatBadge` isolation): Verified in `06-meals-bills-chores-settings.spec.ts` on desktop and mobile.
- **T-31-04** (`ThemeService` `localStorage['hestia-theme']`): Verified canonical `'auto' | 'light' | 'dark'` toggling and restoration to `'auto'`.
- **T-31-05** (Dark-mode contrast on `MatButtonToggleGroup` & `MatBadge`): Verified zero WCAG 2.1 AA violations with zero axe-core exclusions across Light/Dark × Desktop/Mobile.
- **T-31-SC** (Supply chain): Satisfied — zero packages added or modified.

## Self-Check: PASSED

- Zero axe-core rule exclusions remain in `e2e/support/axe.ts`.
- All 33 Playwright E2E tests pass with `retries: 0`.
