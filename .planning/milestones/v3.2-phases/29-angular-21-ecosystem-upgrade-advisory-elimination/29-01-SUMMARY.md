---
phase: 29-angular-21-ecosystem-upgrade-advisory-elimination
plan: 01
subsystem: frontend
tags: [angular-21, material-21, tanstack-query, analogjs, vitest, typescript]
requires: []
provides:
  - Angular 21.2.28 core runtime and @angular/material/@angular/cdk 21.2.14 in apps/web
  - Stable @tanstack/angular-query 5.108.9 integration (experimental alias removed)
  - AnalogJS v3.2.1 TestBed setup with zoneless: false and preserved NG0* fail-fast guard
  - Local TypeScript ~5.9.3 isolation from root TypeScript 6.0.3
affects:
  - 29-02 (build/check-build/theme.scss, audit-allowlist cleanup, knip/lint/coverage/E2E gates)
tech-stack:
  added: []
  patterns:
    - Explicit provideZoneChangeDetection({ eventCoalescing: true }) in app.config.ts
    - setupTestBed({ zoneless: false }) from @analogjs/vitest-angular/setup-testbed
    - Factory-based provideTanStackQuery(() => new QueryClient(...)) and provideIsRestoring(() => signal)
    - Internal TanStack helpers imported from @tanstack/angular-query/internal
key-files:
  created: []
  modified:
    - apps/web/package.json
    - pnpm-lock.yaml
    - apps/web/src/app/app.config.ts
    - apps/web/src/test-setup.ts
    - apps/web/src/app/core/theme/theme.service.ts
    - apps/web/src/app/core/theme/theme.service.spec.ts
    - apps/web/src/app/core/offline/query-persister.ts
    - apps/web/src/app/core/offline/query-persister.spec.ts
    - apps/web/src/app/core/queries/base-query.ts
    - apps/web/src/app/core/queries/base-query.spec.ts
decisions:
  - Added explicit @angular/forms ^21.2.28 in apps/web/package.json to resolve peer mismatch where pnpm retained transitive @angular/forms@20.3.35 against @angular/material@21.2.14.
  - Removed deprecated provideAnimationsAsync() from app.config.ts after pre-commit ESLint @typescript-eslint/no-deprecated flagged it; left @angular/animations in package.json for Plan 29-02 to evaluate alongside bundle budget and knip checks.
  - Replaced deprecated TestBed.flushEffects() with TestBed.tick() in theme.service.spec.ts.
  - Combined Task 1 and Task 2 into a single commit (5e4da55) because the husky pre-commit hook runs workspace-wide typecheck and eslint --max-warnings=0.
metrics:
  duration: ~8 min
  completed: "2026-12-23"
status: complete
actuals:
  tasks: 3
  commits: 1
---

# Phase 29 Plan 01: Angular 21 Ecosystem Upgrade Summary

Upgraded `apps/web` from Angular 19.2.x to Angular 21.2.28 with aligned Material/CDK 21.2.14, stable `@tanstack/angular-query` 5.108.9, `@analogjs/*` 3.2.1, `@testing-library/angular` 19.7.0, `zone.js` ~0.16.4, and local `typescript` ~5.9.3; migrated all Angular 20/21 and TanStack v5 APIs; and passed `typecheck` and all 58 Vitest unit/harness spec files (377/377 tests) with zero `console.error` or `NG0*` warnings.

## Tasks Completed

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 | Upgrade `apps/web` dependencies to Angular 21 matrix and run `pnpm install` | `5e4da55` | Complete (`tsc --version` = `Version 5.9.3`) |
| 2 | Apply Angular 20/21 runtime, `DOCUMENT`, TestBed, and TanStack migrations | `5e4da55` | Complete (`typecheck` exit 0) |
| 3 | Run and stabilize `@hestia/web` unit tests on Angular 21 + AnalogJS v3 + Vitest | `5e4da55` | Complete (`58 passed / 377 passed`) |

*Note: Tasks 1 and 2 were committed together in `5e4da55` because the repository's husky pre-commit hook executes `pnpm -r --parallel typecheck` and `eslint --max-warnings=0` on staged files.*

## Files Modified

- `apps/web/package.json` — upgraded `@angular/*` to `^21.2.28` (plus explicit `@angular/forms: ^21.2.28`), `@angular/material`/`cdk` to `^21.2.14`, `@angular/build`/`cli` to `^21.2.34`, `@tanstack/angular-query` to stable `^5.108.9`, `@analogjs/*` to `3.2.1`, `@testing-library/angular` to `19.7.0`, `zone.js` to `~0.16.4`, `typescript` to `~5.9.3`; removed `@angular/platform-browser-dynamic`.
- `pnpm-lock.yaml` — updated lockfile for Angular 21 ecosystem.
- `apps/web/src/app/app.config.ts` — added `provideZoneChangeDetection({ eventCoalescing: true })`, removed deprecated `provideAnimationsAsync()`, updated `provideTanStackQuery` to factory `() => new QueryClient(...)`.
- `apps/web/src/test-setup.ts` — switched from `BrowserDynamicTestingModule`/`platformBrowserDynamicTesting` to `@angular/compiler` + `@analogjs/vitest-angular/setup-zone` + `setupTestBed({ zoneless: false })`; retained `console.error` / `NG0*` fail-fast guard and DOM shims intact.
- `apps/web/src/app/core/theme/theme.service.ts` — moved `DOCUMENT` import from `@angular/common` to `@angular/core`.
- `apps/web/src/app/core/theme/theme.service.spec.ts` — moved `DOCUMENT` import to `@angular/core` and replaced deprecated `TestBed.flushEffects()` with `TestBed.tick()`.
- `apps/web/src/app/core/offline/query-persister.ts` — switched `provideIsRestoring`/`queryFeature` imports to `@tanstack/angular-query/internal`, wrapped `provideIsRestoring(() => isRestoring.asReadonly())`, and wrapped providers with `makeEnvironmentProviders(...)` for `queryFeature`.
- `apps/web/src/app/core/offline/query-persister.spec.ts` — replaced internal `feature.ɵkind`/`ɵproviders` assertions with `getQueryFeatureProviders(feature)` and updated `provideTanStackQuery` calls to factory form.
- `apps/web/src/app/core/queries/base-query.ts` — removed dropped `InjectQueryOptions` parameter from `injectDomainQuery`/`createQuery` (zero callers passed a second arg).
- `apps/web/src/app/core/queries/base-query.spec.ts` — updated `provideTanStackQuery(() => queryClient)`.

## Verification Results

1. `pnpm install`: **Exit 0** (`+179 -212`, then `+3 -2` after adding `@angular/forms: ^21.2.28`). Only remaining peer warning:
   - `@angular/build 21.2.34`: unmet optional peer `vitest@^4.0.8: found 5.0.1` (expected; Vitest 5.0.1 executes cleanly).
2. `pnpm --filter @hestia/web exec tsc --version`: **`Version 5.9.3`** (isolated from root TS `6.0.3`).
3. `pnpm --filter @hestia/web typecheck` (and workspace-wide `pnpm -r --parallel typecheck` in pre-commit hook): **Exit 0**, zero errors across all 7 workspace packages.
4. `pnpm --filter @hestia/web test` (final run after ESLint deprecation fixes): **Exit 0**, **58/58 test files passed, 377/377 tests passed**, zero `console.error` or `NG0*` warnings (54.72s).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added explicit `@angular/forms: ^21.2.28` dependency**
- **Found during:** Task 1 (`pnpm install`)
- **Issue:** pnpm resolved transitive `@angular/forms@20.3.35` against `@angular/material@21.2.14` (which requires `^21.0.0 || ^22.0.0`) and `@angular/core@21.2.28`.
- **Fix:** Added `"@angular/forms": "^21.2.28"` to `apps/web/package.json` dependencies and re-ran `pnpm install`.
- **Commit:** `5e4da55`

**2. [Rule 2 - Missing Critical / API Migration] Updated TanStack Query v5 stable helpers in `base-query.ts` and spec files**
- **Found during:** Task 2 (`typecheck`)
- **Issue:** Stable `@tanstack/angular-query@5.108.9` requires factory `() => QueryClient`, factory `provideIsRestoring(() => signal)`, `queryFeature(EnvironmentProviders)`, moved `queryFeature`/`provideIsRestoring` to `@tanstack/angular-query/internal`, and removed `InjectQueryOptions` / second argument on `injectQuery`.
- **Fix:** Updated `query-persister.ts`, `query-persister.spec.ts`, `base-query.ts`, and `base-query.spec.ts`.
- **Commit:** `5e4da55`

**3. [Rule 3 - Blocking] Removed deprecated `provideAnimationsAsync()` and `TestBed.flushEffects()`**
- **Found during:** Pre-commit `eslint --max-warnings=0`
- **Issue:** `@typescript-eslint/no-deprecated` failed on `provideAnimationsAsync()` in `app.config.ts` and `TestBed.flushEffects()` in `theme.service.spec.ts`. Confirmed zero other usages of `@angular/animations` in `apps/web/src/`.
- **Fix:** Removed `provideAnimationsAsync()` from `app.config.ts` and replaced `TestBed.flushEffects()` with `TestBed.tick()` in `theme.service.spec.ts`. Re-ran the full test suite (58/58 passed, 377/377 passed).
- **Commit:** `5e4da55`

## Key Findings for Plan 29-02

- **Unused `@angular/animations` dependency:** With `provideAnimationsAsync()` removed from `app.config.ts`, nothing in `apps/web/src/` imports `@angular/animations`. Plan 29-02 should remove `@angular/animations` from `apps/web/package.json` if `knip` flags it or to reduce bundle size toward the 350 KB gzipped budget.
- **Explicit `@angular/forms` dependency:** Check `pnpm knip` / `node scripts/check-knip-baseline.mjs` in Plan 29-02 to confirm `@angular/forms` is recognized (or used by `FormsModule`/`ReactiveFormsModule`).
- **Pre-existing non-blocking warnings:** `pnpm` emits Node engine warning (`wanted >=24 <25`, current `v26.13.1`) and jsdom emits `Could not parse CSS stylesheet` lines during tests (harmless, pre-existing).
- **No `vite.config.ts` changes needed:** Vitest `5.0.1` + `@analogjs/vite-plugin-angular@3.2.1` + `@analogjs/vitest-angular@3.2.1` ran cleanly out of the box.

## Self-Check: PASSED

- Commit `5e4da55` exists on `main` (`chore(web): upgrade to Angular 21 ecosystem and migrate APIs (29-01)`).
- `apps/web/package.json`, `pnpm-lock.yaml`, `app.config.ts`, `test-setup.ts`, `theme.service.ts`, `theme.service.spec.ts`, `query-persister.ts`, `query-persister.spec.ts`, `base-query.ts`, `base-query.spec.ts` all verified on disk and committed.
- `STATE.md`, `ROADMAP.md`, and `state.json` were not modified by this executor.
