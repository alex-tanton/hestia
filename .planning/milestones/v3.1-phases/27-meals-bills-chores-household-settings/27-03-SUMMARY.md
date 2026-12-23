---
phase: 27-meals-bills-chores-household-settings
plan: 03
subsystem: ui
tags: [angular, material-3, cdk-drag-drop, tanstack-query, chores, errands, rotations]

requires:
  - phase: 27-02
    provides: Bills & Subscriptions Angular Material 3 domain service, Signal-based form dialog, and @Input() setter component patterns
provides:
  - ChoresService domain query service with household-scoped TanStack Query caches, time-grouped chore signals, next-assignee Undo completion, and errands CRUD
  - ChoreFormDialogComponent with CDK drag-and-drop rotation editor, live Current Turn / Up Next chips, and duplicate member guard
  - ChoresComponent with MD3 Primary Tabs (?tab=chores|errands), Overdue/Today/This Week/Later sections, celebratory empty banner, and collapsible Completed (N) accordion
  - ChoreListRowComponent and ErrandsListComponent
  - /chores lazy-loaded route in app.routes.ts
affects: [phase-27-04, phase-27-05, dashboard-quick-actions, verify-work]

actuals:
  tokens: 24755
  tasks: 3
  commits: 3
  plan_head_before: ca687291df19513d5ad4df46e26d177841548539
  plan_head_after: eda19467b3b08a4272bbc49d4a4d79876575845e

tech-stack:
  added: []
  patterns:
    - "ChoresService enriches Chore payloads into ChoreView signals with member display name resolution and Overdue/Today/This Week/Later/Completed buckets"
    - "ChoreFormDialogComponent uses @angular/cdk/drag-drop moveItemInArray with Set-based duplicate member validation matching rotationDuplicateMessage"
    - "ChoresComponent syncs MD3 Primary Tabs with ?tab=chores|errands query parameter and resets scroll position on switch"

key-files:
  created:
    - apps/web/src/app/features/chores/services/chores.service.ts
    - apps/web/src/app/features/chores/services/chores.service.spec.ts
    - apps/web/src/app/features/chores/components/chore-form-dialog.component.ts
    - apps/web/src/app/features/chores/components/chore-form-dialog.component.spec.ts
    - apps/web/src/app/features/chores/components/chore-list-row.component.ts
    - apps/web/src/app/features/chores/components/errands-list.component.ts
    - apps/web/src/app/features/chores/chores.component.ts
    - apps/web/src/app/features/chores/chores.component.spec.ts
  modified:
    - apps/web/src/app/app.routes.ts

key-decisions:
  - "ChoresService derives isCompleted for the current recurrence occurrence from lastCompletion.occurrenceDate >= today or completedAt matching today, preventing completed chores from immediately shifting into future buckets without appearing in Completed (N)."
  - "ChoreFormDialogComponent validates rotation uniqueness via Set comparison and disables already-assigned members in the picker to prevent duplicate rotation slots (T-27-07)."
  - "app.routes.ts /chores lazy route registration was committed in Task 3 alongside ChoresComponent so ESLint strict @typescript-eslint/no-unsafe-return passes cleanly."

patterns-established:
  - "ChoreListRowComponent uses @Input() setters backed by Angular Signals for Vitest JIT compatibility"
  - "Query parameter tab sync in ChoresComponent mirrors DealsComponent (?tab=chores|errands)"

requirements-completed:
  - CORE-03

coverage:
  - id: D1
    description: "ChoresService queries /api/households/:id/chores & errands, groups chores by time, and completes chores with next-assignee Undo toast"
    requirement: "CORE-03"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/chores/services/chores.service.spec.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "ChoreFormDialogComponent provides CDK drag-and-drop rotation editor with Current Turn / Up Next badges and duplicate member validation"
    requirement: "CORE-03"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/chores/components/chore-form-dialog.component.spec.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "ChoresComponent renders MD3 Primary Tabs (Recurring Chores vs Errands), time-grouped sections, celebratory empty banner, and Completed (N) accordion"
    requirement: "CORE-03"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/chores/chores.component.spec.ts"
        status: pass
    human_judgment: false

duration: 16min
completed: 2026-12-03
status: complete
---

# Phase 27 Plan 03: Chores, Rotations & Errands Summary

**Implemented the Chores, Rotations & Errands feature in Angular Material 3 with time-grouped chore sections, next-assignee Undo completion toasts, CDK drag-and-drop rotation ordering with duplicate validation, and MD3 Primary Tabs for Recurring Chores and Errands.**

## Performance

- **Duration:** 16 min
- **Started:** 2026-12-03T21:00:43Z
- **Completed:** 2026-12-03T21:16:05Z
- **Tasks:** 3
- **Files modified:** 9

## Accomplishments
- Built `ChoresService` wrapping `/api/households/:id/chores`, `/api/chores/:id/complete`, `/api/chores/:id/completions/:completionId`, and `/api/households/:id/errands` with `activeHouseholdId`-partitioned TanStack Query caches and computed `overdueChores`, `todayChores`, `thisWeekChores`, `laterChores`, and `completedChores` signals.
- Built `ChoreFormDialogComponent` (560px desktop dialog / full-screen mobile) with Signal-based form state, `@angular/cdk/drag-drop` rotation reordering (`drag_indicator` handles, `Current Turn` and `Up Next` badges), and `Set`-based duplicate member guard.
- Built `ChoresComponent`, `ChoreListRowComponent`, and `ErrandsListComponent` with `?tab=chores|errands` Primary Tabs, `OVERDUE` error container section, celebratory `"All chores completed for today"` banner, collapsible `Completed (N)` accordion, and `/chores` lazy route.

## Task Commits

Each task was committed atomically:

1. **Task 1: ChoresService domain queries, Undo complete mutation** - `def902f` (feat)
2. **Task 2: ChoreFormDialogComponent with CDK drag-drop rotation editor** - `1578958` (feat)
3. **Task 3: ChoresComponent, ChoreListRowComponent, ErrandsListComponent, and /chores route** - `eda1946` (feat)

## Files Created/Modified
- `apps/web/src/app/features/chores/services/chores.service.ts` - Domain queries, time-grouped signals, Undo completion, and errands CRUD
- `apps/web/src/app/features/chores/services/chores.service.spec.ts` - 5 unit tests for ChoresService
- `apps/web/src/app/features/chores/components/chore-form-dialog.component.ts` - Add/Edit Chore dialog with CDK drag-drop rotation editor
- `apps/web/src/app/features/chores/components/chore-form-dialog.component.spec.ts` - 5 unit tests for ChoreFormDialogComponent
- `apps/web/src/app/features/chores/components/chore-list-row.component.ts` - Chore row with checkbox, assignee chip, next-up label, and overflow menu
- `apps/web/src/app/features/chores/components/errands-list.component.ts` - One-off errands list with inline add, check-off, and empty state
- `apps/web/src/app/features/chores/chores.component.ts` - Primary Tabs chores view with time-grouped sections and Completed (N) accordion
- `apps/web/src/app/features/chores/chores.component.spec.ts` - 5 unit tests for ChoresComponent
- `apps/web/src/app/app.routes.ts` - Lazy-loaded `/chores` route

## Decisions Made
- Derived `isCompleted` in `ChoresService` from `lastCompletion.occurrenceDate >= today` or `completedAt` matching today so completed chores appear in `Completed (N)` while retaining Undo revert via `lastCompletion.id`.
- Validated rotation uniqueness in `ChoreFormDialogComponent` using `Set` comparison and disabled already-included members in the add-member select to prevent duplicate slots (T-27-07).
- Deferred staging `app.routes.ts` from Task 1 to Task 3 so the lazy `import('./features/chores/chores.component')` passes ESLint `@typescript-eslint/no-unsafe-return` without any lint suppression.

## Deviations from Plan
None - plan executed as written (with `app.routes.ts` staged in Task 3 once `ChoresComponent` existed so pre-commit ESLint passed cleanly).

## Issues Encountered
- `chores.component.spec.ts` initially imported `BehaviorSubject` from `rxjs`, which fails Vitest resolution under strict pnpm hoisting; replaced with a lightweight local subscribable mock.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `/chores` route and Chores & Errands views are complete, tested (15/15 unit tests passing), and verified with `ng build`.
- Ready for Plan 27-04 (Household Settings, Web Push & Member Roster).

## Self-Check: PASSED
- All 9 created/modified files verified on disk.
- All 3 task commits (`def902f`, `1578958`, `eda1946`) verified in `git log`.
- All 3 chores unit test suites (15 tests) and `@hestia/web` production build passed.
