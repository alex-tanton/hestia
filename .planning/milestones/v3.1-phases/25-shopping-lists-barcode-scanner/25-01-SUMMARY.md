---
phase: 25-shopping-lists-barcode-scanner
plan: 01
subsystem: web
tags:
  - shopping-lists
  - optimistic-updates
  - cdk-drag-drop
  - idb-caching
  - bottom-sheet
  - material-3
dependency_graph:
  requires:
    - Fastify shopping list endpoints from Phase 24
    - ActiveHouseholdService (household context & switcher)
    - idb-keyval (offline persistence)
    - TanStack Angular Query
  provides:
    - ListsComponent routes (/lists, /lists/:id)
    - ListsService with IDB active list persistence
    - StoreGroupPanelComponent with subtotal badges & Anywhere group pinned last
    - ListItemRowComponent with 50% opacity strikethrough & drag handles
    - ListSwitcherSheetComponent with active & archived lists
    - ListHeaderMenuComponent with Rename, Clear, Archive, Delete
    - ConfirmActionDialogComponent for destructive confirmation flows
    - EmptyListCardComponent for zero-item lists
  affects:
    - apps/web
tech_stack:
  added: []
  patterns:
    - Optimistic TanStack Query in-place cache toggling with revert callback
    - Prioritized FIFO Undo snackbar via SnackbarService
    - Viewport-responsive switcher (MatBottomSheet on mobile, mat-menu on desktop)
    - CDK drag-and-drop with local IDB sequence persistence
key_files:
  created:
    - apps/web/src/app/features/lists/services/lists.service.ts
    - apps/web/src/app/features/lists/services/lists.service.spec.ts
    - apps/web/src/app/features/lists/components/list-item-row.component.ts
    - apps/web/src/app/features/lists/components/list-item-row.component.spec.ts
    - apps/web/src/app/features/lists/components/store-group-panel.component.ts
    - apps/web/src/app/features/lists/components/list-switcher-sheet.component.ts
    - apps/web/src/app/features/lists/components/list-header-menu.component.ts
    - apps/web/src/app/features/lists/components/empty-list-card.component.ts
    - apps/web/src/app/features/lists/dialogs/confirm-action-dialog.component.ts
    - apps/web/src/app/features/lists/lists.component.ts
    - apps/web/src/app/features/lists/lists.component.spec.ts
  modified:
    - apps/web/src/app/core/icons/icons.ts
    - apps/web/src/app/app.routes.ts
decisions:
  - id: D-01
    summary: Active list switcher opens MatBottomSheet on mobile (<600px) and mat-menu on desktop (>=600px).
  - id: D-08
    summary: Store group accordion panels default to expanded with server-computed subtotals and unpriced counts.
  - id: D-09
    summary: Checking an item applies 50% opacity strikethrough in-place without shifting order and shows FIFO Undo snackbar toast.
  - id: D-10
    summary: Items with merchantId null sort into the final store panel labeled "Anywhere".
  - id: D-11
    summary: CDK drag-and-drop reorders items within store panels and saves sequence to IDB under aisle_order_${listId}_${storeKey}.
status: complete
actuals:
  tokens: 22364
  tasks: 3
  commits: 3
  plan_head_before: e0b4e55b0a109774a662ea29e826b7cdf8e46e37
  plan_head_after: 72d6529b6aec3b69efa1fd4de3abb5abca21e021
---

# Phase 25 Plan 01: Core Shopping List Experience Summary

Delivered the core Hestia shopping list UI featuring store-grouped expansion panels with server subtotals, in-place item check-off with strike-through and 50% dimming, CDK drag-and-drop aisle sequence reordering with IndexedDB persistence, a viewport-responsive list switcher, header actions menu with confirmation dialogs, and an M3 surface empty state card.

## Key Changes

1. **Icons & Lazy-Loaded Routes (`Task 1`):**
   - Registered Material Symbols Rounded SVGs (`sell`, `flash_on`, `drag_indicator`) in `apps/web/src/app/core/icons/icons.ts`.
   - Wired lazy-loaded routes `/lists` and `/lists/:id` pointing to `ListsComponent` in `apps/web/src/app/app.routes.ts`.
   - Built `ListsService` implementing IDB active list caching (`hestia_active_list_${householdId}`), TanStack Query factories for household lists, archived lists, and active list detail, and full mutation operations (`createList`, `renameList`, `archiveList`, `unarchiveList`, `deleteList`, `clearBoughtItems`, `addItem`, `updateItem`, `deleteItem`).
   - Covered `ListsService` with 4 unit tests (`lists.service.spec.ts`).

2. **Store Group Panels, Bought Dimming & CDK Drag-Drop (`Task 2`):**
   - Built `ListItemRowComponent` rendering a 48px accessible row with drag handle, checkbox, item name, source badges (`restaurant`, `sell`), quantity note, price chip, and edit button. When bought, applies strike-through and 50% opacity in-place (`.item-bought`).
   - Built `StoreGroupPanelComponent` with store panel accordion (`mat-expansion-panel`), store header icon, store name, item count chip, server dollar subtotal, unpriced count, and CDK drag-and-drop with IDB persistence (`aisle_order_${listId}_${storeKey}`).
   - Sorted store groups in `ListsComponent` such that unassigned items (`merchantId === null`) are pinned last in "Anywhere" (D-10).
   - Implemented optimistic TanStack Query cache updates for item toggling paired with prioritized FIFO Undo toasts via `SnackbarService.showUndo()`.
   - Covered `ListItemRowComponent` with 6 unit tests (`list-item-row.component.spec.ts`).

3. **List Switcher, Header Menu, Empty Card & Dialogs (`Task 3`):**
   - Built `ListSwitcherSheetComponent` displaying active lists with item counts, expandable "Archived (N)" accordion with restore action, and primary CTA "+ Create Shopping List".
   - Built `ListHeaderMenuComponent` (`more_vert`) providing Rename list, Clear bought items, Archive list, and Delete list.
   - Built `ConfirmActionDialogComponent` supporting destructive confirmation copy for "Clear Bought Items" and "Delete Shopping List" with undo snackbars.
   - Built `EmptyListCardComponent` featuring M3 surface styling (`surface-container-low`), 48px `shopping_cart` icon, and primary/secondary CTA buttons ("Add Grocery Item", "Scan Barcode").
   - Wired responsive list switcher: opens `ListSwitcherSheetComponent` via `MatBottomSheet` on mobile (<600px) and `mat-menu` on desktop (>=600px).
   - Covered `ListsComponent` with 11 comprehensive unit tests (`lists.component.spec.ts`).

## Verification Results

- Unit tests: 21 passing across 3 test suites (`lists.service.spec.ts`, `list-item-row.component.spec.ts`, `lists.component.spec.ts`).
- Monorepo typecheck: 7 of 7 workspace packages pass with zero errors (`tsc --noEmit`).
- Monorepo linting: ESLint passed with 0 errors and 0 warnings.
- Production build: `pnpm --filter @hestia/web build` succeeded with app shell 334.1 KB gzipped (well under the 350 KB budget).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] RxJS imports and local teardown logic**
- **Found during:** Task 1
- **Issue:** `rxjs` is not listed in `apps/web/package.json` direct dependencies, causing runtime bundler errors if imported directly.
- **Fix:** Followed existing dashboard pattern by defining a local `TeardownLogic { unsubscribe(): void; }` interface instead of importing `Subscription` or `BehaviorSubject`.
- **Files modified:** `apps/web/src/app/features/lists/lists.component.ts`, `apps/web/src/app/features/lists/lists.component.spec.ts`

**2. [Rule 1 - Bug] Angular Signal input testing compatibility with Vitest/Analog**
- **Found during:** Task 2
- **Issue:** AnalogJs / Vitest threw `NG0950` / `NG0303` when setting `input.required<ListItem>()` via `componentRef.setInput`.
- **Fix:** Converted component inputs in `ListItemRowComponent` and `StoreGroupPanelComponent` to `@Input({ required: true })` setter/getter backed by internal `signal<T>`.
- **Files modified:** `apps/web/src/app/features/lists/components/list-item-row.component.ts`, `apps/web/src/app/features/lists/components/store-group-panel.component.ts`

**3. [Rule 3 - Blocking Issue] Scoped MatDialog / MatBottomSheet injector override**
- **Found during:** Task 3
- **Issue:** Importing `MatDialogModule` and `MatBottomSheetModule` into `ListsComponent.imports` overrode TestBed mock providers with unconfigured real services.
- **Fix:** Removed module imports from `ListsComponent.imports` since `MatDialog` and `MatBottomSheet` are root-provided services and their template directives are only needed inside `ConfirmActionDialogComponent` and `ListSwitcherSheetComponent`.
- **Files modified:** `apps/web/src/app/features/lists/lists.component.ts`

## Known Stubs

- `ListsComponent.onOpenScanner`: Stub handler for opening barcode scanner HUD; scheduled for implementation in Plan 03 (barcode scanner HUD).
- `ListsComponent.onAddItem`: Stub handler for opening add item modal; scheduled for implementation in Plan 02 (item entry modal).
- `ListsComponent.onEditItem`: Stub handler for opening edit item modal; scheduled for implementation in Plan 02 (item entry modal).

## Threat Surface Scan

Zero new external attack surfaces or unprotected paths. All list operations communicate with authenticated endpoints protected by Fastify session verification, household membership checks, and Postgres RLS.

## Self-Check: PASSED

- Created files exist:
  - `FOUND: apps/web/src/app/features/lists/services/lists.service.ts`
  - `FOUND: apps/web/src/app/features/lists/services/lists.service.spec.ts`
  - `FOUND: apps/web/src/app/features/lists/components/list-item-row.component.ts`
  - `FOUND: apps/web/src/app/features/lists/components/list-item-row.component.spec.ts`
  - `FOUND: apps/web/src/app/features/lists/components/store-group-panel.component.ts`
  - `FOUND: apps/web/src/app/features/lists/components/list-switcher-sheet.component.ts`
  - `FOUND: apps/web/src/app/features/lists/components/list-header-menu.component.ts`
  - `FOUND: apps/web/src/app/features/lists/components/empty-list-card.component.ts`
  - `FOUND: apps/web/src/app/features/lists/dialogs/confirm-action-dialog.component.ts`
  - `FOUND: apps/web/src/app/features/lists/lists.component.ts`
  - `FOUND: apps/web/src/app/features/lists/lists.component.spec.ts`
- Measured task commits exist:
  - `FOUND: 1087b7c` (`feat(web): add icons, routes, lists service, and lists view`)
  - `FOUND: 22c1934` (`feat(web): add store group panels and drag-drop reordering`)
  - `FOUND: 72d6529` (`feat(web): add list switcher sheet, header menu, and dialogs`)
