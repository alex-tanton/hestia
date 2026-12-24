# Phase 25: Shopping Lists & Barcode Scanner - Context

**Gathered:** 2026-11-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Build the shopping list ecosystem with optimistic check-off, item entry sheet/dialog, and device camera barcode scanner integration. Covers requirements LIST-01 through LIST-04:
- LIST-01: User can view and manage shopping lists organized by store groups with item counts.
- LIST-02: User can check off grocery items with optimistic checkbox state and instant `MatSnackBar` Undo option.
- LIST-03: User can add and edit grocery items using an ergonomic modal (`MatBottomSheet` on mobile, `MatDialog` on desktop).
- LIST-04: User can scan physical grocery item barcodes with the device camera, receiving Web Audio audio cues and instant product identification from Open Food Facts.
</domain>

<decisions>
## Implementation Decisions

### Visual Confirmation Gate
- **D-00:** Before committing to any visual elements, display them to the user for confirmation. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets (carried forward from Phase 22, 23, 24).

### List Navigation & Multi-List Switching
- **D-01:** Direct landing on active list with responsive switcher: Navigating to `/lists` displays the user's active household shopping list directly. The view title chip/arrow triggers `MatBottomSheet` on mobile (<600px) and `mat-menu` on desktop (>=600px) showing household lists and "+ Create New List" (mirroring Phase 23 D-03). — **Reversibility:** costly — Core navigation hierarchy and primary screen entry pattern.
- **D-02:** List header three-dot menu (`more_vert`): Provides secondary actions: "Rename list", "Clear bought items", "Archive list", and "Delete list" (with confirmation dialog). — **Reversibility:** reversible — Component header layout and contextual menu.
- **D-03:** Client-side active list persistence with fallback: Stores active `listId` in client state / `idb-keyval` per household, falling back to the most recently updated list if unset or deleted. — **Reversibility:** costly — State persistence contract across app launches.
- **D-04:** Route parameter with fallback: Supports `/lists` and `/lists/:id` route parameter for deep linking and sharing while maintaining offline PWA caching. — **Reversibility:** reversible — Router configuration and URL mapping.
- **D-05:** Tonal M3 empty state card: When list has zero items, renders a centered surface card with `shopping_cart` icon, guidance copy, and "Add Item" + "Scan Barcode" quick action buttons. — **Reversibility:** reversible — Empty state presentation.
- **D-06:** Subtle item source badges: Deals and recipes display a subtle tonal chip/icon (e.g. `restaurant` for meal plan recipes, `sell`/sale badge for deals), keeping manual items clean and uncluttered without per-item author clutter. — **Reversibility:** reversible — Item row presentation.
- **D-07:** Expandable archived lists section: Archived lists are viewed and restored via an expandable accordion panel labeled "Archived (N)" at the bottom of the list switcher sheet. — **Reversibility:** reversible — Secondary archive management interaction.

### Store Grouping & Check-off Behavior
- **D-08:** Collapsible accordion panels (`mat-expansion-panel`): Items are grouped by store in expansion panels (default open) displaying store name, item count chip, and computed subtotal; users can collapse stores as they finish them. — **Reversibility:** costly — Structural grouping container layout for all list views.
- **D-09:** In-place strikethrough with dimming: Tapping an item checkbox immediately marks it bought with strike-through text and 50% opacity in-place, accompanied by an instant `MatSnackBar` Undo toast. Items move to the bottom only when user taps "Clear/archive bought". — **Reversibility:** costly — Core in-store shopping feedback model and mutation lifecycle.
- **D-10:** "Anywhere" items pinned last: Items without an assigned store (`merchantId: null`) are pinned in the final store expansion panel labeled "Anywhere" with store icon. — **Reversibility:** reversible — Group sorting layout.
- **D-11:** CDK drag-and-drop manual reordering: Items within each store group can be reordered via CDK Drag and Drop (`cdkDropList`) to allow users to match their custom supermarket aisle path. — **Reversibility:** costly — CDK dnd module integration and order persistence.

### Add/Edit Item Sheet Ergonomics
- **D-12:** Primary FAB only: Single floating action button at bottom-right triggers the Add Item modal (`MatBottomSheet` on mobile <600px, `MatDialog` on desktop >=600px), with store pre-selected to Anywhere or active store panel. — **Reversibility:** reversible — FAB click handler and positioning.
- **D-13:** Minimalist two-field form: Modal features an auto-focused Item Name field and Store selector, with Quantity, Price, and Notes tucked neatly inside a collapsible "More options" accordion for rapid <3 second additions. — **Reversibility:** costly — Core item entry form layout and validation schema.
- **D-14:** Tonal Store Choice Chips (`mat-chip-set`): Single-tap choice chips for household favorite stores (from onboarding) plus "Anywhere" and "+ Other store" for one-tap store assignment on touch screens. — **Reversibility:** reversible — Store picker UI component.
- **D-15:** Always close on save: Submitting the form (via Enter or "Save" button) immediately saves the item, closes the modal, and presents an Undo snackbar toast. — **Reversibility:** reversible — Form submission workflow.

### Barcode Scanner HUD & Scanning Modes
- **D-16:** Top Bar scanner icon button + empty state action: Scanner camera is triggered via a dedicated `qr_code_scanner` icon button in the Top App Bar and from the empty list card button. — **Reversibility:** reversible — Action trigger locations.
- **D-17:** M3 Segmented Button in HUD (`Add to list | Mark bought`): Full-screen dark-scheme dialog displays a segmented button toggling between adding new items and shopping cart check-off mode. — **Reversibility:** costly — Viewfinder HUD interaction model and dual-mode state machine.
- **D-18:** In-HUD confirmation sheet: Detecting a barcode pauses the camera and displays a mini M3 card overlay with resolved product name, photo from Open Food Facts, store chip, and "Add to list" confirm button. — **Reversibility:** costly — Scanner camera lifecycle, API proxy integration, and confirmation gate.
- **D-19:** Inline unknown product prompt & manual keypad tab: When Open Food Facts lookup misses or camera is offline/denied, HUD offers inline product name input to save the item and a "Type code" keypad tab. — **Reversibility:** reversible — Fallback presentation logic.
- **D-20:** Web Audio feedback: Emits synthesized clean audio chime and triggers haptic vibration (`navigator.vibrate`) upon barcode detection. — **Reversibility:** reversible — Sensory feedback integration.

### the agent's Discretion
- D-04: Route parameter `/lists/:id` with `/lists` automatic redirect to active list.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture & Design
- `.planning/research/ARCHITECTURE.md` — Component structure, Signals data flow, and CDK BreakpointObserver strategy
- `.planning/research/FEATURES.md` — Section 4: Shopping Lists & Barcode Scanner components
- `.planning/research/PITFALLS.md` — Zero bespoke CSS, no ::ng-deep, responsive BreakpointObserver patterns

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — LIST-01 through LIST-04
- `.planning/PROJECT.md` — Offline-first PWA, verified barcode scanning, single-household isolation
- `.planning/ROADMAP.md` — Phase 25 goals, dependencies, and success criteria

### Data Contracts & Schemas
- `packages/shared/src/api/lists.ts` — `ListItem`, `StoreGroup`, `ShoppingListDetail`, query & mutation schemas
- `packages/shared/src/api/barcodes.ts` — `barcodeSchema`, `BarcodeProduct`

### Prior Phase Decisions
- `.planning/phases/24-authentication-onboarding-dashboard/24-CONTEXT.md` — Favorite store chips, FAB quick actions, in-card mutations
- `.planning/phases/23-core-services-auth-adaptive-shell/23-CONTEXT.md` — Responsive bottom sheet/dialog pattern (D-03), single-`<h1>` rule (D-10), FAB offset (D-12), FIFO snackbar with Undo (D-16)
- `.planning/phases/22-angular-19-material-design-3-foundation/22-CONTEXT.md` — Material 3 Warm Terracotta theming, inline SVGs, TanStack Query persistence
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `apps/web/src/app/core/api/api-client.service.ts`: Singleton API client wrapping typed Fastify endpoints (`/api/households/:id/lists`, `/api/barcodes/:barcode`).
- `apps/web/src/app/core/feedback/snackbar.service.ts`: Single-slot persistent FIFO snackbar service supporting Undo action triggers.
- `apps/web/src/app/core/household/active-household.service.ts`: Active household signal, switcher integration, and cache partition.
- `apps/web/src/app/core/icons/icon-registry.ts`: Material Symbols Rounded inline SVGs (including `checklist`, `checklist_filled`, `shopping_cart`, `qr_code_scanner`, `add`, `more_vert`, `delete`, `edit`, `undo`, `check`, `expand_more`, `expand_less`).
- `apps/web/src/app/core/offline/offline-queue.service.ts`: Offline mutation queue for reliable background syncing.
- `packages/shared/src/api/lists.ts`: Full Zod schemas for lists, store groups, item models, and subtotal calculations.

### Established Patterns
- Angular 19 standalone components with `ChangeDetectionStrategy.OnPush`.
- Angular CDK `BreakpointObserver` (`(max-width: 599.98px)` for mobile vs `(min-width: 600px)` for desktop/rail).
- Zero bespoke CSS and zero `::ng-deep`: layout exclusively via Angular Material 3 and CDK primitives.
- Single `<h1>` in TopBar; inner view headings demoted to `<h2>` or lower.
- TanStack Angular Query with Angular Signals (`injectQuery()`, `injectMutation()`).

### Integration Points
- `apps/web/src/app/app.routes.ts`: Standalone route declarations (`/lists`, `/lists/:id`).
- `apps/web/src/app/shell/navigation/nav-destinations.ts`: "Lists" destination (`checklist` icon).
- `apps/web/src/app/features/dashboard/dashboard.component.ts`: Grocery shortcuts card navigating directly to active list.
</code_context>

<specifics>
## Specific Ideas

- **Minimalist Two-Field Sheet:** Item Name and Store choice chips upfront; Quantity, Price, and Notes tucked behind "More options" for sub-3-second item additions.
- **In-Place Strikethrough & Dimming:** Items remain visible with 50% opacity and line-through when checked off, preserving visual continuity while shopping.
- **CDK Drag & Drop Ordering:** Reorder items within store panels to match physical supermarket aisle routes.
- **Dual-Mode Scanner HUD:** Dark full-screen dialog with `Add to list | Mark bought` segmented button, in-HUD confirmation sheet, Open Food Facts metadata, audio chime, and manual keypad fallback.
</specifics>

<deferred>
## Deferred Ideas

None — discussion remained strictly within the boundaries of Phase 25.
</deferred>

---

*Phase: 25-Shopping Lists & Barcode Scanner*
*Context gathered: 2026-11-26*