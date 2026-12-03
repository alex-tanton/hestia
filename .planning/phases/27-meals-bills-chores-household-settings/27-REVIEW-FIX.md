---
phase: 27-meals-bills-chores-household-settings
fixed_at: 2026-12-03T22:49:30Z
review_path: C:/Users/actanton/Development/Aberrance/hestia/.planning/phases/27-meals-bills-chores-household-settings/27-REVIEW.md
iteration: 1
findings_in_scope: 11
fixed: 11
skipped: 0
status: all_fixed
---

# Phase 27: Code Review Fix Report

**Fixed at:** 2026-12-03T22:49:30Z
**Source review:** `C:/Users/actanton/Development/Aberrance/hestia/.planning/phases/27-meals-bills-chores-household-settings/27-REVIEW.md`
**Iteration:** 1
**Verification environment:** Main checkout (`workflow.use_worktrees: false`)

**Summary:**
- Findings in scope: 11 (3 Critical, 8 Warning; `fix_scope: critical_warning`)
- Fixed: 11
- Skipped: 0

## Verification

- `@hestia/web` typecheck (`pnpm --filter @hestia/web typecheck`): passed (`tsc --noEmit`).
- `@hestia/web` unit tests (`pnpm --filter @hestia/web test -- --maxWorkers=2`): 47 test files passed, 317 tests passed.
- Every commit passed `lint-staged` (`eslint --max-warnings=0 --fix`, `prettier --write`), workspace `pnpm -r --parallel typecheck`, and `commitlint`.

## Fixed Issues

### CR-01: Meal export "Undo" deletes pre-existing shopping list items when target list is uncached

**Files modified:** `apps/web/src/app/features/meals/services/meals.service.ts`, `apps/web/src/app/features/meals/services/meals.service.spec.ts`
**Commit:** `38c4273`
**Applied fix:** Passed the cached `ShoppingListDetail | undefined` snapshot to `handleExportSuccess`; when no baseline list is cached, shows a plain confirmation snackbar instead of a destructive Undo action. Wrapped the `Promise.all` Undo delete calls in `try/catch` with error snackbar feedback, and updated/added unit tests covering cached Undo, uncached non-destructive toast, and Undo failure.

### CR-02: `RecipeBrowserComponent` outputs are not wired in `MealsComponent`, leaving "+ New Recipe" and "Add to Plan" as no-ops

**Files modified:** `apps/web/src/app/features/meals/meals.component.ts`, `apps/web/src/app/features/meals/components/recipe-browser.component.ts`, `apps/web/src/app/features/meals/meals.component.spec.ts`
**Commit:** `beb5d4d`
**Applied fix:** Wired `(addToPlanRequested)="onAddRecipeToPlan($event)"` in `MealsComponent` to switch to the Planner tab and prompt the user via `SnackbarService` to select a meal slot. Removed the unimplemented `+ New Recipe` button and dead `createRecipeRequested` output from `RecipeBrowserComponent`, and added a unit test in `meals.component.spec.ts`.

### CR-03: Editing a daily bill or annual chore silently overwrites its `recurrenceUnit`

**Files modified:** `apps/web/src/app/features/bills/components/bill-form-dialog.component.ts`, `apps/web/src/app/features/chores/components/chore-form-dialog.component.ts`
**Commit:** `c468b74`
**Applied fix:** Added `'day'` (`Daily`) to `RecurrencePreset`, `resolveInitialPreset`, `mapPresetToUnit`, and the `<mat-select>` options in `BillFormDialogComponent`, and added `'year'` (`Annual`) to `ChoreFormRecurrencePreset`, `resolveInitialPreset`, and the `<mat-select>` options in `ChoreFormDialogComponent`.

### WR-01: `Quick (<30m)` recipe filter chip filters by `servings <= 4`

**Files modified:** `apps/web/src/app/features/meals/components/recipe-browser.component.ts`
**Commit:** `9b5fb42`
**Applied fix:** Removed the misleading `Quick (<30m)` chip and `'quick'` filter branch from `RecipeBrowserComponent` until recipe duration metadata is added to `@hestia/shared`.

### WR-02: `PushPreferencesComponent.isEnabled` ignores `householdId` for `weekly_meal_nudge`

**Files modified:** `apps/web/src/app/features/settings/components/push-preferences.component.ts`
**Commit:** `3b3957f`
**Applied fix:** Injected `ActiveHouseholdService` into `PushPreferencesComponent` and matched `p.householdId === activeHouseholdId` when `type === householdNotificationType`. (Updated `settings.component.spec.ts` in `841842d` to provide `ActiveHouseholdService`.)

### WR-03: `markBillPaid` undo snackbar shows stale due date as "Next due" and lacks undo error handling

**Files modified:** `apps/web/src/app/features/bills/services/bills.service.ts`, `apps/web/src/app/features/chores/services/chores.service.ts`
**Commit:** `45915b5`
**Applied fix:** Removed the stale `Next due: ${bill.currentOccurrenceDate}` interpolation from `markBillPaid` and added `.catch()` error snackbar handlers to both `undoPayment` and `undoChoreCompletion` callbacks. (Updated `bills.service.spec.ts` in `841842d`.)

### WR-04: Unhandled promise rejections on async mutations in Bills and Chores components

**Files modified:** `apps/web/src/app/features/bills/bills.component.ts`, `apps/web/src/app/features/bills/bill-detail/bill-detail.component.ts`, `apps/web/src/app/features/chores/chores.component.ts`, `apps/web/src/app/features/chores/components/errands-list.component.ts`
**Commit:** `6384dd2`
**Applied fix:** Injected `SnackbarService` in all four components and wrapped all async mutation calls (`onCreateBill`, `onEditBill`, `onMarkPaid`, `onRecordCustomPayment`, `onDeleteBill`, `onCompleteChore`, `onDeleteChore`, `submitNewErrand`, `onToggleErrand`, `onDeleteErrand`) in `try/catch` or `.catch()` with user-facing error snackbars.

### WR-05: UTC vs local date mismatch in `ChoresService` completion check

**Files modified:** `apps/web/src/app/features/chores/services/chores.service.ts`
**Commit:** `2db653a`
**Applied fix:** Replaced `chore.lastCompletion.completedAt.slice(0, 10) === today` with `formatLocalCalendarDate(new Date(chore.lastCompletion.completedAt)) === today` so completion timestamps are compared in local time.

### WR-06: `FAB_QUICK_ACTIONS` routes `Log Chore` and `Record Bill Payment` to `/hub` instead of `/chores` and `/bills`

**Files modified:** `apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts`
**Commit:** `bb39427`
**Applied fix:** Updated `log-chore` to `route: '/chores'` and `record-bill` to `route: '/bills'`. (Updated `dashboard.component.spec.ts` in `841842d`.)

### WR-07: Silent no-op when exporting meals/recipes with zero shopping lists

**Files modified:** `apps/web/src/app/features/meals/components/meal-planner-board.component.ts`, `apps/web/src/app/features/meals/components/recipe-browser.component.ts`
**Commit:** `5d0531f`
**Applied fix:** Injected `SnackbarService` in both components and displayed `'Create a shopping list first to export ingredients.'` when `activeLists.length === 0` and `!this.listsQuery.isLoading()`.

### WR-08: `confirmDeleteHousehold` falls back to `'this household'` as `confirmName` if profile is unloaded

**Files modified:** `apps/web/src/app/features/settings/settings.component.ts`
**Commit:** `df155d8`
**Applied fix:** Disabled both Leave Household and Delete Household buttons until `profileQuery.data()` is loaded, and guarded `confirmLeaveHousehold` and `confirmDeleteHousehold` to show a loading snackbar if the profile or household name is unavailable.

---

_Fixed: 2026-12-03T22:49:30Z_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
