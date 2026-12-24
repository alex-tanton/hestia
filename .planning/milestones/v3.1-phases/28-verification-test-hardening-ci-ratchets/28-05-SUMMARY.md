---
phase: 28-verification-test-hardening-ci-ratchets
plan: 05
subsystem: testing
tags: [vitest, angular-material, cdk-testing, harnesses, mocks, bills, chores, settings]

requires:
  - phase: 28-verification-test-hardening-ci-ratchets
    provides: Shared BreakpointObserver & Notification mocks and global console.error/NG0* fail-fast guard
provides:
  - Material Component Harness unit specs for BillsComponent, BillDetailComponent, and BillFormDialogComponent
  - Material Component Harness unit specs for ChoresComponent and ChoreFormDialogComponent
  - Material Component Harness and shared BreakpointObserver/Notification mock unit specs for SettingsComponent and WebPushService
affects: [28-06, 28-07, 28-08]

actuals:
  tokens: 14821
  tasks: 2
  commits: 2
  plan_head_before: 2404ee593f8dfecaec891719f49662b5f8b52412
  plan_head_after: 50953028068478f5a84d8c08b1296e801bce7d91

tech-stack:
  added: []
  patterns:
    - "Open MatSelectHarness and query MatOptionHarness via documentRootLoader(fixture).getAllHarnesses(MatOptionHarness) to avoid @asamuzakjp/dom-selector errors from MatOptionHarness.with() in jsdom"
    - "Invoke installNotificationMocks() in beforeEach and its restore() handle in afterEach to prevent PushManager/Notification state leakage across specs (T-28-06)"

key-files:
  created: []
  modified:
    - apps/web/src/app/features/bills/bills.component.spec.ts
    - apps/web/src/app/features/bills/bill-detail/bill-detail.component.spec.ts
    - apps/web/src/app/features/bills/components/bill-form-dialog.component.spec.ts
    - apps/web/src/app/features/chores/chores.component.spec.ts
    - apps/web/src/app/features/chores/components/chore-form-dialog.component.spec.ts
    - apps/web/src/app/features/settings/settings.component.spec.ts
    - apps/web/src/app/features/settings/services/web-push.service.spec.ts

key-decisions:
  - "Select MatOptionHarness items via documentRootLoader(fixture).getAllHarnesses(MatOptionHarness) and text matching rather than MatOptionHarness.with({ text }) / clickOptions() to avoid @asamuzakjp/dom-selector empty-selector errors in jsdom 30."
  - "Use installNotificationMocks() with explicit afterEach restore() in web-push.service.spec.ts and createMockBreakpointObserver() in settings.component.spec.ts."

patterns-established:
  - "All Bills, Chores, and Settings component specs use TestbedHarnessEnvironment.loader(fixture) and documentRootLoader(fixture) with zone-patched Vitest globals."

requirements-completed: [VERIFY-01]

coverage:
  - id: D1
    description: "Bills component, detail, and form dialog specs refactored to Material harnesses"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/features/bills"
        status: pass
    human_judgment: false
  - id: D2
    description: "Chores component and form dialog specs refactored to Material harnesses"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/features/chores"
        status: pass
    human_judgment: false
  - id: D3
    description: "Settings component and WebPushService specs refactored to Material harnesses and shared Notification/BreakpointObserver mocks"
    requirement: "VERIFY-01"
    verification:
      - kind: unit
        ref: "pnpm --filter @hestia/web test src/app/features/settings"
        status: pass
    human_judgment: false

duration: 13 min
completed: 2026-12-08
status: complete
---

# Phase 28 Plan 05: Bills, Chores & Settings Material Harnesses Summary

**Refactored all 7 Bills, Chores, and Settings (including WebPushService) unit spec files to strict Angular Material Component Test Harnesses and shared `Notification`/`BreakpointObserver` mocks under the global `console.error`/`NG0*` fail-fast guard (10 test files, 53 tests passing).**

## Performance

- **Duration:** 13 min
- **Started:** 2026-12-08T16:29:00.330Z
- **Completed:** 2026-12-08T16:41:43.888Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- Refactored `bills.component.spec.ts`, `bill-detail.component.spec.ts`, and `bill-form-dialog.component.spec.ts` to use `MatCardHarness`, `MatButtonHarness`, `MatChipHarness`, `MatListItemHarness`, `MatMenuHarness`, `MatDialogHarness` (via `documentRootLoader`), `MatButtonToggleGroupHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatSelectHarness`, `MatOptionHarness`, and `MatSlideToggleHarness`, including an end-to-end custom payment dialog test.
- Refactored `chores.component.spec.ts` and `chore-form-dialog.component.spec.ts` to use `MatTabGroupHarness`, `MatCardHarness`, `MatChipHarness`, `MatExpansionPanelHarness`, `MatCheckboxHarness`, `MatButtonToggleGroupHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatSelectHarness`, `MatOptionHarness`, and `MatButtonHarness`.
- Refactored `settings.component.spec.ts` and `web-push.service.spec.ts` to use `MatCardHarness`, `MatSlideToggleHarness`, `MatChipHarness`, `MatSelectHarness`, `MatOptionHarness`, `MatFormFieldHarness`, `MatInputHarness`, `MatButtonHarness`, `createMockBreakpointObserver()`, and `installNotificationMocks()` with `restore()` in `afterEach` (T-28-06).

## Task Commits

Each task was committed atomically:

1. **Task 1: Refactor Bills specs to Material harnesses** - `8b02e77` (test)
2. **Task 2: Refactor Chores & Settings specs to Material harnesses and shared Notification mocks** - `5095302` (test)

## Files Created/Modified
- `apps/web/src/app/features/bills/bills.component.spec.ts` - Material harness assertions for hero summary, overdue section, 1-tap Mark Paid, custom payment dialog, and empty state
- `apps/web/src/app/features/bills/bill-detail/bill-detail.component.spec.ts` - Material harness assertions for overview card, chips, chronological payment list items, and back navigation
- `apps/web/src/app/features/bills/components/bill-form-dialog.component.spec.ts` - Material harness assertions for toggle group, form fields, select recurrence presets, autopay toggle, and dialog submission
- `apps/web/src/app/features/chores/chores.component.spec.ts` - Material harness assertions for tab group query sync, section chips, celebration banner, completed expansion panel, and today checkbox
- `apps/web/src/app/features/chores/components/chore-form-dialog.component.spec.ts` - Material harness assertions for create/edit fields, recurrence select, duplicate member guard, and rotation submit
- `apps/web/src/app/features/settings/settings.component.spec.ts` - Material harness assertions for 5 surface cards, timezone select, 7 push toggles, member role chips, invite dialog, and `createMockBreakpointObserver()`
- `apps/web/src/app/features/settings/services/web-push.service.spec.ts` - Restorable `installNotificationMocks()` integration with `afterEach` cleanup

## Decisions Made
- Selected `MatOptionHarness` items via `documentRootLoader(fixture).getAllHarnesses(MatOptionHarness)` and text matching instead of `MatOptionHarness.with({ text })` / `clickOptions()`, avoiding `@asamuzakjp/dom-selector` empty-selector errors in jsdom 30.
- Used `installNotificationMocks()` with explicit `restore()` in `afterEach` in `web-push.service.spec.ts` and `createMockBreakpointObserver()` in `settings.component.spec.ts`.

## Deviations from Plan

None - plan executed as written.

## Issues Encountered
- `MatSelectHarness.clickOptions()` and `MatOptionHarness.with({ text })` triggered `SyntaxError: Invalid selector` inside `@asamuzakjp/dom-selector@9.2.4` under jsdom 30; resolved by opening the select with `MatSelectHarness.open()` and clicking the matching option from `documentRootLoader(fixture).getAllHarnesses(MatOptionHarness)`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- All Bills, Chores, and Settings specs pass under the strict Material harness and `console.error`/`NG0*` guard (10 files, 53 tests passing); ready for Plan 28-06.

## Self-Check: PASSED
- All 7 modified spec files verified on disk
- Commits `8b02e77` and `5095302` verified in git history
- 10 test files, 53 tests passed (`pnpm --filter @hestia/web test src/app/features/bills src/app/features/chores src/app/features/settings`)
