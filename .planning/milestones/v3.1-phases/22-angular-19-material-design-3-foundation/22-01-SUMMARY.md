---
phase: 22-angular-19-material-design-3-foundation
plan: 01
subsystem: web
tags: [angular, material-design-3, vitest, standalone, tracer]
requires: []
provides:
  - Angular 19 Standalone application shell with `@angular/build:application`
  - Material Design 3 SCSS Warm Terracotta theme with custom tokens and typography
  - Vitest + AnalogJS + Testing Library JSDOM component test harness
  - TypeScript workspace path mappings to `@hestia/*` packages
  - Core client config environment reader
affects:
  - apps/web
tech-stack:
  added:
    - "@angular/core@19.2.25"
    - "@angular/material@19.2.19"
    - "@angular/cdk@19.2.19"
    - "@analogjs/vite-plugin-angular@1.13.0"
    - "@analogjs/vitest-angular@1.13.0"
    - "@testing-library/angular@17.4.0"
    - "@testing-library/jest-dom@7.0.1"
  patterns:
    - Angular 19 standalone component architecture bootstrapping with `ApplicationConfig`
    - Material 3 theme configuration compiling via `@angular/material` Sass API with custom primary tones
    - Icon registry SVG literal loading via `MatIconRegistry` and `DomSanitizer`
    - Vitest JSDOM environment with `@analogjs/vitest-angular/setup-zone` and `TestBed.initTestEnvironment`
key-files:
  created:
    - apps/web/angular.json
    - apps/web/tsconfig.app.json
    - apps/web/tsconfig.spec.json
    - apps/web/public/manifest.webmanifest
    - apps/web/src/index.html
    - apps/web/src/main.ts
    - apps/web/src/app/app.config.ts
    - apps/web/src/app/app.routes.ts
    - apps/web/src/app/app.component.ts
    - apps/web/src/app/app.component.spec.ts
    - apps/web/src/app/core/config/config.ts
    - apps/web/src/app/core/config/config.spec.ts
    - apps/web/src/app/core/icons/icons.ts
    - apps/web/src/app/core/icons/icon-registry.ts
    - apps/web/src/app/core/offline/query-persister.ts
    - apps/web/src/styles/_theme-colors.scss
    - apps/web/src/styles/theme.scss
  modified:
    - apps/web/package.json
    - apps/web/tsconfig.json
    - apps/web/vite.config.ts
    - apps/web/src/test-setup.ts
decisions:
  - "Pin TypeScript in apps/web to ~5.8.2 because Angular 19 compiler requires TypeScript >=5.5.0 <5.9.0 while root monorepo uses 6.0.3."
  - "Use aliased @tanstack/angular-query-experimental@^5.60.0 for Angular 19 compatibility because @tanstack/angular-query@5.108+ requires Angular 20 (@angular/core DOCUMENT export)."
  - "Configure deployUrl: '/' in angular.json to ensure build emitted assets match check-build.mjs script/link path leading-slash regex."
  - "Include node types in apps/web/tsconfig.app.json to support @hestia/shared NodeJS.ProcessEnv namespace during application builds."
metrics:
  duration: 48m
  completed_date: "2026-11-24T16:21:00Z"
status: complete
actuals:
  tokens: 9815
  tasks: 3
  commits: 4
plan_head_before: 5a91982390d0f2cb57a396c7c5982d335db63869
plan_head_after: 618fdd75b577173bfdd7d85d10e64372249440d7
---

# Phase 22 Plan 01: Angular 19 Standalone Architecture Tracer Summary

Angular 19 Standalone application tracer slice with Material Design 3 Warm Terracotta theme, Vitest JSDOM component harness, and monorepo path mapping configuration.

## Key Deliverables Built & Verified

1. **Angular 19 Application Tracer**:
   - Replaced legacy React and Tailwind toolchain with standalone Angular 19 and `@angular/material` 19.
   - Authored `apps/web/angular.json` with `@angular/build:application` targeting `apps/web/dist` directly.
   - Built Warm Terracotta Material 3 theme (`_theme-colors.scss`, `theme.scss`) using `mat.define-theme`.
   - Verified app shell gzipped size at **98.0 KB** (well within the 200 KB budget).
   - Validated build artifact integrity with `apps/web/scripts/check-build.mjs`.

2. **Vitest Angular 19 DOM Testing Setup**:
   - Installed `@analogjs/vite-plugin-angular`, `@analogjs/vitest-angular`, and `@testing-library/angular`.
   - Configured `apps/web/vite.config.ts` with AnalogJS plugin, JSDOM environment, and test setup.
   - Initialized Angular TestBed in `src/test-setup.ts` using `BrowserDynamicTestingModule` and `platformBrowserDynamicTesting`.
   - Authored and verified `src/app/app.component.spec.ts` mounting `AppComponent` and asserting the application title.

3. **Workspace Path Mappings and Client Config**:
   - Configured `apps/web/tsconfig.json` path mappings for `@hestia/shared`, `@hestia/matching`, and `@hestia/recurrence`.
   - Implemented `src/app/core/config/config.ts` providing dynamic getters reading `import.meta.env` and fallback environment access.
   - Authored and verified unit tests in `src/app/core/config/config.spec.ts`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking Issue] TypeScript version constraint for Angular 19 Compiler**
- **Found during:** Task 1
- **Issue:** Angular 19 compiler requires TypeScript `>=5.5.0 and <5.9.0`, but root monorepo had TypeScript `6.0.3`.
- **Fix:** Added pinned `"typescript": "~5.8.2"` in `apps/web/package.json` devDependencies.
- **Files modified:** `apps/web/package.json`
- **Commit:** `13f640a`

**2. [Rule 3 - Blocking Issue] TanStack Angular Query Angular 19 compatibility**
- **Found during:** Task 1
- **Issue:** `@tanstack/angular-query@5.108+` imports `DOCUMENT` from `@angular/core` which is an Angular 20 feature, failing Angular 19 builds.
- **Fix:** Installed aliased `"@tanstack/angular-query": "npm:@tanstack/angular-query-experimental@^5.60.0"` which imports `DOCUMENT` from `@angular/common`.
- **Files modified:** `apps/web/package.json`
- **Commit:** `13f640a`

**3. [Rule 1 - Bug] Check-build.mjs leading slash requirement**
- **Found during:** Task 1
- **Issue:** `apps/web/scripts/check-build.mjs` checks for `(?:src|href)="\/...`, but default Angular builder output emitted relative asset paths without leading slash.
- **Fix:** Configured `"deployUrl": "/"` in `apps/web/angular.json`.
- **Files modified:** `apps/web/angular.json`
- **Commit:** `13f640a`

**4. [Rule 3 - Blocking Issue] Vitest 0 tests detected due to tsconfig selection in AnalogJS plugin**
- **Found during:** Task 2
- **Issue:** `@analogjs/vite-plugin-angular` defaults to `tsconfig.app.json` when `process.env.NODE_ENV !== 'test'`, which excluded spec files and caused Vitest to execute empty transforms.
- **Fix:** Explicitly passed `{ tsconfig: './tsconfig.spec.json' }` to `angular(...)` in `apps/web/vite.config.ts`, and updated `tsconfig.spec.json` and `tsconfig.json` include/exclude patterns so spec and test files are found by ESLint project service.
- **Files modified:** `apps/web/vite.config.ts`, `apps/web/tsconfig.json`, `apps/web/tsconfig.spec.json`
- **Commit:** `4547e47`

**5. [Rule 1 - Bug] App build NodeJS namespace resolution**
- **Found during:** Verification
- **Issue:** `apps/web/tsconfig.app.json` had `"types": []`, causing `Cannot find namespace 'NodeJS'` when resolving `@hestia/shared` types in server config, and `Cannot find name 'process'` in browser bundle.
- **Fix:** Added `"types": ["node"]` to `tsconfig.app.json` and accessed process via `globalThis` in `config.ts`.
- **Files modified:** `apps/web/tsconfig.app.json`, `apps/web/src/app/core/config/config.ts`
- **Commit:** `618fdd7`

## Known Stubs

| File | Line | Reason |
| --- | --- | --- |
| `apps/web/src/app/core/offline/query-persister.ts` | 6 | `createCachePersister` stub wraps `idb-keyval` for TanStack Query persister interface; persistence lifecycle and hydration will be wired in Plan 22-03. |
| `apps/web/src/app/app.routes.ts` | 3 | Initial empty route table `export const routes: Routes = []`; application routes will be registered across Phase 23 and Phase 24. |

## Verification Results

- `pnpm --filter @hestia/web build`: Succeeded in 3.5s.
- `node apps/web/scripts/check-build.mjs`: `App shell 98.0 KB gzipped (budget 200 KB); magic link off, as built.`
- `pnpm --filter @hestia/web test`: 2 test files, 3 tests passed.
- `pnpm --filter @hestia/web typecheck`: 0 errors.

## Self-Check: PASSED
- FOUND: apps/web/angular.json
- FOUND: apps/web/tsconfig.app.json
- FOUND: apps/web/tsconfig.spec.json
- FOUND: apps/web/src/app/app.component.ts
- FOUND: apps/web/src/app/app.component.spec.ts
- FOUND: apps/web/src/app/core/config/config.ts
- FOUND: apps/web/src/app/core/config/config.spec.ts
- FOUND commit 13f640a
- FOUND commit 4547e47
- FOUND commit 39c4d66
- FOUND commit 618fdd7
