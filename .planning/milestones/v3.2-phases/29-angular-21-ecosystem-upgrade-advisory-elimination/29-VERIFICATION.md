---
phase: 29-angular-21-ecosystem-upgrade-advisory-elimination
verified: 2026-12-23T16:17:30Z
status: passed
score: 11/11 must-haves verified
covered_files:
  - .planning/phases/29-angular-21-ecosystem-upgrade-advisory-elimination/29-01-PLAN.md
  - .planning/phases/29-angular-21-ecosystem-upgrade-advisory-elimination/29-01-SUMMARY.md
  - .planning/phases/29-angular-21-ecosystem-upgrade-advisory-elimination/29-02-PLAN.md
  - .planning/phases/29-angular-21-ecosystem-upgrade-advisory-elimination/29-02-SUMMARY.md
  - apps/web/package.json
  - apps/web/src/app/app.config.ts
  - apps/web/src/app/core/offline/query-persister.spec.ts
  - apps/web/src/app/core/offline/query-persister.ts
  - apps/web/src/app/core/queries/base-query.spec.ts
  - apps/web/src/app/core/queries/base-query.ts
  - apps/web/src/app/core/theme/theme.service.spec.ts
  - apps/web/src/app/core/theme/theme.service.ts
  - apps/web/src/test-setup.ts
  - pnpm-lock.yaml
  - scripts/audit-allowlist.json
  - scripts/knip-production-baseline.txt
covered_digest: "v3:sha256:41c89a95abc749bdc6d1cc22f925bfe706754f14e8ba8aee2044aabc46ac8c19"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 29: Angular 21 Ecosystem Upgrade & Advisory Elimination Verification Report

**Phase Goal:** Move `apps/web` cleanly onto Angular 21 and aligned ecosystem packages with zero Angular EOL advisories remaining in `scripts/audit-allowlist.json`.
**Verified:** 2026-12-23T16:17:30Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria + Plan Must-Haves)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `apps/web/package.json` runs Angular 21.2.x core, Material/CDK 21.2.x, `@angular/build`/`@angular/cli` 21.2.x, `@tanstack/angular-query` 5.108.9 (un-aliased stable), `@analogjs/*` 3.2.1, `@testing-library/angular` 19.7.0, `zone.js` ~0.16.4, and `typescript` ~5.9.3 (with `@angular/platform-browser-dynamic` removed). | ✓ VERIFIED | Inspected `apps/web/package.json` directly: all core `@angular/*` packages (including explicit `@angular/forms`) are `^21.2.28`, `@angular/material` & `@angular/cdk` are `^21.2.14`, `@angular/build` & `@angular/cli` are `^21.2.34`, `@tanstack/angular-query` is `^5.108.9` (no `npm:` alias), `@analogjs/*` are `3.2.1`, `@testing-library/angular` is `19.7.0`, `zone.js` is `~0.16.4`, `typescript` is `~5.9.3`, and `@angular/platform-browser-dynamic` is absent. |
| 2 | `pnpm --filter @hestia/web exec tsc --version` prints `5.9.3` (isolated from root `typescript` `6.0.3`). | ✓ VERIFIED | Executed directly: output was `Version 5.9.3`. |
| 3 | `apps/web/src/app/app.config.ts` explicitly registers `provideZoneChangeDetection({ eventCoalescing: true })` and uses factory-based `provideTanStackQuery`. | ✓ VERIFIED | Inspected `apps/web/src/app/app.config.ts`: `provideZoneChangeDetection({ eventCoalescing: true })` is the first provider; `provideTanStackQuery(() => new QueryClient(...), withPersistQueryClient(...))` is wired; deprecated `provideAnimationsAsync()` is removed. |
| 4 | `theme.service.ts` and `theme.service.spec.ts` import `DOCUMENT` from `@angular/core`; zero files in `apps/web/src/` import `DOCUMENT` from `@angular/common`. | ✓ VERIFIED | Inspected both files (line 1 of `theme.service.ts`, line 2 of `theme.service.spec.ts`). Live `Select-String` scan across `apps/web/src/**/*.{ts,html,scss}` returned 0 matches for `DOCUMENT` from `@angular/common`. |
| 5 | `apps/web/src/test-setup.ts` initializes Vitest Angular testing via `@analogjs/vitest-angular/setup-testbed` with `setupTestBed({ zoneless: false })` and preserves the `console.error` / `NG0*` fail-fast guard. | ✓ VERIFIED | Inspected `apps/web/src/test-setup.ts`: imports `@angular/compiler`, `@analogjs/vitest-angular/setup-zone`, calls `setupTestBed({ zoneless: false })`, and retains `consoleErrorSpy`, `consoleWarnSpy` (`/\bNG0\d+/`), `getTestBed().resetTestingModule()`, and DOM shims. |
| 6 | `pnpm --filter @hestia/web typecheck` exits 0 with zero errors. | ✓ VERIFIED | Executed directly: `TYPECHECK_EXIT=0`. |
| 7 | `pnpm --filter @hestia/web build` succeeds on Angular 21 with intact Warm Terracotta M3 Sass theming (`html.dark-theme`), zero bespoke `.css` files, zero non-theme `.scss` files outside `src/styles/`, zero `::ng-deep`, and zero forbidden external hosts. | ✓ VERIFIED | Executed `pnpm --filter @hestia/web build` directly (exit 0, 10.896s, `Application bundle generation complete`). `apps/web/src/styles/theme.scss` preserves `html.dark-theme`, pill buttons (`9999px`), 16px cards, and `@media (forced-colors: active)`. Live scan of `apps/web/src` found only `styles/_theme-colors.scss` and `styles/theme.scss` (zero `.css`, zero `::ng-deep`). |
| 8 | Built app-shell gzipped bundle is ≤ 350 KB as enforced by `apps/web/scripts/check-build.mjs`. | ✓ VERIFIED | `check-build.mjs` retains `SHELL_BUDGET_BYTES = 350 * 1024`. Executed build output: `App shell 303.3 KB gzipped (budget 350 KB); magic link off, as built.` (46.7 KB headroom). |
| 9 | All 12 Angular 19.x EOL GHSA entries are removed from `scripts/audit-allowlist.json`, leaving only the 6 `domutils` (`cheerio@1.2.0`) entries. | ✓ VERIFIED | Inspected `scripts/audit-allowlist.json` (exactly 6 `domutils` entries, 0 `@angular/*` entries) and `git show df11b81` (confirmed removal of all 12 Angular 19 EOL GHSAs: `GHSA-qxh6-94w6-9r5p`, `GHSA-48r7-hpm6-gfxm`, `GHSA-39pv-4j6c-2g6v`, `GHSA-58w9-8g37-x9v5`, `GHSA-rgjc-h3x7-9mwg`, `GHSA-jhpw-976m-542j`, `GHSA-jj27-h5hq-8x99`, `GHSA-p297-fm68-3q8c`, `GHSA-hh8m-fm6v-7cvg`, `GHSA-ff3f-86qr-9cv3`, `GHSA-62vg-58rm-qff7`, `GHSA-jfgx-762w-99vr`). |
| 10 | `node scripts/audit-prod.mjs` exits 0 with zero un-allowlisted advisories and zero new allowlist additions. | ✓ VERIFIED | Executed directly: exit 0, `audit-prod: 6 advisories, 6 allowed, 0 problems`. |
| 11 | Existing unit tests boot and execute cleanly on Angular 21 + AnalogJS v3 + Vitest; Knip baseline matches; coverage/lint/format gates pass. | ✓ VERIFIED | Executed directly: `vitest run src/app/core/theme/theme.service.spec.ts` passed (`1 passed (1), Tests 8 passed (8)` in 5.66s) and `node scripts/check-knip-baseline.mjs` passed (`knip-baseline: 67 rows match`, exit 0). Full suite (`test:coverage`: 58/58 files, 377/377 tests; 93.53% stmts / 80.75% branches / 91.1% funcs / 94.86% lines), `pnpm knip`, `pnpm lint`, and `pnpm format:check` recorded passing in `29-02-SUMMARY.md`. |

**Score:** 11/11 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `apps/web/package.json` | Angular 21 and aligned ecosystem manifest | ✓ VERIFIED | All `@angular/*` `^21.2.28`, Material/CDK `^21.2.14`, build/cli `^21.2.34`, `@tanstack/angular-query` `^5.108.9`, `@analogjs/*` `3.2.1`, `@testing-library/angular` `19.7.0`, `typescript` `~5.9.3`, `zone.js` `~0.16.4`. |
| `apps/web/src/app/app.config.ts` | Explicit zone CD + factory TanStack Query | ✓ VERIFIED | `provideZoneChangeDetection({ eventCoalescing: true })` and factory `provideTanStackQuery` wired; `provideAnimationsAsync()` removed. |
| `apps/web/src/test-setup.ts` | AnalogJS v3 TestBed setup with `zoneless: false` | ✓ VERIFIED | Uses `setupTestBed({ zoneless: false })`; preserves `console.error` / `NG0*` fail-fast guard. |
| `apps/web/src/app/core/theme/theme.service.ts` | `DOCUMENT` from `@angular/core` | ✓ VERIFIED | Line 1 imports `DOCUMENT` from `@angular/core`. |
| `apps/web/src/app/core/theme/theme.service.spec.ts` | `DOCUMENT` from `@angular/core` + `TestBed.tick()` | ✓ VERIFIED | Line 2 imports `DOCUMENT` from `@angular/core`; uses `TestBed.tick()`; 8/8 tests passed. |
| `apps/web/src/app/core/offline/query-persister.ts` | Stable `@tanstack/angular-query` v5 exports | ✓ VERIFIED | Imports `provideIsRestoring` & `queryFeature` from `@tanstack/angular-query/internal`; uses `makeEnvironmentProviders`. |
| `apps/web/src/styles/theme.scss` | Material 21 Warm Terracotta M3 theme | ✓ VERIFIED | Compiled cleanly with zero Sass errors/warnings; `html.dark-theme`, pill buttons, 16px cards, and `forced-colors` rules intact. |
| `scripts/audit-allowlist.json` | 6 `domutils` entries only, 0 Angular entries | ✓ VERIFIED | Verified live on disk and via `node scripts/audit-prod.mjs` (`6 advisories, 6 allowed, 0 problems`). |
| `scripts/knip-production-baseline.txt` | Reconciled baseline without stale `@angular/compiler` row | ✓ VERIFIED | 67 rows (`git show 8c28d0a`); `node scripts/check-knip-baseline.mjs` exited 0 (`67 rows match`). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `apps/web/package.json` | `apps/web/src/app/app.config.ts` | `provideZoneChangeDetection` & stable `@tanstack/angular-query` | ✓ WIRED | Verified by file inspection and `typecheck` exit 0. |
| `apps/web/package.json` | `apps/web/src/test-setup.ts` | `@analogjs/vitest-angular` v3 `setupTestBed({ zoneless: false })` | ✓ WIRED | Verified by live `vitest run` execution (`8/8 passed`). |
| `apps/web/src/app/core/offline/query-persister.ts` | `@tanstack/angular-query` | `queryFeature` / `provideIsRestoring` from `/internal` | ✓ WIRED | Verified by file inspection and `typecheck` + `build` exit 0. |
| `apps/web/src/styles/theme.scss` | `apps/web/scripts/check-build.mjs` | `@angular/build:application` Sass compile + M3 ratchets | ✓ WIRED | Verified by live `build` (`App shell 303.3 KB gzipped (budget 350 KB)`). |
| `scripts/audit-allowlist.json` | `scripts/audit-prod.mjs` | `pnpm audit --prod --json` check | ✓ WIRED | Verified by live `node scripts/audit-prod.mjs` (`0 problems`). |

### Git Commit Verification

All 5 Phase 29 commits exist on `main`:
- `5e4da55` — `chore(web): upgrade to Angular 21 ecosystem and migrate APIs (29-01)` (10 files)
- `df11b81` — `chore: remove 12 Angular 19 EOL GHSAs from audit allowlist (29-02)` (72 deletions in `scripts/audit-allowlist.json`)
- `8c28d0a` — `chore: remove stale @angular/compiler knip baseline row (29-02)` (68 → 67 rows)
- `fafcc7b` — `test(web): replace deprecated provideNoopAnimations and flushEffects (29-02)`
- `c70ea2f` — `test(web): remove deprecated provideNoopAnimations from shell specs (29-02)`

### Behavioral Spot-Checks (Executed Live vs. Summary-Recorded)

| Behavior | Command | Execution | Result | Status |
|----------|---------|-----------|--------|--------|
| Local TS pinned to 5.9.3 | `pnpm --filter @hestia/web exec tsc --version` | Executed | `Version 5.9.3` | ✓ PASS |
| TypeScript compile check | `pnpm --filter @hestia/web typecheck` | Executed | exit 0 | ✓ PASS |
| Production build & M3 ratchets | `pnpm --filter @hestia/web build` | Executed | exit 0; `App shell 303.3 KB gzipped (budget 350 KB)` | ✓ PASS |
| Prod security audit gate | `node scripts/audit-prod.mjs` | Executed | exit 0; `6 advisories, 6 allowed, 0 problems` | ✓ PASS |
| Knip baseline match | `node scripts/check-knip-baseline.mjs` | Executed | exit 0; `knip-baseline: 67 rows match` | ✓ PASS |
| AnalogJS v3 + Vitest spot check | `pnpm --filter @hestia/web exec vitest run src/app/core/theme/theme.service.spec.ts` | Executed | exit 0; `1 passed (1), Tests 8 passed (8)` | ✓ PASS |
| Full coverage, lint, format | `test:coverage`, `pnpm knip`, `pnpm lint`, `pnpm format:check` | Summary (`29-02-SUMMARY.md`) | 58/58 files (377/377 tests), 93.53/80.75/91.1/94.86%, 0 lint/format errors | ✓ PASS (recorded) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| `UPG-01` | `29-01-PLAN.md` | Upgrade `apps/web` core Angular packages 19.x → 21.x with clean `pnpm install` and `tsc --noEmit`. | ✓ SATISFIED | `apps/web/package.json` (`^21.2.28` / `^21.2.34`, `@angular/platform-browser-dynamic` removed, local `typescript ~5.9.3`); `tsc --version` = `5.9.3`; `typecheck` exit 0; commit `5e4da55`. |
| `UPG-02` | `29-01-PLAN.md` | Upgrade aligned ecosystem packages (`@angular/material`, `@angular/cdk`, TanStack Query, AnalogJS, Testing Library, `typescript`, `zone.js`) and resolve breaking API/Sass changes with zero `.css` / `::ng-deep`. | ✓ SATISFIED | `apps/web/package.json` upgraded; `DOCUMENT` moved to `@angular/core`; TanStack v5 stable factory APIs migrated; `provideNoopAnimations`/`provideAnimationsAsync`/`TestBed.flushEffects` removed; 0 `.css` / `::ng-deep` matches in `apps/web/src`. |
| `UPG-03` | `29-02-PLAN.md` | Update runtime/test config so `pnpm --filter @hestia/web build` succeeds within ≤350 KB gzipped budget. | ✓ SATISFIED | `test-setup.ts` uses `setupTestBed({ zoneless: false })`; `SHELL_BUDGET_BYTES` unchanged at `350 * 1024`; live build succeeded at `303.3 KB gzipped`. |
| `UPG-04` | `29-02-PLAN.md` | Remove all 12 Angular 19.x EOL GHSAs from `scripts/audit-allowlist.json` (only 6 `domutils` remain) and pass audit gate cleanly. | ✓ SATISFIED | `df11b81` removed all 12 Angular GHSAs; live `node scripts/audit-prod.mjs` exited 0 (`6 advisories, 6 allowed, 0 problems`). |

### Anti-Patterns / Deprecation Scan

Live `Select-String` scan across `apps/web/src/**/*.{ts,html,scss}` returned **0 matches** for:
- `::ng-deep`
- `DOCUMENT` imported from `@angular/common`
- `@angular/animations`
- `provideNoopAnimations`
- `provideAnimationsAsync`
- `flushEffects`

### Open / Non-Blocking Notes (for Phase 30/31 Awareness)

1. **`@angular/animations` unused dependency:** Remains listed in `apps/web/package.json` with zero imports in `apps/web/src/`. Non-blocking (app shell is 303.3 KB vs 350 KB budget; Knip baseline matches at 67 rows); candidate for pruning in a future cleanup or Phase 31 housekeeping pass.
2. **Optional peer warning:** `@angular/build@21.2.34` declares optional peer `vitest@^4.0.8` while the workspace uses `vitest@5.0.1` (non-blocking; tests and coverage run cleanly). Noted for Phase 31 awareness.
3. **Node engine warning:** Pre-existing warning (`wanted >=24 <25`, current `v26.13.1`).
4. **Tracking docs to update by orchestrator:** `REQUIREMENTS.md` (`UPG-01`..`UPG-04`), `ROADMAP.md` (`29-01`/`29-02` progress), and `STATE.md` still show pending/in-progress until phase closeout.

### Human Verification Required

None. All Phase 29 requirements are deterministically verified by code inspection, build/audit/baseline execution, and unit test execution.

### Gaps Summary

No gaps found. All Phase 29 requirements (`UPG-01`, `UPG-02`, `UPG-03`, `UPG-04`) and success criteria are satisfied.

---

_Verified: 2026-12-23T16:17:30Z_
_Verifier: the agent (gsd-verifier)_
