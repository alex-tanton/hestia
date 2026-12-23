---
phase: 25-shopping-lists-barcode-scanner
plan: 02
subsystem: web
tags:
  - shopping-lists
  - bottom-sheet
  - dialog
  - choice-chips
  - optimistic-updates
  - undo-toast
dependency_graph:
  requires:
    - 25-01 (ListsComponent, ListsService, StoreGroupPanelComponent, ListItemRowComponent)
    - ActiveHouseholdService (favorite stores)
    - SnackbarService (showUndo)
  provides:
    - ItemFormComponent (standalone fast 2-field form with MatChipSet and accordion)
    - Responsive item modal launcher in ListsComponent (MatBottomSheet on mobile, MatDialog on desktop)
    - ListsService item mutations (addItem, updateItem, deleteItem) with optimistic updates and FIFO undo
  affects:
    - apps/web
tech_stack:
  added: []
  patterns:
    - Angular Signals-based form adapter with validation (zero runtime dependency on @angular/forms)
    - Responsive modal launcher (MatBottomSheet <600px, MatDialog >=600px with 480px width)
    - Single-tap store selection via MatChipSet with "+ Other store" input toggle
    - Collapsible "More options" MatExpansionPanel with Quantity, Price in dollars, and Notes
    - Optimistic TanStack Query cache updates with prioritized FIFO Undo toast
key_files:
  created:
    - apps/web/src/app/features/lists/item-form/item-form.component.ts
    - apps/web/src/app/features/lists/item-form/item-form.component.spec.ts
  modified:
    - apps/web/src/app/features/lists/lists.component.ts
    - apps/web/src/app/features/lists/lists.component.spec.ts
    - apps/web/src/app/features/lists/services/lists.service.ts
    - apps/web/src/app/features/lists/services/lists.service.spec.ts
decisions:
  - id: D-12
    summary: Add/Edit item modal opens as MatBottomSheet on mobile (<600px) and centered MatDialog (480px width) on desktop (>=600px).
  - id: D-13
    summary: Item form presents a fast 2-field layout (auto-focused Name and store choice chips) with secondary fields (Quantity, Price, Notes) collapsed in "More options".
  - id: D-14
    summary: Store choice chips render Anywhere, favorite stores, and "+ Other store" with an inline text input.
  - id: D-15
    summary: Submitting immediately saves the item, closes the modal without delay, and triggers an Undo snackbar toast that removes the item when tapped.
status: complete
actuals:
  tokens: 14400
  tasks: 3
  commits: 3
  plan_head_before: da95a6e29d952f8a8218032055c5bfb8c3a91c86
  plan_head_after: 3ed33bb668ee87f94b955d419622fe4987bcc53c
---

# Phase 25 Plan 02: Add/Edit Grocery Item Modal Summary

Delivered the sub-3-second fast grocery item entry modal accessible via mobile bottom sheet and desktop dialog, featuring auto-focused Item Name, single-tap store choice chips, collapsible "More options" drawer, instantaneous save with FIFO Undo snackbar, and optimistic cache mutations.

## Key Changes

1. **Responsive Modal Launcher & Primary FAB (`Task 1`):**
   - Added circular primary FAB (`button mat-fab color="primary"`) pinned to the bottom-right of `ListsComponent` with 24px desktop and 96px mobile clearance (clearing 80px bottom navigation + 16px buffer) with `aria-label="Add grocery item"` (D-12).
   - Wired `openItemForm()` to evaluate viewport width via `BreakpointObserver.isMatched('(max-width: 599.98px)')`: opens `ItemFormComponent` in `MatBottomSheet` on mobile (<600px) and `MatDialog` with 480px fixed width on desktop (>=600px).
   - Hooked empty state card "Add Grocery Item" CTA to the same `openItemForm()` launcher.
   - Handled modal result dispatching to `addItem` or `updateItem` with immediate UI responsiveness.
   - Added 8 new unit tests to `lists.component.spec.ts` covering FAB rendering, responsive modal launches, and submission handling.

2. **Fast 2-Field Item Entry Form (`Task 2`):**
   - Built `ItemFormComponent` standalone component providing dual `MatBottomSheetRef` and `MatDialogRef` injection with fallback for direct testing.
   - Implemented autofocus on the Item Name input with `cdkFocusInitial` and template `#nameInput` autofocusing within 100ms.
   - Built single-tap store selection chips using `mat-chip-set` and `mat-chip-option`:
     - Default "Anywhere" chip (`merchantId: null`)
     - Household favorite store chips sorted alphabetically from `ActiveHouseholdService`
     - "+ Other store" option toggling an inline store name input (`#otherStoreInput`)
   - Built collapsible "More options" accordion using `mat-expansion-panel` holding:
     - Quantity stepper/input with decrement, increment, and unit selector
     - Price input displayed in dollars (`$0.00`) and converted to integer cents on submission
     - Notes textarea for aisle descriptions or brand preferences
   - Wired keyboard shortcuts: Enter submits form from the Name field; Escape closes without saving.
   - Ensured instantaneous modal dismissal upon submit with emitted data payload.
   - Added 13 unit tests in `item-form.component.spec.ts` testing name validation, store chip selection, dollar-to-cents price conversion, "More options" expansion, keyboard Enter submission, and edit mode pre-population.

3. **Optimistic Mutations, Undo Snacking & Row Actions (`Task 3`):**
   - Implemented `addItem(listId, item)` in `ListsService` generating client-side temporary IDs, optimistically inserting into query cache under the appropriate store group, issuing prioritized `SnackbarService.showUndo('Item added to {storeName}. Tap "Undo" to remove.', undoFn)`, and syncing to API.
   - Implemented `updateItem(listId, itemId, body)` with optimistic query cache updates and server rollback on failure.
   - Implemented `deleteItem(listId, itemId)` with immediate cache item removal and Undo toast restoring the deleted item.
   - Connected `ListItemRowComponent` edit trigger `(edit)="editItem.emit(item)"` through `StoreGroupPanelComponent` to `ListsComponent.openEditItemModal(item)`.
   - Connected `ListsComponent.handleItemFormResult` to `addItem` (for new items) and `updateItem` (when `data.item` is present).
   - Added unit test coverage across `lists.service.spec.ts` (7 tests) and `lists.component.spec.ts` (19 tests).

## Verification Results

- All 4 test suites under `apps/web/src/app/features/lists/` passed (45 tests passed):
  - `src/app/features/lists/services/lists.service.spec.ts` (7 tests)
  - `src/app/features/lists/components/list-item-row.component.spec.ts` (6 tests)
  - `src/app/features/lists/item-form/item-form.component.spec.ts` (13 tests)
  - `src/app/features/lists/lists.component.spec.ts` (19 tests)
- Full workspace typecheck passed (`pnpm typecheck` exited with code 0 across all 7 projects).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical Functionality / Tooling] Implemented Signal-based Form Adapter in place of `@angular/forms`**
- **Found during:** Task 2
- **Issue:** The repository does not include `@angular/forms` in `apps/web/package.json` to keep client bundle size minimal (consistent with `onboarding.component.ts`). Importing `@angular/forms` caused build/test failure.
- **Fix:** Implemented lightweight reactive `ItemFormAdapter` and `ItemFormAdapterImpl` backed by Angular Signals providing `valid`, `invalid`, `touched`, `errors`, and field value observables/signals matching form control ergonomics.
- **Files modified:** `apps/web/src/app/features/lists/item-form/item-form.component.ts`
- **Commit:** `f2dba0c`

**2. [Rule 1 - Bug] TypeScript `exactOptionalPropertyTypes` compatibility in `ItemFormData`**
- **Found during:** Task 1 & Task 3
- **Issue:** `ItemFormData` optional properties `item?: ListItem | null` threw TypeScript errors when `undefined` was passed under `exactOptionalPropertyTypes: true`.
- **Fix:** Explicitly annotated optional fields with `| undefined` union types (`item?: ListItem | null | undefined;`).
- **Files modified:** `apps/web/src/app/features/lists/lists.component.ts`, `apps/web/src/app/features/lists/item-form/item-form.component.ts`
- **Commit:** `a863136`, `f2dba0c`

**3. [Rule 1 - Bug] Discriminated union handling for `CreateListItemRequest` in `addItem` undo**
- **Found during:** Task 3
- **Issue:** When restoring deleted items in `deleteItem` undo, `itemToRestore.source` could be `'from_recipe'` or `'from_deal'`, which clashed with `CreateListItemRequest` strict union typing (`'manual' | 'from_deal'`).
- **Fix:** Sanitized payload to create `'from_deal'` if `dealExternalId` is present, otherwise `'manual'`.
- **Files modified:** `apps/web/src/app/features/lists/services/lists.service.ts`
- **Commit:** `3ed33bb`

## Self-Check: PASSED
- FOUND: apps/web/src/app/features/lists/item-form/item-form.component.ts
- FOUND: apps/web/src/app/features/lists/item-form/item-form.component.spec.ts
- FOUND: apps/web/src/app/features/lists/lists.component.ts
- FOUND: apps/web/src/app/features/lists/lists.component.spec.ts
- FOUND: apps/web/src/app/features/lists/services/lists.service.ts
- FOUND: apps/web/src/app/features/lists/services/lists.service.spec.ts
- FOUND: .planning/phases/25-shopping-lists-barcode-scanner/25-02-SUMMARY.md
- FOUND COMMIT: a863136 (feat(web): add responsive item modal launcher and primary FAB)
- FOUND COMMIT: f2dba0c (feat(web): create fast 2-field item entry form with store choice chips)
- FOUND COMMIT: 3ed33bb (feat(web): wire item mutations with optimistic updates and undo snackbar)
