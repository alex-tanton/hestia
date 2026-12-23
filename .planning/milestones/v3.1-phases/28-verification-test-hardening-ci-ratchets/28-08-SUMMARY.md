---
phase: 28-verification-test-hardening-ci-ratchets
plan: 08
subsystem: accessibility-and-ci
tags: [playwright, axe-core, wcag, angular-material, ci, e2e, coverage]
requires:
  - phase: 28-07
    provides: "Angular M3 E2E journey specs (01-07), zero-exclusion axe.ts, and desktop/mobile Playwright projects"
provides:
  - "4-way (Light/Dark x Mobile/Desktop) WCAG 2.1 AA, single-h1, overlay focus-trap, offline, empty, and reduced-motion E2E audit suite (08-accessibility-4way-matrix.spec.ts)"
  - "Single-h1 hierarchy across all Angular views (Settings, Chores, Deals, FlyerDetail demoted to h2)"
  - "Build-time __HESTIA_PUBLIC_*__ env injection via apps/web/scripts/build.mjs and readClientConfig()"
  - "Async Supabase session guard (authGuard + AuthService.waitUntilInitialized) and ActiveHouseholdService /api/users/me hydration"
  - "Full passing monorepo CI gate (lint, format, typecheck, coverage, unit/integration, build, knip, jscpd, hygiene, and 29/29 Playwright E2E tests)"
affects:
  - e2e/tests/08-accessibility-4way-matrix.spec.ts
  - apps/web/src/app/core/auth/auth.guard.ts
  - apps/web/src/app/core/auth/auth.service.ts
  - apps/web/src/app/core/household/active-household.service.ts
  - apps/web/src/app/core/config/config.ts
  - apps/web/scripts/build.mjs
actuals:
  tokens: 21207
  tasks: 3
  commits: 5
plan_head_before: 489f8bd1d44b2218612647d2604432013527da5e
plan_head_after: 36fbe742cba97e581dbb134a9670da596c7183b7
tech-stack:
  added: []
  patterns:
    - "Angular build-time --define injection via apps/web/scripts/build.mjs for HESTIA_PUBLIC_* environment variables"
    - "Promise-based AuthService.waitUntilInitialized() in authGuard to await dynamic @supabase/supabase-js hydration on reload"
    - "ActiveHouseholdService.hydrateFromServer() syncing /api/users/me memberships and activeHouseholdId into TopBarComponent and HouseholdSwitcherSheetComponent"
key-files:
  created:
    - e2e/tests/08-accessibility-4way-matrix.spec.ts
    - apps/web/scripts/build.mjs
  modified:
    - apps/web/package.json
    - apps/web/src/app/core/config/config.ts
    - apps/web/src/app/core/config/config.spec.ts
    - apps/web/src/app/core/auth/auth.guard.ts
    - apps/web/src/app/core/auth/auth.guard.spec.ts
    - apps/web/src/app/core/auth/auth.service.ts
    - apps/web/src/app/core/auth/auth.service.spec.ts
    - apps/web/src/app/core/household/active-household.service.ts
    - apps/web/src/app/core/household/active-household.service.spec.ts
    - apps/web/src/app/features/auth/auth.component.ts
    - apps/web/src/app/features/auth/auth.component.spec.ts
    - apps/web/src/app/features/onboarding/onboarding.component.ts
    - apps/web/src/app/features/settings/settings.component.ts
    - apps/web/src/app/features/settings/settings.component.spec.ts
    - apps/web/src/app/features/settings/components/push-preferences.component.ts
    - apps/web/src/app/features/chores/chores.component.ts
    - apps/web/src/app/features/chores/components/chore-list-row.component.ts
    - apps/web/src/app/features/chores/components/errands-list.component.ts
    - apps/web/src/app/features/dashboard/dashboard.component.ts
    - apps/web/src/app/features/deals/deals.component.ts
    - apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.ts
    - apps/web/src/app/features/deals/components/deal-search.component.ts
    - apps/web/src/app/features/deals/components/flyers-catalog.component.ts
    - apps/web/src/app/features/deals/dialogs/deal-filter-dialog.component.ts
    - apps/web/src/app/features/lists/components/list-item-row.component.ts
    - apps/web/src/app/features/lists/item-form/item-form.component.ts
    - apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.ts
    - apps/web/src/app/features/lists/services/lists.service.ts
    - apps/web/src/app/features/meals/components/meal-placement-dialog.component.ts
    - apps/web/src/app/features/meals/components/meal-planner-board.component.ts
    - apps/web/src/app/features/meals/components/recipe-browser.component.ts
    - apps/web/src/app/shell/shell.component.ts
    - apps/web/src/app/shell/shell.component.spec.ts
    - apps/web/src/app/shell/top-bar/top-bar.component.ts
    - apps/web/src/app/shell/top-bar/top-bar.component.spec.ts
    - apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts
    - apps/web/src/app/shell/top-bar/household-switcher-sheet.component.spec.ts
    - e2e/tests/01-auth-and-onboarding.spec.ts
    - e2e/tests/02-households-and-invites.spec.ts
    - e2e/tests/03-dashboard-and-fab.spec.ts
    - e2e/tests/04-lists-scanner-and-offline.spec.ts
    - e2e/tests/05-deals-and-flyers.spec.ts
    - e2e/tests/06-meals-bills-chores-settings.spec.ts
    - e2e/tests/07-security-csp-and-rate-limits.spec.ts
    - e2e/support/inbucket.ts
    - scripts/knip-production-baseline.txt
decisions:
  - "Demoted duplicate body <h1> elements in SettingsComponent, ChoresComponent, DealsComponent, and FlyerDetailComponent to <h2> so TopBarComponent owns the sole <h1> on every route"
  - "Replaced <mat-chip-set> with <mat-chip-listbox> for all <mat-chip-option> groups and forwarded [aria-label] (instead of [attr.aria-label]) on <mat-checkbox> to satisfy WCAG 2.1 AA with zero axe-core exclusions"
  - "Moved OnboardingComponent MatStepper role='tablist' to .mat-horizontal-stepper-header-container, placed spinner outside button, and removed opacity reduction on MealPlannerBoardComponent empty-slot prompt"
  - "Added apps/web/scripts/build.mjs to pass --define=__HESTIA_PUBLIC_*__ to ng build for Docker/Caddy E2E builds"
  - "Pruned 3 obsolete e2e/support/{bills,logs,push}.ts files, unused extractConfirmationUrl export, and stale Membership row in knip-production-baseline.txt (now 68 rows)"
patterns-established:
  - "Always use [aria-label] input (not [attr.aria-label]) on Angular Material mat-checkbox when no visible label text is projected"
  - "Always wrap <mat-chip-option> inside <mat-chip-listbox> rather than <mat-chip-set>"
requirements-completed: [VERIFY-02, VERIFY-03]
duration: ~1h 15m
completed: "2026-12-23"
status: complete
---

# Phase 28 Plan 08: 4-Way WCAG 2.1 AA Matrix & Final Verification Summary

**Authored and passed the 4-way (`Light/Dark × Mobile/Desktop`) WCAG 2.1 AA accessibility matrix across all 10 routes with zero `axe-core` rule exclusions, remediated real Angular M3 accessibility, auth-guard, and household-hydration defects, and verified all 29 Playwright E2E tests plus all 10 monorepo CI gates green.**

## Performance

- **Duration:** ~1h 15m (resumed after interrupted initial run)
- **Completed:** 2026-12-23T02:14:16Z
- **Tasks:** 3
- **Files modified:** 51 (including 3 obsolete `e2e/support` files removed)

## Accomplishments
- Demoted duplicate body `<h1>` headings to `<h2>` in `SettingsComponent`, `ChoresComponent`, `DealsComponent`, and `FlyerDetailComponent` so `TopBarComponent` strictly owns the single `<h1>` on every authenticated route.
- Created `e2e/tests/08-accessibility-4way-matrix.spec.ts` auditing all 10 routes (`/auth`, `/onboarding`, `/dashboard`, `/lists`, `/deals`, `/meals`, `/bills`, `/chores`, `/hub`, `/settings`) across `Light/Dark` (`colorScheme` + `hestia-theme` / `html.dark-theme`) × `Mobile (390x844) / Desktop (1280x720)` with single-`<h1>`, zero skipped heading levels, `.cdk-overlay-pane` focus trapping (`Tab` + `Escape`) for `MatDialog`/`MatBottomSheet`/`MatMenu`/`MatSnackBar`, empty state, offline banner, and `reduced-motion` + `forced-colors` media emulation.
- Fixed real application defects surfaced during live Docker E2E verification:
  - Added `apps/web/scripts/build.mjs` + `readClientConfig()` `__HESTIA_PUBLIC_*__` build-time defines so `ng build` receives `HESTIA_PUBLIC_MAGIC_LINK_ENABLED`, `HESTIA_PUBLIC_SUPABASE_ANON_KEY`, and `HESTIA_PUBLIC_VAPID_KEY`.
  - Fixed `authGuard` + `AuthService.waitUntilInitialized()` to await dynamic `@supabase/supabase-js` hydration on page reload instead of redirecting prematurely to `/auth`.
  - Added `ActiveHouseholdService.hydrateFromServer()` and `selectHousehold()` backed by `/api/users/me` and `/api/users/me/active-household`, and wired multi-household switching into `TopBarComponent` and `HouseholdSwitcherSheetComponent`.
  - Fixed `ListsService.resolveActiveListId()` to set `_activeListId` when hydrating from IndexedDB.
  - Remediated all `axe-core` violations with zero rule exclusions: `<mat-chip-set>` -> `<mat-chip-listbox>` across 7 components, `[attr.aria-label]` -> `[aria-label]` on `<mat-checkbox>` across 4 components, `MatStepper` `role="region"`/`tablist` placement and sibling spinner in `OnboardingComponent`, `role="list"` on `PushPreferencesComponent`, 4.5:1 contrast on `.empty-slot-prompt` in `MealPlannerBoardComponent` and `.manual-tab-btn` in `BarcodeScannerDialogComponent`.
- Pruned obsolete `e2e/support/{bills,logs,push}.ts`, unused `extractConfirmationUrl`, and stale `Membership` row from `scripts/knip-production-baseline.txt` (`68` rows).
- Executed and passed the full monorepo CI gate (`lint`, `format:check`, `typecheck`, `test:coverage`, `test`, `build`, `knip`, `check-knip-baseline`, `jscpd`, `check-repo-hygiene`) and full `pnpm test:e2e` (29/29 tests across `chromium` and `mobile-chromium` with 0 retries).

## Task Commits

1. **Task 1: Fix SettingsComponent duplicate h1 & author 4-way WCAG 2.1 AA matrix spec** - `16504da` (test)
2. **Task 2: Resolve WCAG 2.1 AA, auth hydration, build-define, and single-h1 issues** - `2535a7e` (fix)
3. **Task 2b: Add coverage tests and prune knip baseline** - `ebccb50` (test)
4. **Task 3: Align Angular M3 E2E selectors and pass full 29-test suite** - `b87772d` (test)
5. **Task 3b: Place OnboardingComponent spinner outside button for a11y & harness compatibility** - `36fbe74` (fix)

## Files Created/Modified
- `e2e/tests/08-accessibility-4way-matrix.spec.ts` - 4-way WCAG 2.1 AA matrix, heading hierarchy, overlay focus-trap, offline, empty, and reduced-motion/forced-colors E2E suite
- `apps/web/scripts/build.mjs` - Passes `--define=__HESTIA_PUBLIC_*__` to `ng build`
- `apps/web/src/app/core/auth/auth.guard.ts`, `auth.service.ts` - Awaits async Supabase session hydration on reload
- `apps/web/src/app/core/household/active-household.service.ts` - Hydrates `/api/users/me` memberships and active household
- `apps/web/src/app/features/lists/services/lists.service.ts` - Sets `_activeListId` when resolving persisted list ID from IndexedDB
- `apps/web/src/app/features/*` & `apps/web/src/app/shell/*` - WCAG 2.1 AA remediations (`mat-chip-listbox`, `mat-checkbox` `[aria-label]`, `MatStepper` ARIA roles, `<h2>` heading demotions, contrast fixes)
- `e2e/tests/01-*` through `07-*` - Aligned selectors, table names (`public.household`, `public.shopping_list`), and household restoration

## Decisions Made
- Demoted body `<h1>` elements in `SettingsComponent`, `ChoresComponent`, `DealsComponent`, and `FlyerDetailComponent` to `<h2>` so `TopBarComponent` owns the sole `<h1>` per route.
- Replaced `<mat-chip-set>` with `<mat-chip-listbox>` for all `<mat-chip-option>` groups and forwarded `[aria-label]` on `<mat-checkbox>` instead of `[attr.aria-label]` to satisfy WCAG 2.1 AA without any `axe-core` rule exclusions.
- Added `apps/web/scripts/build.mjs` so Docker/Caddy E2E builds inject `__HESTIA_PUBLIC_*__` into `ng build`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed build-time env var injection, async authGuard hydration, ActiveHouseholdService /api/users/me hydration, and ListsService persisted list ID**
- **Found during:** Task 2 (live E2E execution against Docker Compose)
- **Issue:** `ng build` did not inject `HESTIA_PUBLIC_*` env vars, `authGuard` redirected to `/auth` while `status === 'loading'` on page reload, `ActiveHouseholdService` never fetched `/api/users/me`, and `ListsService.resolveActiveListId()` returned persisted ID without setting `_activeListId`.
- **Fix:** Added `apps/web/scripts/build.mjs` + `getBuildEnv()`, `AuthService.waitUntilInitialized()`, `ActiveHouseholdService.hydrateFromServer()`, and `this._activeListId.set(persisted)`.
- **Committed in:** `2535a7e`

**2. [Rule 1 - Bug] Remediated additional duplicate `<h1>`s and WCAG 2.1 AA violations across Angular M3 components**
- **Found during:** Task 2 & Task 3 (`08-accessibility-4way-matrix.spec.ts` and `01`–`07` E2E runs)
- **Issue:** `ChoresComponent`, `DealsComponent`, and `FlyerDetailComponent` had duplicate `<h1>`s; `MatStepper` had `aria-required-children`/`aria-allowed-attr`/`nested-interactive`; `<mat-chip-option>` was inside `<mat-chip-set>`; `<mat-checkbox>` used `[attr.aria-label]`; `PushPreferencesComponent` `<mat-list>` lacked `role="list"`; `.empty-slot-prompt` and `.manual-tab-btn` failed 4.5:1 contrast.
- **Fix:** Demoted headings to `<h2>`, fixed `MatStepper` ARIA roles and moved spinner outside button, switched to `<mat-chip-listbox>` and `[aria-label]`, added `role="list"`, and fixed contrast tokens.
- **Committed in:** `2535a7e`, `b87772d`, `36fbe74`

**3. [Rule 3 - Blocking] Aligned E2E specs 01–07 with Angular M3 UI/DB schema and pruned obsolete E2E support files for Knip**
- **Found during:** Task 3 (`pnpm test:e2e` and `pnpm knip`)
- **Issue:** Freshly authored `01`–`07` specs from 28-07 used plural table names (`public.households`/`public.shopping_lists`), legacy tab/button labels, and `POST /api/deals/refresh`; `knip` flagged 3 obsolete `e2e/support/{bills,logs,push}.ts` files and 1 unused export.
- **Fix:** Aligned `01`–`07` specs, removed obsolete `e2e/support` files and `extractConfirmationUrl`, and updated `scripts/knip-production-baseline.txt` to 68 rows.
- **Committed in:** `ebccb50`, `b87772d`

---

**Total deviations:** 3 auto-fixed (2 Rule 1 bugs, 1 Rule 3 blocking)
**Impact on plan:** All fixes necessary for zero-exclusion WCAG 2.1 AA compliance, full 29-test E2E pass, and green CI ratchets.

## Issues Encountered
- On Windows with WSL2 `Ubuntu-24.04` hosting `dockerd`, WSL2 auto-terminates after idle timeout when no WSL process is open; keeping a lightweight `wsl -d Ubuntu-24.04 -- sleep` session open during E2E runs keeps `dockerd` active.

## Verification Results (All Run After Final Code Commit `36fbe74`)
- `pnpm lint` (`eslint --max-warnings=0 .`): passed (0 errors, 0 warnings)
- `pnpm format:check`: passed
- `pnpm typecheck`: passed across all 7 workspace projects
- `pnpm --filter @hestia/web test:coverage`: 58 files, 376 tests passed; Statements `93.6%`, Branches `80.13%`, Functions `91.4%`, Lines `94.86%` (thresholds `85/80/80/85`)
- `pnpm test`: `apps/service` 799/799, `apps/web` 376/376, `packages/shared` 214/214, `packages/matching` 156/156, `packages/recurrence` 72/72, `e2e` 15/15
- `pnpm build`: passed (app shell `346.5 KB` gzipped, budget `350 KB`)
- `pnpm knip` & `node scripts/check-knip-baseline.mjs`: passed (`68 rows match`)
- `pnpm jscpd`: passed (`1.67%` lines / `1.85%` tokens, `<= 2%`)
- `node scripts/check-repo-hygiene.mjs`: passed (`clean (768 files, 8 scripts)`)
- `pnpm test:e2e`: passed (`29 passed` across `chromium` and `mobile-chromium`, 0 retries, 0 `axe-core` rule exclusions)

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 28 (and Milestone v3.1) execution complete; ready for `/gsd-verify-work 28`.

## Self-Check: PASSED
