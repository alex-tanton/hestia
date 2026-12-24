---
phase: 28-verification-test-hardening-ci-ratchets
plan: 03
subsystem: testing
tags: [vitest, angular-material, cdk-testing, harnesses, mocks, lists, barcode-scanner, meals]

requires:
  - phase: 28-01
    provides: Shared BreakpointObserver and browser/hardware API mocks, global console.error/NG0* fail-fast guard, ProxyZone harness pattern
provides:
  - Material Component Harness unit specs for ListsComponent, ItemFormComponent, ListItemRowComponent, and BarcodeScannerDialogComponent
  - Shared audio/vibrate/MediaStream mock usage with afterEach restore() in BarcodeScannerDialogComponent spec
  - Material Component Harness and <840px/>=840px + <600px/>=600px BreakpointObserver unit specs for MealsComponent, MealPlacementDialogComponent, and MealModalService
affects: [28-04, 28-05, 28-06, 28-07, 28-08]

actuals:
  tokens: 20297
  tasks: 2
  commits: 3
  plan_head_before: 75ea42bc1edab351567747bf26f0adca9548a6d5
  plan_head_after: 59ea1d04400500da45344be9bbbccec8217569a0

tech-stack:
  added: []
  patterns:
    - "Use MatFormFieldHarness.with({ floatingLabelText }) + getControl(MatInputHarness) instead of MatInputHarness.with({ selector }) to avoid dom-selector errors in jsdom"
    - "Use vi.spyOn(HTMLMediaElement.prototype, 'play') and invoke audioMocks.restore() in afterEach for restorable media/hardware stubs (T-28-04)"
    - "Use explicit component selector on TestHostComponent in documentRootLoader harness specs to avoid Angular NG0912 ng-component ID collisions"

key-files:
  created: []
  modified:
    - apps/web/src/app/features/lists/lists.component.spec.ts
    - apps/web/src/app/features/lists/item-form/item-form.component.spec.ts
    - apps/web/src/app/features/lists/components/list-item-row.component.spec.ts
    - apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts
    - apps/web/src/app/features/meals/meals.component.spec.ts
    - apps/web/src/app/features/meals/components/meal-placement-dialog.component.spec.ts
    - apps/web/src/app/features/meals/services/meal-modal.service.spec.ts
    - apps/web/src/app/features/meals/services/meals.service.spec.ts

key-decisions:
  - "Resolved MatFormFieldHarness by floatingLabelText and extracted MatInputHarness via getControl() instead of CSS attribute selector queries on MatInputHarness."
  - "Replaced inline media/audio/vibrate mocks in BarcodeScannerDialogComponent spec with installAudioAndVibrateMocks() + createMockMediaStream() and restored them in afterEach (T-28-04)."
  - "Added explicit selector to TestHostComponent in meal-modal.service.spec.ts to prevent NG0912 ng-component ID collision with CDK overlay style loaders."

patterns-established:
  - "All Lists, Scanner, and Meals component/modal tests use TestbedHarnessEnvironment.loader(fixture) / documentRootLoader(fixture) and shared mocks from apps/web/src/app/testing/."

requirements-completed: [VERIFY-01]

coverage:
  - id: D1
    description: "Lists & Barcode Scanner specs refactored to Angular Material harnesses and shared hardware/breakpoint mocks"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/features/lists"
        status: pass
    human_judgment: false
  - id: D2
    description: "Meals component, placement dialog, and modal service specs refactored to Angular Material harnesses and <840px/>=840px + <600px/>=600px BreakpointObserver mocks"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/features/meals"
        status: pass
    human_judgment: false

duration: 11 min
completed: 2026-12-08
status: complete
---

# Phase 28 Plan 03: Lists, Barcode Scanner & Meals Harnesses Summary

**Refactored Lists (including Barcode Scanner HUD) and Meals unit test suites to Angular Material Component Test Harnesses (`TestbedHarnessEnvironment.loader` and `documentRootLoader`), `createMockBreakpointObserver()`, and shared restorable hardware mocks (`installAudioAndVibrateMocks()` / `createMockMediaStream()`), passing 9/9 test files (87/87 tests) with zero unexpected `console.error` or `NG0*` failures.**

## Performance

- **Duration:** 11 min
- **Started:** 2026-12-08T16:08:07Z
- **Completed:** 2026-12-08T16:19:27Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments
- Refactored `lists.component.spec.ts`, `item-form.component.spec.ts`, `list-item-row.component.spec.ts`, and `barcode-scanner-dialog.component.spec.ts` to `TestbedHarnessEnvironment` harnesses (`MatExpansionPanelHarness`, `MatCheckboxHarness`, `MatChipOptionHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatButtonHarness`, `MatButtonToggleGroupHarness`, `MatCardHarness`, `MatIconHarness`, `MatProgressSpinnerHarness`, `MatMenuHarness`).
- Replaced inline media/audio/vibrate mocks in `barcode-scanner-dialog.component.spec.ts` with `installAudioAndVibrateMocks()` (invoking `restore()` in `afterEach` per T-28-04) and `createMockMediaStream()`.
- Refactored `meals.component.spec.ts`, `meal-placement-dialog.component.spec.ts`, and `meal-modal.service.spec.ts` to `TestbedHarnessEnvironment.loader(fixture)` and `documentRootLoader(fixture)` (`MatTabGroupHarness`, `MatButtonHarness`, `MatChipOptionHarness`, `MatCardHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatDialogHarness`, `MatBottomSheetHarness`).
- Verified `<840px` mobile day-agenda vs `>=840px` 7-column meal board and `<600px` `MatBottomSheet` vs `>=600px` `MatDialog` modal presentation using `createMockBreakpointObserver()`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Refactor Lists & Barcode Scanner specs to Material harnesses and shared hardware mocks** - `9209245` (test)
2. **Task 2: Refactor Meals specs to Material harnesses and <840px/>=840px BreakpointObserver mock** - `4e80f51` (test, `meals.service.spec.ts` Rule 3 fix), `59ea1d0` (test)

## Files Created/Modified
- `apps/web/src/app/features/lists/lists.component.spec.ts` - Material harness assertions (`MatButtonHarness`, `MatProgressSpinnerHarness`, `MatExpansionPanelHarness`, `MatCheckboxHarness`, `MatMenuHarness`) and `createMockBreakpointObserver`
- `apps/web/src/app/features/lists/item-form/item-form.component.spec.ts` - `MatFormFieldHarness`, `MatInputHarness`, `MatChipOptionHarness`, `MatExpansionPanelHarness`, `MatButtonHarness` assertions
- `apps/web/src/app/features/lists/components/list-item-row.component.spec.ts` - `MatCheckboxHarness`, `MatIconHarness`, `MatButtonHarness` assertions
- `apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts` - Shared `installAudioAndVibrateMocks()` / `createMockMediaStream()` with `restore()` cleanup and Material harness assertions
- `apps/web/src/app/features/meals/meals.component.spec.ts` - `MatTabGroupHarness`, `MatButtonHarness`, `MatChipOptionHarness`, `MatCardHarness` and `<840px`/`>=840px` `createMockBreakpointObserver` assertions
- `apps/web/src/app/features/meals/components/meal-placement-dialog.component.spec.ts` - `MatTabGroupHarness`, `MatChipOptionHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatButtonHarness` assertions
- `apps/web/src/app/features/meals/services/meal-modal.service.spec.ts` - Real `MatBottomSheetHarness` (`<600px`) and `MatDialogHarness` (`>=600px`) via `documentRootLoader(fixture)` and `createMockBreakpointObserver`
- `apps/web/src/app/features/meals/services/meals.service.spec.ts` - Stubbed expected `console.error` in Undo failure test to satisfy global fail-fast guard

## Decisions Made
- Resolved `MatFormFieldHarness` by `floatingLabelText` and obtained `MatInputHarness` via `getControl()` instead of CSS attribute selectors on `MatInputHarness`, avoiding `@asamuzakjp/dom-selector` syntax errors in jsdom.
- Gave `TestHostComponent` in `meal-modal.service.spec.ts` an explicit selector (`app-meal-modal-test-host`) so it does not collide with Angular's internal `ng-component` overlay style loaders (`NG0912`).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Stubbed expected `console.error` in `meals.service.spec.ts` Undo failure test**
- **Found during:** Task 2 (`pnpm --filter @hestia/web test src/app/features/meals`)
- **Issue:** `MealsService` logs `console.error` when Undo delete fails in `shows error snackbar when Undo delete fails`, which triggered the global `console.error` fail-fast guard introduced in Plan 28-01 (`test-setup.ts`).
- **Fix:** Added a scoped `vi.spyOn(console, 'error').mockImplementation(() => undefined)` with `try/finally` `mockRestore()` in that test and asserted `expect(consoleErrorSpy).toHaveBeenCalled()`.
- **Files modified:** `apps/web/src/app/features/meals/services/meals.service.spec.ts`
- **Verification:** `pnpm --filter @hestia/web test src/app/features/lists src/app/features/meals` passed 9/9 files (87/87 tests).
- **Committed in:** `4e80f51`

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Necessary for `src/app/features/meals` suite to pass under the global `console.error` guard. No scope creep.

## Issues Encountered
- Pre-commit `lint-staged` rollback on an earlier Task 1 lint failure reverted unstaged working-tree edits; re-applied Task 2 spec refactors and verified full suite pass before committing.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Lists, Barcode Scanner, and Meals suites are standardized on Material harnesses and shared mocks, ready for Plans 28-04 through 28-08.

## Self-Check: PASSED
- All 8 modified spec files verified on disk
- Commits `9209245`, `4e80f51`, and `59ea1d0` verified as ancestors of `HEAD`
- `pnpm --filter @hestia/web test src/app/features/lists src/app/features/meals` passed: 9 test files, 87 tests
