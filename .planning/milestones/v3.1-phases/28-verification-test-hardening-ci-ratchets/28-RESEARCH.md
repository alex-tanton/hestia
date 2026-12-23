# Phase 28: Verification, Test Hardening & CI Ratchets — Research

**Researched:** 2026-12-08
**Phase:** 28 — Verification, Test Hardening & CI Ratchets
**Requirements:** VERIFY-01, VERIFY-02, VERIFY-03
**Confidence:** HIGH (verified against live repository files)

---

## Summary

Phase 28 hardens the Angular Material 3 frontend (`apps/web`) across unit/component harness tests (`VERIFY-01`), Playwright E2E journeys (`VERIFY-02`), WCAG 2.1 AA accessibility audits (`VERIFY-03`), and monorepo CI ratchets. Several legacy React references remain in test/CI tooling (`e2e/support/app.ts`, `e2e/support/axe.ts`, `knip.json`, `scripts/knip-production-baseline.txt`, `apps/web/scripts/check-build.mjs`, `eslint.config.js`), and must be updated alongside the new test suites.

---

## Key Findings

### 1. Vitest & Angular Material Harness Configuration (`VERIFY-01`)

- **Coverage thresholds (`apps/web/vite.config.ts:31-37`):** Currently `thresholds: { statements: 82, branches: 77, functions: 75, lines: 83 }` with `provider: 'v8'` and `environment: 'jsdom'`. Raise to `{ statements: 85, branches: 80, functions: 80, lines: 85 }`.
- **Console/runtime error guard (`apps/web/src/test-setup.ts:1-46`):** Initializes `BrowserDynamicTestingModule` + `@testing-library/jest-dom/vitest` and stubs `matchMedia`, `ResizeObserver`, `IntersectionObserver`, and `scrollTo`/`scrollIntoView`. Currently has **no** `console.error` or `NG0*` guard (`D-04`). Add a global `beforeEach`/`afterEach` spy/hook that fails tests on unexpected `console.error` or Angular `NG0*` runtime errors.
- **Test helper location (`apps/web/tsconfig.json:30`, `apps/web/tsconfig.spec.json:8`):** Both files exclude `src/test/**` (`"exclude": ["src/test/**", "src/lib/**", "src/sw.ts", "src/sw.test.ts"]`). Place shared Angular test helpers (`BreakpointObserver`, `BarcodeDetector`, `AudioContext`, `navigator.vibrate`, `Notification`/`PushManager`, `idb-keyval`) under `src/app/testing/` and exclude `src/app/testing/**` from `coverage.exclude` in `apps/web/vite.config.ts:34` (or update `tsconfig.spec.json` if using `src/test/`).
- **Overlay harness pitfall:** For `MatDialogHarness`, `MatBottomSheetHarness`, `MatSnackBarHarness`, `MatMenuHarness`, and `MatSelectHarness`, `TestbedHarnessEnvironment.loader(fixture)` only searches inside the component fixture and fails to find CDK overlay portals rendered in `document.body`. Overlay tests MUST use `TestbedHarnessEnvironment.documentRootLoader(fixture)` from `@angular/cdk/testing/testbed`.
- **ESLint test clock rule (`eslint.config.js:184-198`):** Forbids bare `new Date()`, `Date.now()`, and `Intl.DateTimeFormat().format()` without an explicit instant in `**/*.spec.ts`, `e2e/**/*.ts`, and `apps/web/src/test-setup.ts`. All new/refactored tests must pass explicit instants or `currentInstant()`.

### 2. Playwright E2E Suite & Viewport Matrix (`VERIFY-02`)

- **Execution model (`e2e/playwright.config.ts:16-40`):** Runs sequentially (`workers: 1`, `retries: 0`, `fullyParallel: false`, `timeout: 90_000`) against the Docker Compose stack via Caddy, with a single `chromium` project (`Desktop Chrome`). CI job `test-e2e` (`.github/workflows/ci.yml:80-85`) has `timeout-minutes: 40`.
- **Legacy React route drift (`e2e/support/app.ts:1-140`):** Still targets legacy React routes (`/sign-in`, `'This Week'` `<h1>`, `'Settings|My Households'`, `md-select-option`). Update to Angular M3 routes verified in `apps/web/src/app/app.routes.ts:5-102`: `/auth`, `/onboarding`, `/dashboard`, `/lists`, `/lists/:id`, `/deals`, `/deals/flyers/:id`, `/meals`, `/bills`, `/bills/:id`, `/chores`, `/hub`, `/settings`, and `TopBarComponent`'s single-`<h1>` hierarchy.
- **Viewport matrix:** Keep `workers: 1` sequential execution to protect shared DB state. Add a targeted `mobile-chromium` project (`viewport: { width: 390, height: 844 }`, `hasTouch: true`) running responsive/shell/modal/a11y specs alongside `Desktop Chrome` (`1280x720`), or use `page.setViewportSize()` within the accessibility matrix spec for the 4-way sweep so the full suite stays well under the 40-minute CI budget.

### 3. WCAG 2.1 AA Accessibility Audits (`VERIFY-03`)

- **Critical defect in `e2e/support/axe.ts:62-75`:** Currently checks legacy `md-dialog[open]` and **disables `color-contrast`** when a modal is open (`if (hasModal) { builder.disableRules(['color-contrast']); }`). This violates `D-09` ("zero rule exclusions").
  - **Fix:** Remove `disableRules(['color-contrast'])` completely. Update the modal detector to `.cdk-overlay-pane [role="dialog"], .cdk-overlay-pane [role="alertdialog"], mat-dialog-container, mat-bottom-sheet-container`. When a modal is open, scope `AxeBuilder` with `.include('.cdk-overlay-pane')` so `axe-core` evaluates contrast accurately against the modal surface without backdrop-overlap false positives.
- **Theme toggling (`apps/web/src/app/core/theme/theme.service.ts:32-53`, `apps/web/src/styles/theme.scss:50-53`):** `ThemeService` toggles `dark-theme` on `document.documentElement` (`html.dark-theme`) via `setPreference('light' | 'dark' | 'auto')` and listens to `prefers-color-scheme: dark`. Audits must exercise both Playwright `colorScheme` (`'light'`/`'dark'`) and the in-app `ThemeService` toggle (`D-11`).

### 4. CI Ratchets, Knip & Build Checks

- **Knip (`knip.json:22-25`):** Still points `apps/web` to legacy React entries (`["index.html", "src/main.tsx!", "src/sw.ts!"]` and `"src/**/*.{ts,tsx}!"`). Update to Angular entries (`src/index.html`, `src/main.ts!`, `src/app/app.routes.ts`, `ngsw-config.json`, `src/**/*.ts!`).
- **Knip baseline (`scripts/knip-production-baseline.txt:1-81`):** Contains 80 stale legacy React/service rows (`apps/web/src/lib/...`). `scripts/check-knip-baseline.mjs:165-173` fails on any stale row. Reconcile to 0 stale entries.
- **Build check script (`apps/web/scripts/check-build.mjs:19-39,110`):**
  - Update `MAGIC_LINK_COPY` from non-existent `src/screens/onboarding/SignInScreen.tsx` to Angular `src/app/features/auth/auth.component.ts` (`'Email me a sign-in code instead'`, `'Code sent to'`).
  - Add `fonts.googleapis.com` and `fonts.gstatic.com` to `FORBIDDEN_EXTERNAL_HOSTS` alongside `cdn.jsdelivr.net`.
  - Add M3 architectural ratchets: fail if standalone `.css` files exist in `apps/web/src/`, non-theme `.scss` files exist outside `apps/web/src/styles/`, or `::ng-deep` appears in `apps/web/src/`.
  - Measure actual Angular 19 production `dist/` shell size and ratchet `SHELL_BUDGET_BYTES` to measured + ~10% headroom (capped at `350 * 1024`).
- **ESLint (`eslint.config.js:92-134`):** Verify `pnpm lint` (`--max-warnings=0`) passes cleanly.

---

## Validation Architecture

- **Unit & Component Harness Gate (`VERIFY-01`):** `pnpm --filter @hestia/web test` (Vitest + v8 coverage thresholds `85/80/80/85`, `console.error`/`NG0*` fail-fast guard, `TestbedHarnessEnvironment` + `documentRootLoader` for overlay components).
- **E2E Journey Gate (`VERIFY-02`):** `pnpm test:e2e` (Playwright sequential `workers: 1` against Docker Compose stack; `Desktop Chrome` 1280x720 + `mobile-chromium` 390x844 covering `/auth`, `/onboarding`, `/dashboard`, `/lists`, `/deals`, `/meals`, `/bills`, `/chores`, `/hub`, `/settings`).
- **WCAG 2.1 AA Accessibility Gate (`VERIFY-03`):** `AxeBuilder` (`@axe-core/playwright`) with zero rule exclusions, `.cdk-overlay-pane` scoping for open modals/sheets, and 4-way matrix (`Light/Dark × Mobile/Desktop`).
- **Monorepo CI Ratchet Gate:** `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm knip`, `pnpm jscpd`, `node scripts/check-repo-hygiene.mjs`, `node apps/web/scripts/check-build.mjs`.
