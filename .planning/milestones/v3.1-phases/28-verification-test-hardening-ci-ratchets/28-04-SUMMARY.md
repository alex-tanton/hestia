---
phase: 28-verification-test-hardening-ci-ratchets
plan: 04
subsystem: testing
tags: [vitest, angular-material, cdk-testing, harnesses, deals, flyers, breakpoint-observer]

requires:
  - phase: 28-01
    provides: createMockBreakpointObserver, global console.error/NG0* guard, TestbedHarnessEnvironment ProxyZone pattern
provides:
  - Material Component Harness unit specs for all 9 Deals and Flyers specs (DealsComponent, FlyersCatalogComponent, FlyerDetailComponent, DealModalService, DealCardComponent, DealSearchComponent, FlyerCardComponent, DealDetailModalComponent, DealFilterDialogComponent)
  - Deterministic <600px MatBottomSheet vs >=600px MatDialog verification via createMockBreakpointObserver()
affects: [28-05, 28-06, 28-07, 28-08]

actuals:
  tokens: 14100
  tasks: 2
  commits: 2
  plan_head_before: 2fcb0a1a85756ebe389c36f74c89d83deb382830
  plan_head_after: 75bbf257bb26be85ad25dea7485d4dff4508f361

tech-stack:
  added: []
  patterns:
    - "MatTabGroupHarness, MatChipOptionHarness, MatCardHarness, MatFormFieldHarness, MatInputHarness, MatButtonHarness, MatProgressSpinnerHarness via TestbedHarnessEnvironment.loader(fixture)"
    - "Real MatDialog and MatBottomSheet overlays verified with TestbedHarnessEnvironment.documentRootLoader(fixture) + createMockBreakpointObserver()"

key-files:
  created: []
  modified:
    - apps/web/src/app/features/deals/deals.component.spec.ts
    - apps/web/src/app/features/deals/components/flyers-catalog.component.spec.ts
    - apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.spec.ts
    - apps/web/src/app/features/deals/services/deal-modal.service.spec.ts
    - apps/web/src/app/features/deals/components/deal-card.component.spec.ts
    - apps/web/src/app/features/deals/components/deal-search.component.spec.ts
    - apps/web/src/app/features/deals/components/flyer-card.component.spec.ts
    - apps/web/src/app/features/deals/dialogs/deal-detail-modal.component.spec.ts
    - apps/web/src/app/features/deals/dialogs/deal-filter-dialog.component.spec.ts

key-decisions:
  - "Test DealModalService against real MatBottomSheet and MatDialog overlays using documentRootLoader(fixture) and createMockBreakpointObserver() rather than mocking MatBottomSheet/MatDialog."
  - "Use zone-patched Vitest globals across all 9 Deals specs so TestbedHarnessEnvironment ProxyZone wraps async harness interactions."

patterns-established:
  - "DealSearchComponent debounce specs combine MatInputHarness.setValue() with vi.useFakeTimers() and vi.advanceTimersByTime(300)."

requirements-completed: [VERIFY-01]

coverage:
  - id: D1
    description: "Deals hub, Flyers catalog/detail, and DealModalService specs refactored to Material harnesses and createMockBreakpointObserver()"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/features/deals/deals.component.spec.ts src/app/features/deals/components/flyers-catalog.component.spec.ts src/app/features/deals/flyer-detail/flyer-detail.component.spec.ts src/app/features/deals/services/deal-modal.service.spec.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "Deal/Flyer cards, DealSearch, and Deal detail/filter dialog specs refactored to Material harnesses with deterministic date instants"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/features/deals"
        status: pass
    human_judgment: false

duration: 6 min
completed: 2026-12-08
status: complete
---

# Phase 28 Plan 04: Deals & Flyers Material Harness Hardening Summary

**Refactored all 9 Deals and Flyers unit test suites to strict Angular Material Component Test Harnesses (`MatTabGroupHarness`, `MatChipOptionHarness`, `MatCardHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatButtonHarness`, `MatProgressSpinnerHarness`, `MatDialogHarness`, `MatBottomSheetHarness`) and `createMockBreakpointObserver()`, passing 10/10 Deals spec files (60 tests) with zero `console.error` or `NG0*` failures.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-12-08T16:20:57Z
- **Completed:** 2026-12-08T16:27:22Z
- **Tasks:** 2
- **Files modified:** 9

## Accomplishments
- Refactored `deals.component.spec.ts`, `flyers-catalog.component.spec.ts`, `flyer-detail.component.spec.ts`, and `deal-modal.service.spec.ts` to `TestbedHarnessEnvironment.loader(fixture)` and `documentRootLoader(fixture)` with `createMockBreakpointObserver()` verifying `<600px` `MatBottomSheet` vs `>=600px` `MatDialog` presentation.
- Refactored `deal-card.component.spec.ts`, `deal-search.component.spec.ts`, `flyer-card.component.spec.ts`, `deal-detail-modal.component.spec.ts`, and `deal-filter-dialog.component.spec.ts` to Material harnesses (`MatFormFieldHarness`, `MatInputHarness`, `MatChipOptionHarness`, `MatCardHarness`, `MatButtonHarness`) with deterministic ISO date strings and zero bare clock reads.
- Verified all 10 Deals test files (60 tests), `tsc -p tsconfig.spec.json --noEmit`, and `eslint` pass cleanly.

## Task Commits

Each task was committed atomically:

1. **Task 1: Refactor Deals hub, Flyers catalog/detail & DealModalService specs to Material harnesses** - `65b8f51` (test)
2. **Task 2: Refactor Deal/Flyer cards, DealSearch & Deal dialog specs to Material harnesses** - `75bbf25` (test)

## Files Created/Modified
- `apps/web/src/app/features/deals/deals.component.spec.ts` - `MatTabGroupHarness`, `MatCardHarness`, `MatButtonHarness`, and `createMockBreakpointObserver()`
- `apps/web/src/app/features/deals/components/flyers-catalog.component.spec.ts` - `MatChipOptionHarness`, `MatCardHarness`, and `MatButtonHarness`
- `apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.spec.ts` - `MatButtonHarness`, `MatChipOptionHarness`, `MatProgressSpinnerHarness`, and `MatCardHarness`
- `apps/web/src/app/features/deals/services/deal-modal.service.spec.ts` - Real `MatBottomSheetHarness` and `MatDialogHarness` via `documentRootLoader(fixture)` + `createMockBreakpointObserver()`
- `apps/web/src/app/features/deals/components/deal-card.component.spec.ts` - `MatButtonHarness` add/added toggle assertions
- `apps/web/src/app/features/deals/components/deal-search.component.spec.ts` - `MatFormFieldHarness`, `MatInputHarness`, `MatButtonHarness`, `MatChipOptionHarness`, and `MatCardHarness` with fake-timer 300ms debounce
- `apps/web/src/app/features/deals/components/flyer-card.component.spec.ts` - `MatCardHarness` and `MatButtonHarness` with deterministic date utility tests
- `apps/web/src/app/features/deals/dialogs/deal-detail-modal.component.spec.ts` - `MatButtonHarness` assertions for Flipp `rel="noopener noreferrer"` link and add/remove actions
- `apps/web/src/app/features/deals/dialogs/deal-filter-dialog.component.spec.ts` - `MatChipOptionHarness`, `MatFormFieldHarness`, `MatInputHarness`, and `MatButtonHarness` price-bounds validation

## Decisions Made
- Tested `DealModalService` against real `MatBottomSheet` and `MatDialog` overlays using `documentRootLoader(fixture)` and `createMockBreakpointObserver()` rather than mocking `MatBottomSheet`/`MatDialog`.
- Used zone-patched Vitest globals across all 9 Deals specs so `TestbedHarnessEnvironment` `ProxyZone` wraps async harness calls.

## Deviations from Plan

None - plan executed as written.

## Issues Encountered
- Initial ESLint check flagged `@typescript-eslint/no-extraneous-class` on the empty `DealModalTestHostComponent` in `deal-modal.service.spec.ts`; resolved by adding `readonly hostReady = true;`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- All 9 Deals and Flyers unit specs are hardened with Material harnesses and deterministic fixtures, ready for Plans 28-05 through 28-08.

## Self-Check: PASSED
- All 9 modified spec files exist on disk
- Commits `65b8f51` and `75bbf25` verified as ancestors of `HEAD`
- 10 test files, 60 tests passed (`pnpm --filter @hestia/web test src/app/features/deals`)
