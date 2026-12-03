---
phase: 27-meals-bills-chores-household-settings
reviewed: 2026-12-03T22:18:00Z
depth: standard
files_reviewed: 29
files_reviewed_list:
  - apps/web/src/app/app.routes.ts
  - apps/web/src/app/features/meals/meals.component.ts
  - apps/web/src/app/features/meals/services/meals.service.ts
  - apps/web/src/app/features/meals/services/meal-modal.service.ts
  - apps/web/src/app/features/meals/components/meal-planner-board.component.ts
  - apps/web/src/app/features/meals/components/meal-placement-dialog.component.ts
  - apps/web/src/app/features/meals/components/list-picker-dialog.component.ts
  - apps/web/src/app/features/meals/components/recipe-browser.component.ts
  - apps/web/src/app/features/bills/bills.component.ts
  - apps/web/src/app/features/bills/bill-detail/bill-detail.component.ts
  - apps/web/src/app/features/bills/services/bills.service.ts
  - apps/web/src/app/features/bills/components/bill-form-dialog.component.ts
  - apps/web/src/app/features/bills/components/spend-summary-hero.component.ts
  - apps/web/src/app/features/chores/chores.component.ts
  - apps/web/src/app/features/chores/services/chores.service.ts
  - apps/web/src/app/features/chores/components/chore-form-dialog.component.ts
  - apps/web/src/app/features/chores/components/chore-list-row.component.ts
  - apps/web/src/app/features/chores/components/errands-list.component.ts
  - apps/web/src/app/features/settings/settings.component.ts
  - apps/web/src/app/features/settings/services/settings.service.ts
  - apps/web/src/app/features/settings/services/web-push.service.ts
  - apps/web/src/app/features/settings/components/member-roster.component.ts
  - apps/web/src/app/features/settings/components/member-invite-dialog.component.ts
  - apps/web/src/app/features/settings/components/danger-zone-dialog.component.ts
  - apps/web/src/app/features/settings/components/push-preferences.component.ts
  - apps/web/src/app/features/hub/hub.component.ts
  - apps/web/src/app/features/dashboard/dashboard.component.ts
  - apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts
  - apps/web/src/app/features/dashboard/fab/fab-quick-actions-sheet.component.ts
findings:
  critical: 3
  warning: 8
  info: 2
  total: 13
status: issues_found
---

# Phase 27: Code Review Report

**Reviewed:** 2026-12-03T22:18:00Z
**Depth:** standard
**Files Reviewed:** 29
**Status:** issues_found

## Narrative Findings (AI reviewer)

### Summary

Reviewed all 29 non-test source files created or modified in Phase 27 (`27-01` through `27-05`) across `meals`, `bills`, `chores`, `settings`, `hub`, `dashboard`, and `app.routes.ts`. Overall architecture is clean (standalone OnPush Angular components, Zod-validated `ApiClientService` responses, TanStack Query caching, and Material 3 tokens), with no injection or XSS vulnerabilities found. However, adversarial review uncovered **3 critical correctness/data-loss issues** (destructive meal-export undo when the target list is uncached, unwired recipe browser action buttons, and silent recurrence-unit corruption when editing daily bills or annual chores) and **8 warnings** around error handling, timezone date comparison, multi-household notification preference matching, and incomplete FAB routing.

### Critical Issues

#### CR-01: Meal export "Undo" deletes pre-existing shopping list items when target list is uncached

**File:** `apps/web/src/app/features/meals/services/meals.service.ts:268-277, 294-303, 320-329, 382-403`
**Issue:** `exportWeekToListMutation`, `exportEntryToListMutation`, and `exportRecipeToListMutation` snapshot `previousIds` from `this.queryClient.getQueryData<ShoppingListDetail>(queryKeys.list(hhId, listId))`. If the user has not yet opened that shopping list in the current session, `getQueryData` returns `undefined`, making `previousIds` an empty `Set`. `handleExportSuccess` then computes `addedItemIds` as all item IDs in the returned `ShoppingListDetail`, so tapping "Undo" deletes **every** pre-existing item on that shopping list. Additionally, `Promise.all(...)` in the undo callback has no `.catch()` handler, leaving failed deletes as unhandled promise rejections.
**Fix:**
```typescript
const previousDetail = this.queryClient.getQueryData<ShoppingListDetail>(
  queryKeys.list(hhId, listId),
);
// Only offer item-deletion undo when we have a confirmed baseline snapshot (or fetch it first).
if (!previousDetail) {
  this.snackbar.show('Added meal ingredients to shopping list.');
  return;
}
```
And wrap the `Promise.all` undo call in `try/catch` with `this.snackbar.show(...)` on error.

#### CR-02: `RecipeBrowserComponent` outputs are not wired in `MealsComponent`, leaving "+ New Recipe" and "Add to Plan" as no-ops

**File:** `apps/web/src/app/features/meals/meals.component.ts:33-35` (and `apps/web/src/app/features/meals/components/recipe-browser.component.ts:86, 125, 292-293`)
**Issue:** `RecipeBrowserComponent` renders "+ New Recipe" and per-card "Add to Plan" buttons that emit `createRecipeRequested` and `addToPlanRequested`. `MealsComponent` renders `<app-recipe-browser></app-recipe-browser>` without binding either output, so both buttons do nothing when clicked.
**Fix:** Bind `(addToPlanRequested)="onAddRecipeToPlan($event)"` and `(createRecipeRequested)="onCreateRecipe()"` in `MealsComponent` and implement the corresponding handlers (or remove/hide the unimplemented buttons until their dialogs exist).

#### CR-03: Editing a daily bill or annual chore silently overwrites its `recurrenceUnit`

**File:** `apps/web/src/app/features/bills/components/bill-form-dialog.component.ts:78-84, 456-468` and `apps/web/src/app/features/chores/components/chore-form-dialog.component.ts:49, 89-100`
**Issue:**
- In `BillFormDialogComponent`, `resolveInitialPreset(bill)` has no `'day'` branch and falls through to `'month'`. Editing any field on an existing daily bill (`recurrenceUnit === 'day'`) and saving silently changes its `recurrenceUnit` to `'month'`.
- In `ChoreFormDialogComponent`, `ChoreFormRecurrencePreset` omits `'year'` even though `RecurrenceUnit` and `ChoreListRowComponent` (`chore-list-row.component.ts:46`) support `'year'` (`Annual`). `resolveInitialPreset(chore)` falls back to `'week'`, silently changing any edited annual chore to `'week'`.
**Fix:** Add `'day'` to `RecurrencePreset` / `BillFormDialogComponent` and `'year'` to `ChoreFormRecurrencePreset` / `ChoreFormDialogComponent`, including `<mat-option>` entries and `resolveInitialPreset` / `mapPresetToUnit` branches.

### Warnings

#### WR-01: `Quick (<30m)` recipe filter chip filters by `servings <= 4`

**File:** `apps/web/src/app/features/meals/components/recipe-browser.component.ts:76-78, 322-324`
**Issue:** The filter chip is labeled `Quick (<30m)`, but `filteredRecipes` implements `mode === 'quick'` as `recipe.servings !== null && recipe.servings > 4`. `Recipe` in `@hestia/shared` has no duration field, so this misleads users by hiding >4-serving recipes and showing slow recipes with <=4 servings.
**Fix:** Remove the `Quick (<30m)` chip until recipe duration metadata is added to the schema, or replace it with a filter backed by an actual `Recipe` property.

#### WR-02: `PushPreferencesComponent.isEnabled` ignores `householdId` for `weekly_meal_nudge`

**File:** `apps/web/src/app/features/settings/components/push-preferences.component.ts:305-309`
**Issue:** `weekly_meal_nudge` preferences are scoped per `householdId` (`WebPushService.updateNotificationPreference` sends `householdId: activeHouseholdId`), and `NotificationPreference` includes `householdId: string | null`. `isEnabled(type)` uses `prefs?.find((p) => p.type === type)` without checking `p.householdId`, so multi-household users can see another household's `weekly_meal_nudge` toggle state.
**Fix:** Inject `ActiveHouseholdService` and match `p.type === type && (type !== householdNotificationType || p.householdId === activeHouseholdId)`.

#### WR-03: `markBillPaid` undo snackbar shows stale due date as "Next due" and lacks undo error handling

**File:** `apps/web/src/app/features/bills/services/bills.service.ts:177-182` (and `apps/web/src/app/features/chores/services/chores.service.ts:249`)
**Issue:** `markBillPaid` interpolates `${bill.currentOccurrenceDate}` from the pre-payment `bill` snapshot into `"Next due: ..."`, displaying the just-paid date rather than the next occurrence date. Additionally, both `undoPayment` and `undoChoreCompletion` are invoked with `void` and no `.catch()`, causing unhandled promise rejections if the undo API call fails.
**Fix:** Omit the stale date or read the updated occurrence date after invalidation, and wrap undo calls in `try/catch` with `this.snackbar.show(...)` on failure.

#### WR-04: Unhandled promise rejections on async mutations in Bills and Chores components

**File:** `apps/web/src/app/features/bills/bills.component.ts:598-640`, `apps/web/src/app/features/bills/bill-detail/bill-detail.component.ts:419-435`, `apps/web/src/app/features/chores/chores.component.ts:379-385`, `apps/web/src/app/features/chores/components/errands-list.component.ts:257-278`
**Issue:** Mutation handlers (`onCreateBill`, `onEditBill`, `onMarkPaid`, `onRecordCustomPayment`, `onDeleteBill`, `onCompleteChore`, `onDeleteChore`, `submitNewErrand`, `onToggleErrand`, `onDeleteErrand`) do not catch errors, resulting in unhandled promise rejections and no user-facing error feedback when requests fail.
**Fix:** Wrap each mutation call in `try/catch` and display a clear error message via `SnackbarService`.

#### WR-05: UTC vs local date mismatch in `ChoresService` completion check

**File:** `apps/web/src/app/features/chores/services/chores.service.ts:86-89`
**Issue:** `today` is computed in local time (`getTodayIso()`), while `chore.lastCompletion.completedAt.slice(0, 10)` extracts the UTC calendar date. In non-UTC timezones near midnight (e.g., evening in the Americas), `completedAt.slice(0, 10)` can be tomorrow's UTC date and fail `=== today`.
**Fix:** Convert `chore.lastCompletion.completedAt` to a local `Date` and format it with `formatLocalCalendarDate(new Date(chore.lastCompletion.completedAt))` before comparing with `today`.

#### WR-06: `FAB_QUICK_ACTIONS` routes `Log Chore` and `Record Bill Payment` to `/hub` instead of `/chores` and `/bills`

**File:** `apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts:18-37`
**Issue:** Phase 27-05 updated `DashboardComponent` to deep-link to `/chores` and `/bills`, but `FAB_QUICK_ACTIONS` (used by both the desktop FAB menu and mobile `FabQuickActionsSheetComponent`) still routes `log-chore` and `record-bill` to `/hub`.
**Fix:** Update `log-chore` to `route: '/chores'` and `record-bill` to `route: '/bills'`.

#### WR-07: Silent no-op when exporting meals/recipes with zero shopping lists

**File:** `apps/web/src/app/features/meals/components/meal-planner-board.component.ts:541-543` and `apps/web/src/app/features/meals/components/recipe-browser.component.ts:334-336`
**Issue:** `if (activeLists.length === 0) return;` silently ignores "Add Week to List" and "Add to List" clicks when the household has no active shopping lists (or while `listsQuery` is still loading).
**Fix:** Show a snackbar prompt (e.g., `'Create a shopping list first to export ingredients.'`) when `activeLists.length === 0` and `!this.listsQuery.isLoading()`.

#### WR-08: `confirmDeleteHousehold` falls back to `'this household'` as `confirmName` if profile is unloaded

**File:** `apps/web/src/app/features/settings/settings.component.ts:512-535`
**Issue:** When `profileQuery.data()` is not yet loaded and `householdName()` is `''`, `name` falls back to `'this household'` and is sent as `confirmName` to `deleteHousehold(name)`, which will fail backend household-name confirmation.
**Fix:** Disable the Delete Household / Leave Household actions until `profileQuery.data()` has loaded, or guard `confirmDeleteHousehold` when `profileQuery.data()` is absent.

### Info

#### IN-01: `WebPushService.subscribeToPush` is unused in `PushPreferencesComponent`

**File:** `apps/web/src/app/features/settings/components/push-preferences.component.ts:102-142` and `apps/web/src/app/features/settings/services/web-push.service.ts:46-87`
**Issue:** `WebPushService.subscribeToPush(vapidPublicKey)` is implemented but never called from `PushPreferencesComponent`, which only exposes a "Send Test Notification" button.
**Fix:** Add an "Enable Push Notifications" button when `permissionStatus() === 'default'` or remove dead subscription code if handled elsewhere.

#### IN-02: `ChoresComponent` lacks a query error state UI

**File:** `apps/web/src/app/features/chores/chores.component.ts:56-59`
**Issue:** When `choresQuery.isError()` is true, `ChoresComponent` falls through to render the "All chores completed for today" celebration banner instead of an error/retry card (unlike `BillsComponent`).
**Fix:** Add an `@else if (choresQuery.isError())` block with a retry button calling `choresQuery.refetch()`.

---

_Reviewed: 2026-12-03T22:18:00Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
