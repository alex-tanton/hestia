---
phase: 27-meals-bills-chores-household-settings
plan: 01
subsystem: ui
tags: [angular, material-3, tanstack-query, meals, meal-planner, recipes]

# Dependency graph
requires:
  - phase: 22-angular-foundation-theming
    provides: Warm Terracotta MD3 theming, MatIconRegistry SVGs, TanStack Angular Query setup
  - phase: 23-adaptive-shell-auth-offline
    provides: ShellComponent COMPACT_BREAKPOINT, ActiveHouseholdService, SnackbarService, ApiClientService
  - phase: 25-shopping-lists-barcode-scanner
    provides: ListsService shopping list queries and item deletion endpoint for Undo
provides:
  - MealsService domain queries/mutations with Sunday anchor validation and 7-day shopping list export
  - MealModalService responsive launcher (MatBottomSheet <600px, MatDialog >=600px)
  - MealPlacementDialogComponent with Quick Food suggestion chips and debounced Recipe search
  - RecipeBrowserComponent with readiness badges and conditional shopping list picker
  - MealPlannerBoardComponent responsive 7-day board (>=840px) and mobile agenda (<840px) with day-jump chips
  - MealsComponent Primary Tabs hub syncing ?tab=planner|recipes
affects: [27-05-visual-confirmation-gate, phase-28-polish]

# Actuals (#2632)
actuals:
  tokens: 24757
  tasks: 3
  commits: 3

plan_head_before: c5f9fc9d62a81a723384b64f01e6d6162d797baa
plan_head_after: 7e6a390ed6ea4b97fb69d8318195e24d03affa48

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Explicit YYYY-MM-DD UTC-safe Sunday anchor normalization (getWeekSunday, getPreviousWeek, getNextWeek)"
    - "Dual-injection MatDialogRef / MatBottomSheetRef modal pattern for meal placement and list picking"
    - "Native [value] + (input) signal bindings avoiding @angular/forms and rxjs dependencies"

key-files:
  created:
    - apps/web/src/app/features/meals/services/meals.service.ts
    - apps/web/src/app/features/meals/services/meals.service.spec.ts
    - apps/web/src/app/features/meals/services/meal-modal.service.ts
    - apps/web/src/app/features/meals/services/meal-modal.service.spec.ts
    - apps/web/src/app/features/meals/components/list-picker-dialog.component.ts
    - apps/web/src/app/features/meals/components/meal-placement-dialog.component.ts
    - apps/web/src/app/features/meals/components/meal-placement-dialog.component.spec.ts
    - apps/web/src/app/features/meals/components/recipe-browser.component.ts
    - apps/web/src/app/features/meals/components/meal-planner-board.component.ts
    - apps/web/src/app/features/meals/meals.component.ts
    - apps/web/src/app/features/meals/meals.component.spec.ts
  modified:
    - apps/web/src/app/app.routes.ts

key-decisions:
  - "MealsService aligns with actual Fastify endpoints (/api/households/:id/meal-plan/add-to-list, /api/meal-plan/:id, /api/meal-plan/:id/add-to-list, /api/recipes/:id/add-to-list) and merges /suggestions readiness scores onto saved recipes."
  - "Meal planner slots strictly enforce canonical MealType ('breakfast' | 'lunch' | 'dinner') via createMealPlanEntryRequestSchema and omit 'snack'."
  - "Inputs in MealPlacementDialogComponent and RecipeBrowserComponent use native [value] and (input) signal bindings without @angular/forms."

patterns-established:
  - "Sunday-anchored calendar math via explicit YYYY-MM-DD parsing to prevent UTC midnight displacement."
  - "Conditional list picker flow: export directly when 1 active list exists, or launch ListPickerDialogComponent when multiple lists exist."

requirements-completed: [CORE-01]

coverage:
  - id: D1
    description: "MealsService domain queries, Sunday anchor validation, canonical MealType enforcement, and 7-day/entry/recipe shopping list export with Undo toast"
    requirement: "CORE-01"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/meals/services/meals.service.spec.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "Responsive MealModalService (MatBottomSheet <600px vs MatDialog >=600px) and tabbed MealPlacementDialogComponent (Quick Food chips + Recipe search with readiness badges)"
    requirement: "CORE-01"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/meals/services/meal-modal.service.spec.ts"
        status: pass
      - kind: unit
        ref: "apps/web/src/app/features/meals/components/meal-placement-dialog.component.spec.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "MealsComponent Primary Tabs (?tab=planner|recipes with scroll reset) and MealPlannerBoardComponent responsive 7-day board/agenda across 840px breakpoint"
    requirement: "CORE-01"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/meals/meals.component.spec.ts"
        status: pass
      - kind: other
        ref: "pnpm --filter @hestia/web build"
        status: pass
    human_judgment: false

duration: 21min
completed: 2026-12-03
status: complete
---

# Phase 27 Plan 01: Meals & Recipes Summary

**Implemented the Meals & Recipes Angular Material 3 ecosystem: `MealsService` with Sunday-anchored week queries and shopping list export Undo toasts, responsive `MealModalService` & tabbed `MealPlacementDialogComponent`, `RecipeBrowserComponent` with readiness badges, and responsive 7-day `MealPlannerBoardComponent` inside `MealsComponent` Primary Tabs.**

## Performance

- **Duration:** 21 min
- **Started:** 2026-12-03T20:21:15Z
- **Completed:** 2026-12-03T20:42:00Z
- **Tasks:** 3
- **Files modified:** 12

## Accomplishments
- Implemented `MealsService` with UTC-safe Sunday anchor helpers (`getWeekSunday`, `getPreviousWeek`, `getNextWeek`, `getWeekDays`), household-partitioned TanStack queries, canonical `MealType` (`breakfast | lunch | dinner`) validation, and week/entry/recipe shopping list export mutations wired to `SnackbarService.showUndo`.
- Built `MealModalService` (`MatBottomSheet` `<600px`, `MatDialog` `>=600px`), `ListPickerDialogComponent`, `MealPlacementDialogComponent` (8 Quick Food suggestion chips + debounced Recipe search with readiness badges), and `RecipeBrowserComponent`.
- Built `MealPlannerBoardComponent` (vertical agenda with sticky day-jump chips `<840px`, 7-column calendar board `>=840px`, `Add Week to List` CTA, skeleton loading rows, and `No meals planned this week` empty state) and `MealsComponent` Primary Tabs synced with `?tab=planner|recipes` and `window.scrollTo(0, 0)`.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end meal plan domain queries, Sunday anchor validation & router wiring** - `b2f8dd1` (feat)
2. **Task 2: Tabbed meal placement modal, recipe browser & ingredient export with Undo toast** - `d08f549` (feat)
3. **Task 3: Responsive 7-day meal planner board/agenda & Primary Tabs hub** - `7e6a390` (feat)

## Files Created/Modified
- `apps/web/src/app/features/meals/services/meals.service.ts` - Meals domain queries, mutations, Sunday anchor helpers, and export Undo handling.
- `apps/web/src/app/features/meals/services/meals.service.spec.ts` - Unit tests for Sunday anchor math, queries, mutations, and Undo callbacks (11 tests).
- `apps/web/src/app/features/meals/services/meal-modal.service.ts` - Responsive `MatBottomSheet` / `MatDialog` launcher for meal placement and list picking.
- `apps/web/src/app/features/meals/services/meal-modal.service.spec.ts` - Unit tests for responsive breakpoint modal launching (3 tests).
- `apps/web/src/app/features/meals/components/list-picker-dialog.component.ts` - Dual-injection shopping list picker modal.
- `apps/web/src/app/features/meals/components/meal-placement-dialog.component.ts` - Tabbed Quick Food / Recipes meal placement modal.
- `apps/web/src/app/features/meals/components/meal-placement-dialog.component.spec.ts` - Unit tests for Quick Food chips, recipe search, and dismissal (5 tests).
- `apps/web/src/app/features/meals/components/recipe-browser.component.ts` - Recipe browser grid with search, filter chips, readiness badges, and list export.
- `apps/web/src/app/features/meals/components/meal-planner-board.component.ts` - Responsive 7-day meal planner board/agenda with week navigation and list export.
- `apps/web/src/app/features/meals/meals.component.ts` - MD3 Primary Tabs container syncing `?tab=planner|recipes`.
- `apps/web/src/app/features/meals/meals.component.spec.ts` - Unit tests for tab sync, week navigation, 840px responsive layout, empty state, and slot constraints (5 tests).
- `apps/web/src/app/app.routes.ts` - Lazy-loaded `MealsComponent` under `/meals`.

## Decisions Made
- Aligned `MealsService` endpoints with the actual Fastify backend routes (`/api/households/:id/meal-plan/add-to-list`, `/api/meal-plan/:id`, `/api/meal-plan/:id/add-to-list`, `/api/recipes/:id/add-to-list`) and `/api/households/:id/suggestions` for readiness percentages.
- Used native `[value]` and `(input)` signal bindings instead of `@angular/forms` (`FormsModule`) and plain `SubscribableResult` stubs in specs instead of `rxjs` to match the `@hestia/web` dependency footprint.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Aligned meal-plan delete & export endpoint paths with Fastify routes**
- **Found during:** Task 1 (`MealsService` implementation)
- **Issue:** Plan prose referenced `/api/households/:id/meal-plan/:entryId` and `/api/households/:id/meal-plan/export-to-list`, whereas the Fastify backend exposes `DELETE /api/meal-plan/:id` and `POST /api/households/:id/meal-plan/add-to-list`.
- **Fix:** Wired `MealsService` to the actual Fastify routes and `GET /api/households/:id/suggestions` for recipe readiness scores.
- **Files modified:** `apps/web/src/app/features/meals/services/meals.service.ts`, `apps/web/src/app/features/meals/services/meals.service.spec.ts`
- **Verification:** All 11 `MealsService` unit tests pass.
- **Committed in:** `b2f8dd1`

---

**Total deviations:** 1 auto-fixed (1 Rule 1 - Bug)
**Impact on plan:** Necessary for runtime API compatibility with `apps/service`. No scope creep.

## Issues Encountered
- `@angular/forms` and `rxjs` are not direct dependencies of `@hestia/web`, so Task 2 components were refactored to native `[value]`/`(input)` signal bindings and `SubscribableResult` test stubs.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Meals & Recipes feature (`CORE-01`) is complete, unit-tested (24/24 tests passing), type-checked, and built (`@hestia/web` production build passing).
- Ready for Wave 1 sibling plans (`27-02`, `27-03`, `27-04`) and Wave 2 Visual Confirmation Gate (`27-05`).

## Self-Check: PASSED
- Verified all 12 created/modified files exist on disk.
- Verified commits `b2f8dd1`, `d08f549`, and `7e6a390` are ancestors of `HEAD`.
- Verified all 4 unit test suites (24 tests) and `pnpm --filter @hestia/web build` passed after final edits.

---
*Phase: 27-meals-bills-chores-household-settings*
*Completed: 2026-12-03*
