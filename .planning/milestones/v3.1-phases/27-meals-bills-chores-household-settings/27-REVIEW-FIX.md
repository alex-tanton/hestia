---
phase: 27-meals-bills-chores-household-settings
fixed_at: 2026-12-03T22:50:00Z
review_path: C:/Users/actanton/Development/Aberrance/hestia/.planning/phases/27-meals-bills-chores-household-settings/27-REVIEW.md
iteration: 1
findings_in_scope: 11
fixed: 11
skipped: 0
status: all_fixed
---

# Phase 27: Code Review Fix Report

**Fixed at:** 2026-12-03T22:50:00Z
**Source review:** `C:/Users/actanton/Development/Aberrance/hestia/.planning/phases/27-meals-bills-chores-household-settings/27-REVIEW.md`
**Iteration:** 1
**Verification environment:** Main checkout (`workflow.use_worktrees: false`)

**Summary:**
- Findings in scope: 11 (3 Critical, 8 Warning; `fix_scope: critical_warning`)
- Fixed: 11
- Skipped: 0

## Verification

- `@hestia/web` typecheck (`pnpm --filter @hestia/web typecheck`): **Passed** (`tsc --noEmit`, 0 errors)
- `@hestia/web` unit tests (`pnpm --filter @hestia/web test -- --maxWorkers=2`): **Passed** (47/47 test files, 317/317 tests)
- Spec updates commit: `841842d` (`test(web): update specs for phase 27 review fixes`)

## Fixed Issues

### CR-01: Meal export "Undo" deletes pre-existing shopping list items when target list is uncached

**Files modified:** `apps/web/src/app/features/meals/services/meals.service.ts`, `apps/web/src/app/features/meals/services/meals.service.spec.ts`
**Commit:** `38c4273`
**Applied fix:** Passed the cached `ShoppingListDetail | undefined` baseline to `handleExportSuccess`; when no baseline is cached, shows a non-destructive confirmation snackbar instead of `showUndo`. Wrapped the `Promise.all` undo delete call in `try/catch` with user-facing error feedback. Added unit tests covering uncached export and undo delete failure.

### CR-02: `RecipeBrowserComponent` outputs are not wired in `MealsComponent`, leaving "+ New Recipe" and "Add to Plan" as no-ops

**Files modified:** `apps/web/src/app/features/meals/meals.component.ts`, `apps/web/src/app/features/meals/components/recipe-browser.component.ts`, `apps/web/src/app/features/meals/meals.component.spec.ts`
**Commit:** `beb5d4d`
**Applied fix:** Bound `(addToPlanRequested)="onAddRecipeToPlan($event)"` in `MealsComponent` to switch to the Planner tab and prompt slot selection via `SnackbarService`. Removed the unimplemented `+ New Recipe` button and `createRecipeRequested` output from `RecipeBrowserComponent`. Added a unit test for `onAddRecipeToPlan`.

### CR-03: Editing a daily bill or annual chore silently overwrites its `recurrenceUnit`

**Files modified:** `apps/web/src/app/features/bills/components/bill-form-dialog.component.ts`, `apps/web/src/app/features/chores/components/chore-form-dialog.component.ts`
**Commit:** `c468b74`
**Applied fix:** Added `'day'` (`Daily`) to `RecurrencePreset`, `resolveInitialPreset`, `mapPresetToUnit`, and `<mat-select>` options in `BillFormDialogComponent`, and added `'year'` (`Annual`) to `ChoreFormRecurrencePreset`, `resolveInitialPreset`, and `<mat-select>` options in `ChoreFormDialogComponent`.

### WR-01: `Quick (<30m)` recipe filter chip filters by `servings <= 4`

**Files modified:** `apps/web/src/app/features/meals/components/recipe-browser.component.ts`
**Commit:** `9b5fb42`
**Applied fix:** Removed the misleading `Quick (<30m)` filter chip and `'quick'` filter branch since `Recipe` has no duration field.

### WR-02: `PushPreferencesComponent.isEnabled` ignores `householdId` for `weekly_meal_nudge`

**Files modified:** `apps/web/src/app/features/settings/components/push-preferences.component.ts`
**Commit:** `3b3957f`
**Applied fix:** Injected `ActiveHouseholdService` into `PushPreferencesComponent` and scoped `weekly_meal_nudge` (`householdNotificationType`) preference lookup to `p.householdId === activeHouseholdId`.

### WR-03: `markBillPaid` undo snackbar shows stale due date as "Next due" and lacks undo error handling

**Files modified:** `apps/web/src/app/features/bills/services/bills.service.ts`, `apps/web/src/app/features/chores/services/chores.service.ts`
**Commit:** `45915b5`
**Applied fix:** Removed the stale `Next due: ${bill.currentOccurrenceDate}` interpolation from `markBillPaid`'s undo snackbar and added `.catch()` error handling with `SnackbarService.show(...)` to both `undoPayment` and `undoChoreCompletion`.

### WR-04: Unhandled promise rejections on async mutations in Bills and Chores components

**Files modified:** `apps/web/src/app/features/bills/bills.component.ts`, `apps/web/src/app/features/bills/bill-detail/bill-detail.component.ts`, `apps/web/src/app/features/chores/chores.component.ts`, `apps/web/src/app/features/chores/components/errands-list.component.ts`
**Commit:** `6384dd2`
**Applied fix:** Injected `SnackbarService` and wrapped all async mutation handlers (`onCreateBill`, `onEditBill`, `onMarkPaid`, `onRecordCustomPayment`, `onDeleteBill`, `onCompleteChore`, `onDeleteChore`, `submitNewErrand`, `onToggleErrand`, `onDeleteErrand`) in `try/catch` or `.catch()` with user-facing error snackbars.

### WR-05: UTC vs local date mismatch in `ChoresService` completion check

**Files modified:** `apps/web/src/app/features/chores/services/chores.service.ts`
**Commit:** `2db653a`
**Applied fix:** Replaced `chore.lastCompletion.completedAt.slice(0, 10) === today` with `formatLocalCalendarDate(new Date(chore.lastCompletion.completedAt)) === today` so completion checks compare local calendar dates consistently.

### WR-06: `FAB_QUICK_ACTIONS` routes `Log Chore` and `Record Bill Payment` to `/hub` instead of `/chores` and `/bills`

**Files modified:** `apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts`
**Commit:** `bb39427`
**Applied fix:** Updated `log-chore` to `route: '/chores'` and `record-bill` to `route: '/bills'`.

### WR-07: Silent no-op when exporting meals/recipes with zero shopping lists

**Files modified:** `apps/web/src/app/features/meals/components/meal-planner-board.component.ts`, `apps/web/src/app/features/meals/components/recipe-browser.component.ts`
**Commit:** `5d0531f`
**Applied fix:** Injected `SnackbarService` into both components and displayed `'Create a shopping list first to export ingredients.'` when `activeLists.length === 0` and `!this.listsQuery.isLoading()`.

### WR-08: `confirmDeleteHousehold` falls back to `'this household'` as `confirmName` if profile is unloaded

**Files modified:** `apps/web/src/app/features/settings/settings.component.ts`
**Commit:** `df155d8`
**Applied fix:** Disabled the Leave Household and Delete Household buttons until `profileQuery.data()` is loaded and guarded `confirmLeaveHousehold()` / `confirmDeleteHousehold()` against missing profile or empty household name.

---

_Fixed: 2026-12-03T22:50:00Z_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
