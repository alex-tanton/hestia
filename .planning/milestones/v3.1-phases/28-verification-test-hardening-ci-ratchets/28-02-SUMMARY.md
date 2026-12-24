---
phase: 28-verification-test-hardening-ci-ratchets
plan: 02
subsystem: testing
tags: [vitest, angular-material, cdk-testing, harnesses, breakpoint-observer, mocks]

requires:
  - phase: 28-verification-test-hardening-ci-ratchets
    provides: Shared BreakpointObserver mock, global console.error/NG0* fail-fast guard, and Zone-patched harness conventions
provides:
  - Material Component Harness unit specs for AuthComponent and OnboardingComponent
  - Material Component Harness and responsive BreakpointObserver unit specs for DashboardComponent and HubComponent
  - Deterministic idb-keyval mock reset in query-persister.spec.ts
affects: [28-03, 28-04, 28-05, 28-06, 28-07, 28-08]

actuals:
  tokens: 21099
  tasks: 2
  commits: 2
  plan_head_before: 0d6a7cf3e18cc49d430aa7c763e457e6bc03c99a
  plan_head_after: bce02761ec95248111d9da41820a405a682935ca

tech-stack:
  added: []
  patterns:
    - "TestbedHarnessEnvironment.loader(fixture) for MatCard, MatFormField, MatInput, MatButton, MatStepper, MatChipOption, MatCheckbox, MatProgressSpinner"
    - "TestbedHarnessEnvironment.documentRootLoader(fixture) for MatBottomSheetHarness (<600px) and MatMenuHarness (>=600px) FAB overlays"
    - "Shared createMockBreakpointObserver() driving responsive grid and overlay branching"

key-files:
  created: []
  modified:
    - apps/web/src/app/core/offline/query-persister.spec.ts
    - apps/web/src/app/features/auth/auth.component.spec.ts
    - apps/web/src/app/features/onboarding/onboarding.component.spec.ts
    - apps/web/src/app/features/dashboard/dashboard.component.spec.ts
    - apps/web/src/app/features/hub/hub.component.spec.ts

key-decisions:
  - "Use real MatBottomSheet with provideNoopAnimations() and documentRootLoader(fixture) in dashboard.component.spec.ts instead of mocking MatBottomSheet, exercising the actual <600px overlay and dismissing in afterEach."
  - "Use mockReturnValueOnce with a deferred Promise instead of mockImplementation(() => new Promise(...)) to satisfy @typescript-eslint/no-misused-promises on untyped vi.fn() mocks."
  - "Flush async submit/step microtasks with setTimeout(0) after Material harness button clicks so router navigation and finally-block state updates settle deterministically."

patterns-established:
  - "Responsive FAB overlays tested against both <600px MatBottomSheetHarness and >=600px MatMenuHarness via createMockBreakpointObserver()."

requirements-completed: [VERIFY-01]

coverage:
  - id: D1
    description: "QueryPersister, Auth, and Onboarding unit specs refactored to strict Material harnesses with deterministic idb-keyval mock reset"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/core/offline/query-persister.spec.ts src/app/features/auth src/app/features/onboarding"
        status: pass
    human_judgment: false
  - id: D2
    description: "Dashboard and Hub unit specs refactored to Material harnesses and shared createMockBreakpointObserver() covering <600px MatBottomSheetHarness and >=600px MatMenuHarness"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/features/dashboard src/app/features/hub"
        status: pass
    human_judgment: false

duration: 7 min
completed: 2026-12-08
status: complete
---

# Phase 28 Plan 02: Entry, Onboarding, Dashboard & Hub Harness Refactoring Summary

**Refactored QueryPersister, Auth, Onboarding, Dashboard, and Hub unit specs to strict Angular Material Component Test Harnesses and shared `createMockBreakpointObserver()` responsive assertions, with all 59 tests passing under the global `console.error`/`NG0*` guard.**

## Performance

- **Duration:** 7 min
- **Started:** 2026-12-08T16:00:00Z
- **Completed:** 2026-12-08T16:07:20Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments
- Audited `query-persister.spec.ts` and switched `beforeEach` to `vi.resetAllMocks()` for clean `idb-keyval` mock isolation across tests.
- Refactored `auth.component.spec.ts` (16 tests) to `MatCardHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatButtonHarness`, and `MatProgressSpinnerHarness`, covering password sign-in/sign-up, validation `mat-error`s, pending spinner state, magic-link OTP mode toggle, 6-character auto-verify, resend countdown, and error banners.
- Refactored `onboarding.component.spec.ts` (14 tests) to `MatStepperHarness`, `MatCardHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatButtonHarness`, `MatChipOptionHarness`, and `MatProgressSpinnerHarness`, covering linear stepper enforcement, create/join household, store chip filtering, skip, and dashboard transition.
- Refactored `dashboard.component.spec.ts` (16 tests) and `hub.component.spec.ts` (4 tests) to `MatCardHarness`, `MatChipHarness`, `MatListItemHarness`, `MatNavListHarness`, `MatCheckboxHarness`, `MatButtonHarness`, `MatIconHarness`, `MatBottomSheetHarness`, and `MatMenuHarness` using `createMockBreakpointObserver()` for `<600px` and `>=600px` FAB overlay branches and `aria-label` assertions.

## Task Commits

Each task was committed atomically:

1. **Task 1: Refactor QueryPersister, Auth & Onboarding specs to Material harnesses** - `1521d32` (test)
2. **Task 2: Refactor Dashboard & Hub specs to Material harnesses and shared BreakpointObserver mock** - `bce0276` (test)

## Files Created/Modified
- `apps/web/src/app/core/offline/query-persister.spec.ts` - Reset `idb-keyval` mocks cleanly in `beforeEach`
- `apps/web/src/app/features/auth/auth.component.spec.ts` - Material harness assertions for password and magic-link OTP flows
- `apps/web/src/app/features/onboarding/onboarding.component.spec.ts` - Material harness assertions for 3-step `MatStepper` onboarding flow
- `apps/web/src/app/features/dashboard/dashboard.component.spec.ts` - Material harness and `createMockBreakpointObserver()` assertions for 2x2 grid, inline checkoffs, and `<600px`/`>=600px` FAB overlays
- `apps/web/src/app/features/hub/hub.component.spec.ts` - `MatCardHarness`, `MatIconHarness`, and `MatButtonHarness` assertions for 2x2 launcher grid

## Decisions Made
- Tested the real `MatBottomSheet` overlay in `dashboard.component.spec.ts` via `documentRootLoader(fixture)` and `MatBottomSheetHarness` (dismissed in `afterEach`) instead of mocking `MatBottomSheet`.
- Used `mockReturnValueOnce(new Promise(...))` instead of `mockImplementation(() => new Promise(...))` to satisfy `@typescript-eslint/no-misused-promises`.
- Flushed microtask/macrotask queues with `setTimeout(0)` after async Material button clicks so router navigation and `finally` state updates settle before assertions.

## Deviations from Plan

None - plan executed as written.

## Issues Encountered
- Initial harness refactoring of `auth.component.spec.ts` and `onboarding.component.spec.ts` hit microtask timing races with `fixture.whenStable()` after async `submit()`/`submitStep1()` clicks; resolved with an explicit `flushPromises()` helper.
- `dashboard.component.spec.ts` needed `fixture.detectChanges()` + `fixture.whenStable()` after `fab.click()` on `<600px` mobile so the dynamically attached `FabQuickActionsSheetComponent` portal rendered its `MatNavListHarness` items.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Entry, Onboarding, Dashboard, and Hub unit specs are hardened and passing (59/59 tests across 5 files). Ready for Plan 28-03.

## Self-Check: PASSED
- `apps/web/src/app/core/offline/query-persister.spec.ts` exists
- `apps/web/src/app/features/auth/auth.component.spec.ts` exists
- `apps/web/src/app/features/onboarding/onboarding.component.spec.ts` exists
- `apps/web/src/app/features/dashboard/dashboard.component.spec.ts` exists
- `apps/web/src/app/features/hub/hub.component.spec.ts` exists
- Commits `1521d32` and `bce0276` verified in git history
- 5 test files, 59 tests passed (`pnpm --filter @hestia/web test src/app/core/offline/query-persister.spec.ts src/app/features/auth src/app/features/onboarding src/app/features/dashboard src/app/features/hub`)
