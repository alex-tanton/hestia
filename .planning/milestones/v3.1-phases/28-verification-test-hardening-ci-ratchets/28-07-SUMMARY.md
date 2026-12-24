---
phase: 28-verification-test-hardening-ci-ratchets
plan: 28-07
subsystem: e2e-testing
tags: [playwright, axe-core, angular-material, e2e, wcag, mobile, desktop]
requires:
  - phase: 28-06
    provides: "Passing monorepo CI gates, knip baseline, and Angular M3 build ratchets"
provides:
  - "Zero-exclusion WCAG 2.1 AA AxeBuilder helper scoped to .cdk-overlay-pane for open dialogs/sheets"
  - "Angular M3 Playwright support helpers (e2e/support/app.ts) targeting /auth, /onboarding, /dashboard, /lists, /settings"
  - "Sequential desktop (1280x720) and targeted mobile (390x844) Playwright configuration"
  - "7 fresh Angular M3 E2E journey specs (01-07) replacing 23 legacy React/Material Web specs"
affects:
  - e2e/playwright.config.ts
  - e2e/support/app.ts
  - e2e/support/axe.ts
  - e2e/tests/01-auth-and-onboarding.spec.ts
  - e2e/tests/02-households-and-invites.spec.ts
  - e2e/tests/03-dashboard-and-fab.spec.ts
  - e2e/tests/04-lists-scanner-and-offline.spec.ts
  - e2e/tests/05-deals-and-flyers.spec.ts
  - e2e/tests/06-meals-bills-chores-settings.spec.ts
  - e2e/tests/07-security-csp-and-rate-limits.spec.ts
actuals:
  tokens: 55638
  tasks: 3
  commits: 3
plan_head_before: 907b60734d71981b4207728f201d9fe530c1caa7
plan_head_after: 5048ddb7bc07b2d6ca375e1c46777ab9d2e009a7
tech-stack:
  added: []
  patterns:
    - "Zero-exclusion axe-core WCAG 2.1 AA audit with .cdk-overlay-pane scoping when modals/sheets are open"
    - "Targeted mobile-chromium Playwright project (testMatch: /0[2346]-.*\\.spec\\.ts/) alongside Desktop Chrome"
key-files:
  created:
    - e2e/tests/01-auth-and-onboarding.spec.ts
    - e2e/tests/02-households-and-invites.spec.ts
    - e2e/tests/03-dashboard-and-fab.spec.ts
    - e2e/tests/04-lists-scanner-and-offline.spec.ts
    - e2e/tests/05-deals-and-flyers.spec.ts
    - e2e/tests/06-meals-bills-chores-settings.spec.ts
    - e2e/tests/07-security-csp-and-rate-limits.spec.ts
  modified:
    - e2e/playwright.config.ts
    - e2e/support/app.ts
    - e2e/support/axe.ts
decisions:
  - "Removed builder.disableRules(['color-contrast']) in e2e/support/axe.ts and scoped open MatDialog/MatBottomSheet overlays to .cdk-overlay-pane"
  - "Configured mobile-chromium (390x844, hasTouch: true) with testMatch /0[2346]-.*\\.spec\\.ts/ to cover responsive shell, sheets, FAB, lists, and meals without duplicating backend-only security specs"
patterns-established:
  - "Angular Material 3 E2E helpers interact with mat-select via .cdk-overlay-pane role=option and TopBarComponent single-<h1> headings"
requirements-completed: [VERIFY-02, VERIFY-03]
duration: ~11m
completed: "2026-12-09"
status: complete
---

# Phase 28 Plan 07: Playwright E2E Overhaul & Angular M3 Journey Suite Summary

**Replaced 23 legacy React/Material Web E2E specs with 7 Angular Material 3 journey specs (`01`–`07`), zero-exclusion `axe-core` overlay auditing, and desktop/mobile Playwright viewport coverage.**

## Performance

- **Duration:** ~11 min
- **Started:** 2026-12-09T14:28:17Z
- **Completed:** 2026-12-09T14:39:37Z
- **Tasks:** 3
- **Files modified:** 10 (plus 23 legacy specs deleted)

## Accomplishments
- Deleted all 23 legacy React/Material Web E2E specs (`01-*` through `24-*`) from `e2e/tests/`.
- Updated `e2e/support/axe.ts` to remove `disableRules(['color-contrast'])` completely and scope open `MatDialog` / `MatBottomSheet` overlays via `builder.include('.cdk-overlay-pane')`.
- Updated `e2e/support/app.ts` to target Angular M3 routes (`/auth`, `/onboarding`, `/dashboard`, `/lists`, `/settings`), `TopBarComponent` single-`<h1>` hierarchy, and CDK overlay `mat-select` / `mat-menu` / `MatBottomSheet` controls.
- Configured `e2e/playwright.config.ts` with sequential `workers: 1` execution across `chromium` (`1280x720`) and targeted `mobile-chromium` (`390x844`, `testMatch: /0[2346]-.*\.spec\.ts/`).
- Authored 7 fresh Angular M3 E2E specs (`01`–`07`) covering auth & onboarding, households & invites, dashboard & FAB, shopping lists/scanner/offline sync, deals & flyers, meals/bills/chores/settings, and Caddy/CSP/rate-limit security checks.

## Task Commits

Each task was committed atomically:

1. **Task 1: Delete legacy React E2E specs & update Playwright config, app.ts, and zero-exclusion axe.ts** - `4ef6e2a` (chore)
2. **Task 2: Author fresh Angular M3 E2E specs 01–04** - `eba0f0a` (test)
3. **Task 3: Author fresh Angular M3 E2E specs 05–07** - `5048ddb` (test)

## Files Created/Modified
- `e2e/playwright.config.ts` - Sequential desktop (`1280x720`) and targeted mobile (`390x844`) Playwright projects
- `e2e/support/app.ts` - Angular M3 navigation, auth, household switcher, list switcher, and `mat-select` helpers
- `e2e/support/axe.ts` - Zero-exclusion WCAG 2.1 AA `AxeBuilder` helper with `.cdk-overlay-pane` scoping
- `e2e/tests/01-auth-and-onboarding.spec.ts` - Password sign-up, `mat-stepper` onboarding, Inbucket OTP magic link, and CLI password reset
- `e2e/tests/02-households-and-invites.spec.ts` - Household switcher (`mat-menu` / `MatBottomSheet`), invite generation/join, and member removal/departure
- `e2e/tests/03-dashboard-and-fab.spec.ts` - 2x2 dashboard grid, inline check-off Undo, responsive nav shell, and Quick Actions FAB
- `e2e/tests/04-lists-scanner-and-offline.spec.ts` - Store-grouped lists, Add Item modal, barcode scanner HUD, and idempotent offline sync
- `e2e/tests/05-deals-and-flyers.spec.ts` - Deal Search & Weekly Flyers tabs, filter chips, discount badges, flyer drill-down, and one-tap add-to-list
- `e2e/tests/06-meals-bills-chores-settings.spec.ts` - Meals planner/recipes, bills recurrence/state, offline chores, and settings Web Push toggles
- `e2e/tests/07-security-csp-and-rate-limits.spec.ts` - Caddy GoTrue refusal, strict CSP without external font CDNs, and deal refresh rate limits

## Decisions Made
- Removed `builder.disableRules(['color-contrast'])` in `e2e/support/axe.ts` and scoped open `MatDialog` / `MatBottomSheet` overlays to `.cdk-overlay-pane` so zero WCAG 2.1 AA rules are bypassed.
- Targeted `mobile-chromium` (`390x844`) to `/0[2346]-.*\.spec\.ts/` so responsive mobile shell, bottom sheets, FAB, lists, and meals run on mobile without duplicating backend-only security specs.

## Deviations from Plan
None - plan executed as written.

## Issues Encountered
- Initial Task 1 commit failed due to a stale `.git/index.lock` file and commitlint scope/length rules; cleared the stale lock and used the valid `e2e` commitlint scope.
- Prettier formatting drift in `05-deals-and-flyers.spec.ts` and `06-meals-bills-chores-settings.spec.ts` was resolved with `prettier --write` before committing Task 3.

## Verification Results
- `pnpm.cmd --filter @hestia/e2e exec tsc --noEmit`: passed (exit code 0)
- `pnpm.cmd lint` (`eslint --max-warnings=0 .`): passed (0 errors, 0 warnings)
- `pnpm.cmd format:check`: passed
- `pnpm.cmd --filter @hestia/e2e test`: 15/15 support unit tests passed

## Next Phase Readiness
- Ready for Plan 28-08 (`08-accessibility-4way-matrix.spec.ts` and final Phase 28 verification).

## Self-Check: PASSED
