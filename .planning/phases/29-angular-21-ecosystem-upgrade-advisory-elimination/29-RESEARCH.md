# Phase 29: Angular 21 Ecosystem Upgrade & Advisory Elimination - Research

**Researched:** 2026-12-23
**Domain:** Angular 19 → 20 → 21 frontend upgrade, Material Design 3 Sass theming, TanStack Angular Query, AnalogJS/Vitest test toolchain, pnpm security audit gate
**Confidence:** MEDIUM-HIGH

> **Note on verification scope:** In-repo files were read verbatim via `read_file`. External ecosystem requirements were verified via official docs search (`angular.dev`, `material.angular.dev`, `tanstack.com`, `analogjs.org`). Exact latest patch versions on npm, `pnpm install` peer resolution, and `gsd_run query package-legitimacy check` were **not** executed in the researcher subagent (no shell tool available) and are confirmed in the live registry check below.

## Summary

Upgrading `apps/web` from Angular 19.2.x to Angular 21.x eliminates all 12 Angular 19 EOL GHSA advisories currently allowlisted in `scripts/audit-allowlist.json` while keeping the 6 upstream `domutils`/`cheerio@1.2.0` entries untouched. The repository already satisfies Angular 21's Node.js (`>=24 <25`) and Vite (`8.3.0`) prerequisites, and `apps/web` already uses standalone components and `@if`/`@else` control flow.

The upgrade must step through **Angular 20 first, then Angular 21** (single major hop per `ng update` per official guidance). Four concrete architectural shifts require attention during the upgrade: (1) pinning `typescript` to `~5.9.x` in `apps/web` (Angular 21 requires `>=5.9.0 <6.0.0`, while root `package.json` is on `6.0.3`), (2) explicitly adding `provideZoneChangeDetection()` in `app.config.ts` and `setupTestBed({ zoneless: false })` in `src/test-setup.ts` because Angular 21 defaults to zoneless while `ANG-01` defers zoneless migration, (3) replacing deprecated `BrowserDynamicTestingModule`/`platformBrowserDynamicTesting` imports in `src/test-setup.ts` and `DOCUMENT` from `@angular/common` in `theme.service.ts`, and (4) un-aliasing `@tanstack/angular-query` from `npm:@tanstack/angular-query-experimental` to the stable `@tanstack/angular-query` package (requires Angular `>=20.1`).

**Primary recommendation:** Execute a clean two-hop upgrade (`19 → 20 → 21`) on `apps/web`, keep `zone.js` explicitly enabled (`provideZoneChangeDetection()` + `setupTestBed({ zoneless: false })`), pin `typescript: ~5.9.x` locally in `apps/web`, switch `@tanstack/angular-query` to the stable package, upgrade `@analogjs/*` to `v3.x` and `@testing-library/angular` to `v19.x`, remove the 12 Angular 19 GHSAs from `scripts/audit-allowlist.json`, and validate with `typecheck`, `build` (including `check-build.mjs`), `test:coverage`, and `node scripts/audit-prod.mjs`.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| UPG-01 | Upgrade `apps/web` core Angular packages (`@angular/core`, `@angular/common`, `@angular/compiler`, `@angular/compiler-cli`, `@angular/router`, `@angular/animations`, `@angular/platform-browser`, `@angular/platform-browser-dynamic`, `@angular/service-worker`, `@angular/build`, `@angular/cli`) from 19.x to 21.x with clean `pnpm install` and `tsc --noEmit`. | Two-hop `19 → 20 → 21` upgrade matrix, `typescript ~5.9.x` constraint (avoiding root TS 6.0.3), explicit `provideZoneChangeDetection()`, `DOCUMENT` import move (`@angular/common` → `@angular/core`), and `BrowserTestingModule` replacement. |
| UPG-02 | Upgrade aligned ecosystem packages (`@angular/material`, `@angular/cdk`, `@tanstack/angular-query-experimental`, `@analogjs/vite-plugin-angular`, `@analogjs/vitest-angular`, `@testing-library/angular`, `typescript`, `zone.js`) to Angular 21-compatible versions and resolve any breaking API or M3 Sass theming changes with zero bespoke `.css` files and zero `::ng-deep`. | `@angular/material`/`cdk` `^21.x`, `theme.scss` M3 modernization (`mat.core()` / `mat.define-theme()` vs `mat.theme()`), stable `@tanstack/angular-query`, `@analogjs/*` `v3.x` (`setupTestBed({ zoneless: false })`), `@testing-library/angular` `^19.x`. |
| UPG-03 | Update Angular 21 runtime/test configuration (`angular.json`, `vite.config.ts`, `app.config.ts`, `tsconfig*.json`, `scripts/check-build.mjs`) so `pnpm --filter @hestia/web build` succeeds within app-shell gzipped budget (≤350 KB). | Inspected all config files verbatim; documented `check-build.mjs` ratchets (350 KB budget, magic-link copy lazy check, forbidden external hosts, zero `.css`, zero non-theme `.scss`, zero `::ng-deep`). |
| UPG-04 | Remove all 12 Angular 19.x EOL GHSA entries from `scripts/audit-allowlist.json` so only the 6 upstream `domutils`/`cheerio` entries remain, and pass the audit gate cleanly with zero new allowlist entries. | Exact line-by-line inventory of all 12 Angular 19 GHSAs (`scripts/audit-allowlist.json:3-74`) and the 6 retained `domutils` entries (`scripts/audit-allowlist.json:75-110`), plus `scripts/audit-prod.mjs` behavior verification. |

## Project Constraints (from GEMINI.md)

`GEMINI.md` contains only the header `# Project Assistant Guidelines: Hestia` (`[VERIFIED: GEMINI.md:1]`). Operational constraints come from `REQUIREMENTS.md`, `STATE.md`, and `apps/web/scripts/check-build.mjs`:
- Zero bespoke `.css` files in `apps/web/src/` (`[VERIFIED: apps/web/scripts/check-build.mjs:118-120]`).
- Zero non-theme `.scss` files outside `apps/web/src/styles/` (`[VERIFIED: apps/web/scripts/check-build.mjs:121-123]`).
- Zero `::ng-deep` in any `.ts`, `.scss`, or `.html` file under `apps/web/src/` (`[VERIFIED: apps/web/scripts/check-build.mjs:124-126]`).
- App-shell gzipped budget ≤ `350 KB` (`SHELL_BUDGET_BYTES = 350 * 1024`) (`[VERIFIED: apps/web/scripts/check-build.mjs:21]`).
- Forbidden external hosts (`cdn.jsdelivr.net`, `fonts.googleapis.com`, `fonts.gstatic.com`) must not appear in built assets (`[VERIFIED: apps/web/scripts/check-build.mjs:103-112]`).
- Coverage thresholds in `apps/web/vite.config.ts:36`: `statements: 85, branches: 80, functions: 80, lines: 85` (`[VERIFIED: apps/web/vite.config.ts:36]`).
- Zero new allowlist entries in `scripts/audit-allowlist.json` (`UPG-04`).
- Zoneless migration is explicitly **out of scope / deferred** (`ANG-01` in `REQUIREMENTS.md:36`).

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Angular 21 framework, router, signals, change detection | Browser / Client (`apps/web`) | — | SPA runtime executed in user browser. |
| Material 3 Sass theming (`theme.scss`, `_theme-colors.scss`) | Build / Static (`apps/web/scripts/build.mjs`) | Browser / Client | Compiled at build time by `@angular/build:application` + `sass` into CSS custom properties (`--mat-sys-*`). |
| Service Worker (`ngsw-config.json` / `ngsw-worker.js`) | Browser / Client (SW) | Build / Static | Generated by `@angular/service-worker` at build time and registered in `app.config.ts`. |
| TanStack Query cache & IDB persistence | Browser / Client (`apps/web`) | Database / Storage (IndexedDB) | Client-side server-state caching persisted via `idb-keyval`. |
| Vitest + AnalogJS test runner | CI / Tooling (`apps/web/vite.config.ts`) | — | Unit and harness test execution in `jsdom`. |
| Audit gate (`scripts/audit-prod.mjs`) | CI / Hygiene | — | Verifies `pnpm audit --prod --json` against `scripts/audit-allowlist.json`. |

## Current State Inventory (Verbatim from Repo)

### Current `apps/web/package.json` (`[VERIFIED: apps/web/package.json:1-54]`)
- `dependencies`:
  - `"@angular/animations": "^19.2.0"`
  - `"@angular/cdk": "^19.2.0"`
  - `"@angular/common": "^19.2.0"`
  - `"@angular/compiler": "^19.2.0"`
  - `"@angular/core": "^19.2.0"`
  - `"@angular/material": "^19.2.0"`
  - `"@angular/platform-browser": "^19.2.0"`
  - `"@angular/router": "^19.2.0"`
  - `"@angular/service-worker": "^19.2.0"`
  - `"@tanstack/angular-query": "npm:@tanstack/angular-query-experimental@^5.60.0"`
  - `"@tanstack/query-async-storage-persister": "^5.60.0"`
  - `"@tanstack/query-persist-client-core": "5.108.4"`
  - `"tslib": "^2.8.1"`
  - `"zone.js": "~0.15.0"`
- `devDependencies`:
  - `"@analogjs/vite-plugin-angular": "1.13.0"`
  - `"@analogjs/vitest-angular": "1.13.0"`
  - `"@angular/build": "^19.2.0"`
  - `"@angular/cli": "^19.2.0"`
  - `"@angular/compiler-cli": "^19.2.25"`
  - `"@angular/platform-browser-dynamic": "^19.2.25"`
  - `"@testing-library/angular": "17.4.0"`
  - `"@testing-library/dom": "10.4.2"`
  - `"@testing-library/jest-dom": "7.0.1"`
  - `"@vitest/coverage-v8": "5.0.1"`
  - `"jsdom": "30.1.0"`
  - `"sass": "^1.85.0"`
  - `"typescript": "~5.8.2"`
  - `"vite": "8.3.0"`
  - `"vitest": "5.0.1"`

### Root `package.json` (`[VERIFIED: package.json:5-58]`)
- `"packageManager": "pnpm@10.34.5"`
- `"engines": { "node": ">=24 <25" }`
- Root `devDependencies` includes `"typescript": "6.0.3"`, `"vitest": "5.0.1"`, `"knip": "6.41.0"`, `"eslint": "10.11.0"`.
- Root `pnpm.overrides` includes `"esbuild": "0.28.2"`, `"ip-address": "10.7.4"`, `"undici@7": "7.30.1"`, `"fast-uri@4": "4.2.3"`, `"fast-uri@3": "3.1.9"`, `"css-what": ">=8.1.0"`, `"parse5": ">=8.1.1"`, `"semver@7": ">=7.8.6"`.

### Exact Allowlist Inventory (`[VERIFIED: scripts/audit-allowlist.json:1-112]`)
**12 Angular 19 EOL GHSAs to remove (lines 3–74, all expire `2027-03-31`):**
1. `GHSA-qxh6-94w6-9r5p` (`@angular/service-worker`)
2. `GHSA-48r7-hpm6-gfxm` (`@angular/common`)
3. `GHSA-39pv-4j6c-2g6v` (`@angular/common`)
4. `GHSA-58w9-8g37-x9v5` (`@angular/compiler`)
5. `GHSA-rgjc-h3x7-9mwg` (`@angular/core`)
6. `GHSA-jhpw-976m-542j` (`@angular/common`)
7. `GHSA-jj27-h5hq-8x99` (`@angular/core`)
8. `GHSA-p297-fm68-3q8c` (`@angular/common`)
9. `GHSA-hh8m-fm6v-7cvg` (`@angular/compiler`)
10. `GHSA-ff3f-86qr-9cv3` (`@angular/router`)
11. `GHSA-62vg-58rm-qff7` (`@angular/router`)
12. `GHSA-jfgx-762w-99vr` (`@angular/common`)

**6 `domutils` entries to KEEP (lines 75–110, all expire `2027-03-31`, `cheerio@1.2.0`):**
1. `GHSA-42h4-gpjh-8xhf` (`domutils`)
2. `GHSA-qx47-vpjg-465w` (`domutils`)
3. `GHSA-f3vc-4w2g-4762` (`domutils`)
4. `GHSA-5pwf-qwq7-cwxj` (`domutils`)
5. `GHSA-pvqx-4ghw-x6gp` (`domutils`)
6. `GHSA-67qx-9g9r-35qr` (`domutils`)

## Standard Stack (Target Angular 21 Matrix)

### Core
| Library | Target Range | Purpose | Provenance / Notes |
|---------|--------------|---------|--------------------|
| `@angular/core`, `common`, `compiler`, `router`, `platform-browser`, `service-worker` | `^21.x` | Core Angular 21 runtime | `[CITED: angular.dev]` — verify exact latest 21.x patch via `npm view` in Wave 0. |
| `@angular/compiler-cli`, `@angular/build`, `@angular/cli` | `^21.x` | AOT compiler & Vite/esbuild builder | `[CITED: angular.dev]` — match exact major/minor with core. |
| `@angular/material`, `@angular/cdk` | `^21.x` | M3 components, overlays, harnesses, drag-drop, breakpoints | `[CITED: material.angular.dev]` — match major with core. |
| `@angular/animations` | `^21.x` (or remove if unused) | Legacy animations | `[CITED: angular.dev]` — deprecated in v20.2 (removal targeted v23). Keep at `^21.x` if keeping `provideAnimationsAsync()`, or remove both if verified clean. |
| `@angular/platform-browser-dynamic` | Remove (or `^21.x` only if needed) | Legacy JIT testing/bootstrap | `[CITED: angular.dev]` — deprecated for testing (`BrowserDynamicTestingModule` → `BrowserTestingModule` in `@angular/platform-browser/testing`). |
| `typescript` (in `apps/web`) | `~5.9.x` (`>=5.9.0 <6.0.0`) | TypeScript compiler for Angular 21 | `[CITED: angular.dev]` — **CRITICAL**: do not bump `apps/web` to root's `6.0.3`. |
| `zone.js` | `~0.15.x` or `~0.16.x` | Zone-based CD until `ANG-01` | Verify exact peer dep of `@angular/core@21` via `npm view @angular/core@21 peerDependencies`. |
| `rxjs` | `^7.4.0` (unchanged / transitive) | Reactive streams | `[CITED: angular.dev]` — Angular 21 supports `^6.5.3 \|\| ^7.4.0`. |

### Supporting Ecosystem
| Library | Target Range | Purpose | Provenance / Notes |
|---------|--------------|---------|--------------------|
| `@tanstack/angular-query` | `^5.x` (remove `npm:@tanstack/angular-query-experimental` alias) | Signal-based server-state caching | `[CITED: tanstack.com]` — stable package requires Angular `>=20.1`. Verify exact latest 5.x version via `npm view`. |
| `@analogjs/vite-plugin-angular` | `^3.x` | Vite plugin for Angular compilation | `[CITED: analogjs.org]` — Analog v3 supports Angular `^21.0.0` and Vite `^7.0.0 \|\| ^8.0.0` (repo already has `vite: 8.3.0`). |
| `@analogjs/vitest-angular` | `^3.x` | Vitest Angular setup helpers | `[CITED: analogjs.org]` — use `setupTestBed({ zoneless: false })` after `setup-zone`. |
| `@testing-library/angular` | `^19.x` | Component testing utilities | `[CITED: bsky.app / testing-library]` — v19 adds Angular 21 peer compatibility. Verify exact version via `npm view`. |
| `vite` / `vitest` / `@vitest/coverage-v8` | Keep `8.3.0` / `5.0.1` unless peer conflict | Test & dev server toolchain | `[VERIFIED: apps/web/package.json:45-52]` — watch for peer conflicts with `@analogjs/*` v3 and `@angular/build@21`. |
| `sass` | `^1.85.0` (already installed) | SCSS compilation for Material 3 | `[VERIFIED: apps/web/package.json:49]`. |

## Architecture Patterns & Required Code Changes

### 1. Explicit Zone.js Change Detection (`apps/web/src/app/app.config.ts`)
Angular 21 defaults new/unconfigured apps to zoneless change detection (`[CITED: angular.dev]`). Because `apps/web` retains `zone.js` (`polyfills: ["zone.js"]` in `apps/web/angular.json:25`) and `ANG-01` defers zoneless migration, add `provideZoneChangeDetection({ eventCoalescing: true })` to `appConfig.providers`:
```ts
// apps/web/src/app/app.config.ts
import {
  ApplicationConfig,
  provideAppInitializer,
  provideZoneChangeDetection,
  inject,
  isDevMode,
} from '@angular/core';
```
And migrate `provideTanStackQuery`:
- Current (`app.config.ts:31-36`): `provideTanStackQuery(new QueryClient({ ... }), withPersistQueryClient(...))`
- Stable `@tanstack/angular-query` (`[CITED: tanstack.com]`): accepts factory `provideTanStackQuery(() => new QueryClient({ ... }), ...)` — verify exact overload and verify `provideIsRestoring`, `queryFeature`, `PersistQueryClientFeature` exports used in `apps/web/src/app/core/offline/query-persister.ts:11-16`.

### 2. Test Environment Setup (`apps/web/src/test-setup.ts`)
Current (`[VERIFIED: apps/web/src/test-setup.ts:1-10]`):
```ts
import '@analogjs/vitest-angular/setup-zone';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import '@testing-library/jest-dom/vitest';
import { vi, type MockInstance } from 'vitest';

getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
```
Upgrade target for Angular 21 + `@analogjs/vitest-angular` v3 (`[CITED: analogjs.org]`, `[CITED: angular.dev]`):
- Option A (Analog v3 helper, recommended):
  ```ts
  import '@angular/compiler';
  import '@analogjs/vitest-angular/setup-zone';
  import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
  import '@testing-library/jest-dom/vitest';
  import { vi, type MockInstance } from 'vitest';

  setupTestBed({ zoneless: false });
  ```
- Option B (Manual TestBed replacement): switch `BrowserDynamicTestingModule`/`platformBrowserDynamicTesting` to `BrowserTestingModule`/`platformBrowserTesting` from `@angular/platform-browser/testing`.

### 3. `DOCUMENT` Import Relocation (`apps/web/src/app/core/theme/theme.service.ts`)
Current (`[VERIFIED: apps/web/src/app/core/theme/theme.service.ts:2]`):
`import { DOCUMENT } from '@angular/common';`
Angular 20/21 target (`[CITED: angular.dev]`):
`import { DOCUMENT } from '@angular/core';`
*(Check for any other occurrences of `DOCUMENT` from `@angular/common` across `apps/web/src/` during execution.)*

### 4. Material 3 Sass Theming (`apps/web/src/styles/theme.scss`)
Current (`[VERIFIED: apps/web/src/styles/theme.scss:1-80]`):
- Calls `@include mat.core();` (line 4) — deprecated/no-op in newer Material (`[CITED: github.com/angular/components]`).
- Uses `mat.define-theme(...)` (lines 7, 29) and passes it to both `@include mat.theme($light-theme);` (line 52) and `@include mat.system-level-colors($light-theme);` (line 53) and `@include mat.system-level-colors($dark-theme);` (line 59).
- Uses `@include mat.button-overrides(...)` (lines 63–70) and `@include mat.card-overrides(...)` (lines 72–77).
**Guidance:** Test `theme.scss` immediately after upgrading `@angular/material@21`. If Sass emits deprecation errors or missing-mixin errors on `mat.core()` / `mat.define-theme()` / `mat.system-level-colors()`, migrate cleanly to `html { color-scheme: light; @include mat.theme((...)); }` + `html.dark-theme { color-scheme: dark; @include mat.theme((...)); }` (keeping `html.dark-theme` toggling intact because Phase 30 POL-01 and E2E depend on it).

### 5. `provideAnimationsAsync()` & `@angular/animations`
- Current (`[VERIFIED: apps/web/src/app/app.config.ts:3,22]`): `provideAnimationsAsync()` from `@angular/platform-browser/animations/async`.
- Deprecated in Angular 20.2 (scheduled for removal in Angular 23) (`[CITED: angular.dev]`).
- Angular Material 19.2+/20+ no longer strictly requires `@angular/animations`.
- **Strategy:** First get a green build/test baseline on Angular 21 keeping `@angular/animations@21` (if zero issues), OR remove `provideAnimationsAsync()` + `@angular/animations` if all overlays/tests/E2E pass cleanly (also saves bundle bytes toward the 350 KB budget).

### 6. Two-Hop Upgrade Strategy (`19 → 20 → 21`)
Official Angular guidance prohibits skipping major versions (`[CITED: angular.dev]`). In a pnpm workspace:
1. Run staged package bumps + `ng update --migrate-only` (or `ng update`) from 19 → 20, resolve compile/test issues, verify intermediate checkpoint.
2. Run staged package bumps + `ng update --migrate-only` (or `ng update`) from 20 → 21.
3. Also note `apps/web/scripts/build.mjs` runs `ng build --define=...` (`[VERIFIED: apps/web/scripts/build.mjs:19]`). Verify `--define` CLI flag syntax remains identical in `@angular/cli@21`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Angular 19 → 20 → 21 AST migrations | Manual find-and-replace for all Angular APIs | `ng update @angular/core@20 ...` then `@21` | Official schematics handle `document-core`, `afterRender` → `afterEveryRender`, and config adjustments. |
| TanStack experimental → stable migration | Hand-guessing internal renames | `ng generate @tanstack/angular-query:migrate-from-experimental` (or verify against stable v5 docs) | Automatically updates imports and `provideTanStackQuery` factory signature. |
| Production advisory check | Parsing `pnpm audit` manually | `node scripts/audit-prod.mjs` | Already built into repo CI (`[VERIFIED: scripts/audit-prod.mjs:1-123]`). |
| Build & M3 ratchet checks | Ad-hoc grep checks | `pnpm --filter @hestia/web build` (`check-build.mjs`) | Enforces 350 KB shell budget, lazy magic-link copy, zero `.css`, zero non-theme `.scss`, zero `::ng-deep`. |

## Common Pitfalls

### Pitfall 1: TypeScript 6.0.3 Leakage from Root `package.json`
- **What goes wrong:** Root `package.json:45` has `"typescript": "6.0.3"`, while Angular 21 requires `>=5.9.0 <6.0.0`.
- **How to avoid:** Explicitly keep `"typescript": "~5.9.x"` in `apps/web/package.json` devDependencies and ensure `pnpm --filter @hestia/web exec tsc --version` prints `5.9.x`.

### Pitfall 2: Silent Zoneless Regression
- **What goes wrong:** Angular 21 defaults to zoneless. Forgetting `provideZoneChangeDetection()` in `app.config.ts` causes async callbacks outside Signals (e.g., MutationCache/timers/third-party callbacks) to stop triggering change detection.
- **How to avoid:** Add `provideZoneChangeDetection({ eventCoalescing: true })` to `app.config.ts` and `setupTestBed({ zoneless: false })` in `src/test-setup.ts`.

### Pitfall 3: Bundle Budget Regression (`check-build.mjs` 350 KB gzipped)
- **What goes wrong:** Angular 21 + Material 21 + `zone.js` + `@tanstack/angular-query` delta may shift gzipped app-shell size.
- **How to avoid:** Measure `App shell X KB gzipped (budget 350 KB)` immediately after building. If close to or over 350 KB, removing unused `@angular/animations` / `provideAnimationsAsync()` and `@angular/platform-browser-dynamic` is the first lever before touching any budget constant.

### Pitfall 4: Vite 8 / Vitest 5 / AnalogJS v3 Peer Conflicts
- **What goes wrong:** `apps/web/package.json` already pins `vite: 8.3.0`, `vitest: 5.0.1`, `jsdom: 30.1.0`. `@angular/build@21` or `@analogjs/*@3` may emit peer warnings or require matching `pnpm.overrides` / version adjustments.
- **How to avoid:** Inspect `pnpm install` peer dependency output carefully. Do not ignore unresolved peer errors.

### Pitfall 5: `console.error` / `NG0*` Fail-Fast in `src/test-setup.ts`
- **What goes wrong:** `apps/web/src/test-setup.ts:44-67` turns any `console.error` or `NG0\d+` `console.warn` into a **hard test failure**. Angular 21 or Material 21 deprecation/lifecycle warnings matching `NG0*` will fail tests immediately.
- **How to avoid:** Fix root causes of any new `NG0*` warnings (e.g., `NG0100`, `NG0912`, missing providers) rather than silencing the test-setup guard.

### Pitfall 6: `knip` Baseline Drift After Removing Packages
- **What goes wrong:** Removing `@angular/animations`, `@angular/platform-browser-dynamic`, or changing `@tanstack/angular-query` alias can trigger unused dependency or baseline findings in `pnpm knip` / `node scripts/check-knip-baseline.mjs`.
- **How to avoid:** Run `pnpm knip` and `node scripts/check-knip-baseline.mjs` after upgrading (`[VERIFIED: .github/workflows/ci.yml:167-172]`).

### Pitfall 7: `scripts/audit-prod.mjs` Strict Matching
- **What goes wrong:** Leaving stale/removed advisories in `scripts/audit-allowlist.json` logs `"matches no active advisory"`, while any remaining un-allowlisted Angular advisory fails the gate with exit code `1`.
- **How to avoid:** Remove all 12 Angular 19 GHSAs from `scripts/audit-allowlist.json` and verify `node scripts/audit-prod.mjs` exits `0` with only the 6 `domutils` advisories reported (`6 advisories, 6 allowed, 0 problems`).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Exact latest patch versions of `@angular/*@21`, `@angular/material@21`, `@tanstack/angular-query`, `@analogjs/*@3`, `@testing-library/angular@19`, `zone.js` | Standard Stack | Low — live `npm view` run below confirms exact versions. |
| A2 | `@tanstack/angular-query` stable still exports `provideIsRestoring`, `queryFeature`, `PersistQueryClientFeature` used in `apps/web/src/app/core/offline/query-persister.ts:11-16` | Architecture Patterns #1 | Medium — if renamed/removed in stable, `query-persister.ts` needs adaptation. |
| A3 | `mat.button-overrides` / `mat.card-overrides` token keys in `apps/web/src/styles/theme.scss:63-77` remain valid in `@angular/material@21` | Architecture Patterns #4 | Medium — verify with `pnpm --filter @hestia/web build`. |
| A4 | `vitest@5.0.1` + `vite@8.3.0` work cleanly with `@analogjs/vitest-angular@3.x` and `@angular/build@21` | Standard Stack / Pitfall 4 | Medium — peer dependency check during `pnpm install` will immediately confirm. |

## Validation Architecture

`workflow.nyquist_validation` is `true` (`[VERIFIED: .planning/config.json:21]`).

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest `5.0.1` + `@analogjs/vitest-angular` (upgrading to `^3.x`) + `@testing-library/angular` (upgrading to `^19.x`) |
| Config file | `apps/web/vite.config.ts` |
| Setup file | `apps/web/src/test-setup.ts` (`jsdom` `30.1.0`) |
| Quick run command | `pnpm --filter @hestia/web test` |
| Coverage command | `pnpm --filter @hestia/web test:coverage` |
| Thresholds | `statements: 85, branches: 80, functions: 80, lines: 85` (`[VERIFIED: apps/web/vite.config.ts:36]`) |

### Phase Requirements → Test Map
| Req ID | Behavior | Automated Command | Expected Pass Signal |
|--------|----------|-------------------|----------------------|
| UPG-01 | Clean install, Angular 21 core packages, zero TS errors | `pnpm install && pnpm --filter @hestia/web typecheck` | Exit 0; `tsc --noEmit` prints no errors; `pnpm --filter @hestia/web exec tsc --version` is `5.9.x`. |
| UPG-02 | Material 21/CDK 21, TanStack, AnalogJS, Testing Library aligned; zero `.css` / `::ng-deep` | `pnpm --filter @hestia/web test && pnpm --filter @hestia/web build` | Exit 0; all spec suites pass with zero `NG0*` / `console.error`; `check-build.mjs` reports no M3 ratchet violations. |
| UPG-03 | Angular 21 runtime/test config builds within app-shell budget | `pnpm --filter @hestia/web build` | Exit 0; prints `App shell <N> KB gzipped (budget 350 KB); magic link ...`. |
| UPG-04 | All 12 Angular 19 EOL GHSAs removed; only 6 `domutils` entries remain | `node scripts/audit-prod.mjs` | Exit 0; prints `audit-prod: 6 advisories, 6 allowed, 0 problems` (or fewer if upstream patched). |

### Sampling Rate
- **Per task commit:** `pnpm --filter @hestia/web typecheck && pnpm --filter @hestia/web test`
- **Per wave / phase gate:** `pnpm --filter @hestia/web build && pnpm --filter @hestia/web test:coverage && node scripts/audit-prod.mjs && pnpm knip && node scripts/check-knip-baseline.mjs && pnpm lint && pnpm format:check`

### Wave 0 Gaps
- Lock exact verified npm versions via `npm view` before editing `apps/web/package.json`.
- Confirm whether `apps/web/src/app/core/theme/theme.service.ts:2` is the only `@angular/common` `DOCUMENT` import in `apps/web/src/`.

## Security Domain

`security_enforcement` is `true` (`[VERIFIED: .planning/config.json:45]`).

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V14 Build & Supply Chain / Vulnerable Dependencies | **yes** | Removing 12 Angular 19 EOL GHSAs via upgrade to supported Angular 21; enforced by `node scripts/audit-prod.mjs` (`[VERIFIED: scripts/audit-prod.mjs:1-123]`). |
| V5 Input Validation / XSS / Compiler Sanitization | **yes** | Angular 21 template compiler & `DomSanitizer` (several removed GHSAs are `@angular/compiler` and `@angular/common` advisories). |
| V3/V4 Auth & Session | no change | Existing `AuthService` and `authGuard` preserved without semantic change. |

### Known Threat Patterns for This Upgrade
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Supply-chain / slopsquatted packages | Tampering | Verify exact registry versions & peer deps via `npm view` before pinning. |
| Stale EOL framework advisories | Elevation / Spoofing / XSS | Remove all 12 Angular 19 allowlist entries and assert `audit-prod.mjs` exits 0 with zero new allowlist additions. |
| External CDN/font regression breaking strict CSP | Information Disclosure / Tampering | Enforced by `check-build.mjs` `FORBIDDEN_EXTERNAL_HOSTS` check. |

## Sources

### Primary (HIGH confidence)
- In-repo files read verbatim: `package.json`, `apps/web/package.json`, `apps/web/angular.json`, `apps/web/tsconfig.json`, `apps/web/tsconfig.app.json`, `apps/web/tsconfig.spec.json`, `apps/web/vite.config.ts`, `apps/web/src/test-setup.ts`, `apps/web/src/main.ts`, `apps/web/src/app/app.config.ts`, `apps/web/src/app/app.component.ts`, `apps/web/src/app/app.routes.ts`, `apps/web/src/styles/theme.scss`, `apps/web/src/styles/_theme-colors.scss`, `apps/web/src/app/core/offline/query-persister.ts`, `apps/web/src/app/core/theme/theme.service.ts`, `apps/web/scripts/build.mjs`, `apps/web/scripts/check-build.mjs`, `apps/web/ngsw-config.json`, `scripts/audit-allowlist.json`, `scripts/audit-prod.mjs`, `.github/workflows/ci.yml`, `knip.json`, `tsconfig.base.json`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, `.planning/config.json`.
- `[CITED: angular.dev]` — Angular 21 Node (`^20.19 || ^22.12 || ^24`), TypeScript (`>=5.9.0 <6.0.0`), RxJS (`^6.5.3 || ^7.4.0`), zoneless default (`provideZoneChangeDetection()`), `DOCUMENT` moved to `@angular/core`, `BrowserTestingModule`/`platformBrowserTesting` replacement, `@angular/animations` deprecation (v20.2).
- `[CITED: analogjs.org]` — Analog v3.x supports Angular `^21.0.0` and Vite `^7 || ^8`, `setupTestBed({ zoneless: false })` with `@analogjs/vitest-angular/setup-zone`.
- `[CITED: tanstack.com]` — Stable `@tanstack/angular-query` replaces `@tanstack/angular-query-experimental`, requires Angular `>=20.1`, factory signature `provideTanStackQuery(() => new QueryClient())`.

### Secondary (MEDIUM confidence)
- `[CITED: material.angular.dev / github.com/angular/components]` — `mat.core()` deprecation and `mat.theme()` M3 styling evolution across Material 19–21.
- `[CITED: bsky.app / testing-library]` — `@testing-library/angular` v19 Angular 21 peer compatibility.

## Metadata

**Confidence breakdown:**
- In-repo config & allowlist inventory: HIGH (read verbatim)
- Angular 21 / AnalogJS / TanStack compatibility rules: HIGH (official docs search)
- Exact latest npm patch versions & Vite 8/Vitest 5 peer resolution: MEDIUM (pending live `npm view` / `pnpm install`)
- Material 21 Sass theming diff (`theme.scss`): MEDIUM (pending live `ng build`)

**Research date:** 2026-12-23
**Valid until:** 2027-01-22 (30 days; verify exact patch versions right before Wave 1)
