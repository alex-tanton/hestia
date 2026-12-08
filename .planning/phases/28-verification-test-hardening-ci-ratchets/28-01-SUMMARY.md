---
phase: 28-verification-test-hardening-ci-ratchets
plan: 01
subsystem: testing
tags: [vitest, angular-material, cdk-testing, harnesses, mocks, coverage]

requires:
  - phase: 23-shell-navigation-core-services
    provides: ShellComponent, TopBarComponent, SnackbarService, OfflineQueueService
provides:
  - Shared BreakpointObserver mock helper (createMockBreakpointObserver)
  - Shared browser/hardware API mocks (Notification, PushManager, AudioContext, vibrate, MediaStream, BarcodeDetector, idb-keyval)
  - Global console.error and NG0* fail-fast guard in test-setup.ts
  - Raised Vitest coverage thresholds (85/80/80/85) with src/app/testing/** excluded
  - Material Component Harness unit specs for Shell, TopBar, App, SnackbarService, and OfflineQueueService
affects: [28-02, 28-03, 28-04, 28-05, 28-06, 28-07, 28-08]

actuals:
  tokens: 13930
  tasks: 2
  commits: 2
  plan_head_before: 7e3ed5215fce44151148ed53088d060ef2fc1c36
  plan_head_after: 2dbf7e9013411765f72b84608ceedf8ac867371f

tech-stack:
  added: []
  patterns:
    - "Zone-patched Vitest globals (describe/it/beforeEach/afterEach) required for TestbedHarnessEnvironment ProxyZone"
    - "TestbedHarnessEnvironment.loader(fixture) for component controls and documentRootLoader(fixture) for CDK overlays"
    - "Global console.error and NG0* console.warn spy guard in test-setup.ts with TestBed.resetTestingModule() in afterEach"

key-files:
  created:
    - apps/web/src/app/testing/breakpoint.mock.ts
    - apps/web/src/app/testing/browser-apis.mock.ts
  modified:
    - apps/web/vite.config.ts
    - apps/web/src/test-setup.ts
    - apps/web/src/app/shell/shell.component.spec.ts
    - apps/web/src/app/shell/top-bar/top-bar.component.spec.ts
    - apps/web/src/app/app.component.spec.ts
    - apps/web/src/app/core/feedback/snackbar.service.spec.ts
    - apps/web/src/app/core/offline/offline-queue.service.spec.ts

key-decisions:
  - "Omit direct rxjs import in breakpoint.mock.ts and use @angular/cdk/layout BreakpointObserver return types so pnpm strict node_modules and tsc --noEmit succeed without adding rxjs as a direct dependency."
  - "Use zone-patched Vitest globals instead of importing describe/it/beforeEach/afterEach from 'vitest' in Angular harness specs so @analogjs/vitest-angular/setup-zone ProxyZone wraps async test execution."
  - "Clear SnackbarService queue in afterEach before dismissing so queued toasts do not open overlays against a destroyed TestBed injector (NG0205)."

patterns-established:
  - "Shared test helpers live in apps/web/src/app/testing/ and are excluded from v8 coverage."
  - "All Angular Material component and overlay assertions use TestbedHarnessEnvironment harnesses."

requirements-completed: [VERIFY-01]

coverage:
  - id: D1
    description: "Global console.error and NG0* runtime warning fail-fast guard in test-setup.ts"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/shell src/app/app.component.spec.ts src/app/core/feedback/snackbar.service.spec.ts src/app/core/offline/offline-queue.service.spec.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "Shared BreakpointObserver and browser/hardware API mocks under apps/web/src/app/testing/"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web exec tsc -p tsconfig.spec.json --noEmit"
        status: pass
    human_judgment: false
  - id: D3
    description: "Vitest coverage thresholds raised to 85/80/80/85 in apps/web/vite.config.ts"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "apps/web/vite.config.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "Shell, TopBar, App, SnackbarService, and OfflineQueueService refactored to Angular Material harnesses"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/shell src/app/app.component.spec.ts src/app/core/feedback/snackbar.service.spec.ts src/app/core/offline/offline-queue.service.spec.ts"
        status: pass
    human_judgment: false

duration: 9 min
completed: 2026-12-08
status: complete
---

# Phase 28 Plan 01: Unit Test Hardening Tracer & Shell/Core Harnesses Summary

**Established the Phase 28 unit-test hardening foundation with global `console.error`/`NG0*` fail-fast guards, shared `BreakpointObserver` and browser API mocks, 85/80/80/85 Vitest coverage thresholds, and strict Angular Material Component Test Harnesses across Shell, TopBar, App, SnackbarService, and OfflineQueueService.**

## Performance

- **Duration:** 9 min
- **Started:** 2026-12-08T15:49:07Z
- **Completed:** 2026-12-08T15:58:22Z
- **Tasks:** 2
- **Files modified:** 9

## Accomplishments
- Created `apps/web/src/app/testing/breakpoint.mock.ts` (`createMockBreakpointObserver`) supporting `<600px`, `>=600px`, `<840px`, and `>=840px` reactive transitions without direct `rxjs` imports.
- Created `apps/web/src/app/testing/browser-apis.mock.ts` with deterministic, restorable mocks for `Notification`/`PushManager`, `AudioContext`/`navigator.vibrate`, `MediaStream`, `BarcodeDetector`, and `idb-keyval`.
- Hardened `apps/web/src/test-setup.ts` with global `beforeEach`/`afterEach` spies failing tests on unexpected `console.error` or Angular `NG0*` warnings, plus clean `TestBed.resetTestingModule()` teardown.
- Raised `apps/web/vite.config.ts` coverage thresholds to `{ statements: 85, branches: 80, functions: 80, lines: 85 }` and excluded `src/app/testing/**`.
- Refactored `shell.component.spec.ts`, `top-bar.component.spec.ts`, `app.component.spec.ts`, `snackbar.service.spec.ts`, and `offline-queue.service.spec.ts` to `TestbedHarnessEnvironment.loader(fixture)` and `documentRootLoader(fixture)` (28/28 tests passing).

## Task Commits

Each task was committed atomically:

1. **Task 1: Unit test hardening tracer — shared mocks, console.error/NG0* guard, 85/80/80/85 config & Shell/TopBar harnesses** - `a49fdc2` (test)
2. **Task 2: Refactor Core App, SnackbarService & OfflineQueueService specs to Material harnesses** - `2dbf7e9` (test)

## Files Created/Modified
- `apps/web/src/app/testing/breakpoint.mock.ts` - Deterministic `BreakpointObserver` mock controller
- `apps/web/src/app/testing/browser-apis.mock.ts` - Restorable browser/hardware API mocks
- `apps/web/vite.config.ts` - Raised coverage thresholds to 85/80/80/85 and excluded `src/app/testing/**`
- `apps/web/src/test-setup.ts` - Global `console.error` and `NG0*` fail-fast guard
- `apps/web/src/app/shell/shell.component.spec.ts` - Material harness assertions for rail, bottom nav, divider, and badges
- `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts` - Material harness assertions for toolbar, menu, bottom sheet, and spinner
- `apps/web/src/app/app.component.spec.ts` - Material harness assertions for boot splash and auth routing
- `apps/web/src/app/core/feedback/snackbar.service.spec.ts` - `MatSnackBarHarness` FIFO queue and Undo action verification
- `apps/web/src/app/core/offline/offline-queue.service.spec.ts` - Service state transitions and `OfflineStatusSheetComponent` harness verification

## Decisions Made
- Omitted direct `rxjs` import in `breakpoint.mock.ts` to satisfy pnpm strict dependency isolation and `tsc --noEmit`.
- Used zone-patched Vitest globals in harness specs so `@analogjs/vitest-angular/setup-zone` `ProxyZone` wraps async `TestbedHarnessEnvironment` calls.
- Cleared `SnackbarService` internal queue in `afterEach` before `dismiss()` to prevent `NG0205` destroyed-injector overlay creation.

## Deviations from Plan

None - plan executed as written (with minor ESLint/ProxyZone adjustments inline).

## Issues Encountered
- Initial `TestbedHarnessEnvironment.loader(fixture)` calls failed with `Expected to be running in 'ProxyZone'` because importing `describe`/`it`/`beforeEach` from `'vitest'` bypassed `@analogjs/vitest-angular/setup-zone` globals; resolved by using Vitest globals.
- `SnackbarService` queue cap test triggered `NG0205: Injector has already been destroyed` during `afterEach` teardown; resolved by clearing the pending queue before dismissing.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Shared test helpers, `NG0*`/`console.error` guard, and `TestbedHarnessEnvironment` patterns are ready for Plans 28-02 through 28-04.

## Self-Check: PASSED
- `apps/web/src/app/testing/breakpoint.mock.ts` exists
- `apps/web/src/app/testing/browser-apis.mock.ts` exists
- Commits `a49fdc2` and `2dbf7e9` verified in git history
- 5 test files, 28 tests passed (`pnpm --filter @hestia/web test ...`)
