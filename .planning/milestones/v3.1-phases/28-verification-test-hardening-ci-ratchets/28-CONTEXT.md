# Phase 28: Verification, Test Hardening & CI Ratchets - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Harden the Angular Material 3 frontend (`apps/web`) and monorepo verification pipeline with:
1. Full unit test coverage using Angular Material component test harnesses (`VERIFY-01`)
2. Fresh Playwright end-to-end test journeys across mobile (<600px) and desktop (>=600px) viewports (`VERIFY-02`)
3. Automated WCAG 2.1 AA accessibility audits across light and dark themes and both viewport breakpoints (`VERIFY-03`)
4. Updated CI ratchets, build checks, and hygiene gates ensuring zero regressions
</domain>

<decisions>
## Implementation Decisions

### Angular Unit & Harness Coverage
- **D-01:** Raise Vitest coverage thresholds in `apps/web/vite.config.ts` from `{ statements: 82, branches: 77, functions: 75, lines: 83 }` to `{ statements: 85, branches: 80, functions: 80, lines: 85 }`, filling any unit/branch coverage gaps across Phases 22–27. — **Reversibility:** reversible
- **D-02:** Strict Angular Material Component Test Harnesses (`TestbedHarnessEnvironment` + `@angular/material/*/testing` harnesses) everywhere: refactor existing unit tests to replace raw DOM queries with Material harnesses (`MatDialogHarness`, `MatBottomSheetHarness`, `MatSnackBarHarness`, `MatTabGroupHarness`, `MatSlideToggleHarness`, `MatCheckboxHarness`, `MatMenuHarness`, `MatExpansionPanelHarness`, etc.) wherever possible, and use Material harnesses for all new unit tests. — **Reversibility:** costly — Refactoring all 47+ spec files to harness-based assertions touches every UI test file in `apps/web`.
- **D-03:** Explicit shared test helpers/mocks for `BreakpointObserver` (testing both `<600px` mobile and `>=600px` desktop, plus `<840px`/`>=840px` where used) and browser APIs (`BarcodeDetector`, Web Audio, `navigator.vibrate`, `Notification`/`PushManager`, IndexedDB) so every responsive or hardware-dependent component exercises both paths deterministically in jsdom. — **Reversibility:** reversible
- **D-04:** Fail Vitest unit tests on unexpected `console.error` or Angular `NG0*` runtime warnings via a global guard in `apps/web/src/test-setup.ts` (unless explicitly spied/expected in a test). — **Reversibility:** reversible

### Playwright E2E Mobile & Desktop Matrix
- **D-05:** Archive legacy React/Material Web E2E specs (`e2e/tests/01-*` through `24-*`) by deleting them from `e2e/tests/` (preserving full history in git) so Knip, ESLint, jscpd, and Playwright discovery remain clean with zero dead-code noise. — **Reversibility:** costly — Deleting 24 spec files removes them from HEAD (recoverable via git history).
- **D-06:** Write a fresh Angular Material 3 E2E suite in `e2e/tests/` covering full v3.1 user journeys and critical edge cases: Auth (password + magic link + OTP), Onboarding, Household Switcher & Invites, Dashboard & FAB, Shopping Lists + Barcode Scanner + Offline Sync, Deals & Flyers, Meals/Bills/Chores/Settings, plus Caddy/CSP/Ingress & Rate-limit discipline checks. — **Reversibility:** costly — Establishes the canonical v3.1 E2E test suite.
- **D-07:** Configure mobile (`<600px`) and desktop (`>=600px`) viewport coverage in `e2e/playwright.config.ts` / journeys to satisfy `VERIFY-02` cleanly within the 40-minute CI job budget without shared-DB state collisions (specific project vs targeted viewport matrix at agent's discretion).

### WCAG 2.1 AA Accessibility Audits
- **D-08:** Run automated `@axe-core/playwright` WCAG 2.1 AA audits across a full 4-way matrix (**Light/Dark × Mobile/Desktop**) on all routes and key interactive states (dialogs, bottom sheets, empty states, offline/error states). — **Reversibility:** reversible
- **D-09:** Zero `axe-core` violations allowed: fix every WCAG 2.1 AA violation in application code, templates, or Material 3 theme tokens with zero rule exclusions. — **Reversibility:** reversible
- **D-10:** Include explicit keyboard navigation, focus management, and heading-hierarchy assertions alongside `axe-core` (verifying single-`<h1>` per view, `Escape`/`Tab` focus trapping in `MatDialog`/`MatBottomSheet`, and keyboard operability on interactive controls). — **Reversibility:** reversible
- **D-11:** Exercise both Playwright `colorScheme` (`'light'` / `'dark'`) AND the in-app `ThemeService` toggle during accessibility audits. — **Reversibility:** reversible

### CI Ratchets & Build Checks
- **D-12:** Reconcile `scripts/knip-production-baseline.txt` to zero stale entries and ensure `pnpm knip`, `pnpm jscpd` (`<=2%`), `pnpm lint` (`--max-warnings=0`), `pnpm format:check`, and `pnpm typecheck` pass cleanly across the monorepo. — **Reversibility:** reversible
- **D-13:** Update `apps/web/scripts/check-build.mjs` from legacy `.tsx` paths to Angular `apps/web` source paths and Angular `dist/` output, enforce M3 architectural ratchets (zero bespoke CSS, zero `::ng-deep`, zero external Google Fonts CDN links), and ratchet the gzipped shell bundle budget based on actual measured Angular 19 production output (+ ~10% headroom, capped at 350 KB).
- **D-14:** Require all monorepo CI gates (`pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test` with coverage, `pnpm build`, `pnpm knip`, `pnpm jscpd`, `node scripts/check-repo-hygiene.mjs`, and `pnpm test:e2e`) to pass locally before marking Phase 28 complete. — **Reversibility:** reversible

### the agent's Discretion
- **D-07 (Viewport Matrix Structure):** Agent chooses between a dedicated Mobile Chrome Playwright project for responsive/shell/modal/a11y specs vs inline `page.setViewportSize()` in sequential journeys to balance full `<600px` + `>=600px` coverage with sequential DB-state safety and the 40-minute CI timeout.
- **D-13 (Build/Lint Guards & Bundle Budget):** Agent chooses exact implementation of `check-build.mjs` updates, M3 architectural checks (build script vs ESLint/hygiene script), and exact tightest safe gzipped shell budget after measuring the production build.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Test & CI Configuration
- `apps/web/vite.config.ts` — Vitest config, jsdom setup, and coverage thresholds (currently 82/77/75/83)
- `apps/web/src/test-setup.ts` — Angular/jsdom Vitest setup file
- `apps/web/scripts/check-build.mjs` — Post-build verification script (contains legacy `.tsx` paths and 350 KB shell budget)
- `.github/workflows/ci.yml` — CI workflow jobs (`lint`, `typecheck`, `test-unit`, `test-integration`, `test-e2e`, `build`, `hygiene`)
- `e2e/playwright.config.ts` — Playwright configuration (single worker, sequential, `Desktop Chrome`, 40m CI timeout)
- `e2e/support/axe.ts` — `@axe-core/playwright` helper for WCAG 2.1 AA assertions
- `e2e/tests/17-accessibility-states.spec.ts` — Existing light/dark accessibility state matrix pattern
- `scripts/knip-production-baseline.txt` — Production Knip baseline
- `scripts/check-repo-hygiene.mjs` — Repo hygiene checks

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — Requirements `VERIFY-01`, `VERIFY-02`, `VERIFY-03`, plus `Out of Scope` (zero bespoke CSS, zero `::ng-deep`, zero Google Fonts CDN)
- `.planning/ROADMAP.md` — Phase 28 goals and success criteria

### Prior Phase Contexts
- `.planning/phases/22-angular-19-material-design-3-foundation/22-CONTEXT.md` — M3 Warm Terracotta theming, inline SVG `MatIconRegistry`, TanStack Query IDB cache
- `.planning/phases/23-core-services-auth-adaptive-shell/23-CONTEXT.md` — Adaptive shell breakpoints (`<600px` / `>=600px`), single-`<h1>`, FIFO snackbar, offline banner
- `.planning/phases/24-authentication-onboarding-dashboard/24-CONTEXT.md` — Auth, onboarding stepper, dashboard grid & FAB
- `.planning/phases/25-shopping-lists-barcode-scanner/25-CONTEXT.md` — Shopping lists, Add/Edit modal, Barcode Scanner HUD
- `.planning/phases/26-grocery-deals-flyers/26-CONTEXT.md` — Flyers, deal search, filter chips, one-tap add
- `.planning/phases/27-meals-bills-chores-household-settings/27-CONTEXT.md` — 7-day meal planner (`<840px` / `>=840px`), bills, chores rotation, settings & push toggles

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `apps/web/src/**/*.spec.ts` (47 existing unit test files) — Baseline Angular unit tests to audit and upgrade to strict Material test harnesses.
- `e2e/support/axe.ts`, `e2e/support/app.ts`, `e2e/support/db.ts`, `e2e/support/env.ts` — Existing Playwright support helpers for seeding, auth, and `axe-core` scanning.
- `package.json` root scripts — `lint`, `format:check`, `typecheck`, `test`, `build`, `knip`, `jscpd`, `test:e2e`.

### Established Patterns
- Angular 19 standalone components with `ChangeDetectionStrategy.OnPush` and Signals.
- Angular CDK `BreakpointObserver` (`(max-width: 599.98px)` mobile vs `(min-width: 600px)` desktop; `<840px` vs `>=840px` for meal planner).
- Sequential Playwright execution (`workers: 1`, `retries: 0`) against Docker Compose stack via Caddy.

### Integration Points
- `apps/web/vite.config.ts` — Coverage threshold ratchet (`85/80/80/85`).
- `apps/web/scripts/check-build.mjs` — Angular build & M3 architectural ratchet.
- `e2e/playwright.config.ts` & `e2e/tests/*.spec.ts` — Fresh Angular M3 E2E suite & 4-way a11y matrix.

</code_context>

<specifics>
## Specific Ideas
- Strict Material Harnesses (`TestbedHarnessEnvironment`) everywhere in `apps/web` unit tests rather than mixing raw DOM queries for Material controls.
- Clean-slate v3.1 E2E suite in `e2e/tests/` (deleting legacy React/Material Web 01–24 specs from HEAD, preserved in git history) while retaining full coverage of critical security/infrastructure journeys (Caddy/CSP/Ingress, rate-limit discipline, offline sync, barcode scanning, meal planning).
- Full 4-way WCAG 2.1 AA matrix (Light/Dark × Mobile/Desktop) with zero `axe-core` rule exclusions.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 28-Verification, Test Hardening & CI Ratchets*
*Context gathered: 2026-12-08*
