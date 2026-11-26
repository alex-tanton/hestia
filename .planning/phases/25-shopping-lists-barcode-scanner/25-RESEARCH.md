# Phase 25: Shopping Lists & Barcode Scanner - Research
**Researched:** 2026-11-26
**Domain:** Angular 19 Material 3 Shopping Lists, Store Grouping, Optimistic Mutations, CDK Drag-and-Drop, Web Barcode Detection API, Web Audio API Synthesis, Open Food Facts Proxy
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Visual Confirmation Gate
- **D-00:** Before committing to any visual elements, display them to the user for confirmation. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets (carried forward from Phase 22, 23, 24).

#### List Navigation & Multi-List Switching
- **D-01:** Direct landing on active list with responsive switcher: Navigating to `/lists` displays the user's active household shopping list directly. The view title chip/arrow triggers `MatBottomSheet` on mobile (<600px) and `mat-menu` on desktop (>=600px) showing household lists and "+ Create New List" (mirroring Phase 23 D-03). — **Reversibility:** costly — Core navigation hierarchy and primary screen entry pattern.
- **D-02:** List header three-dot menu (`more_vert`): Provides secondary actions: "Rename list", "Clear bought items", "Archive list", and "Delete list" (with confirmation dialog). — **Reversibility:** reversible — Component header layout and contextual menu.
- **D-03:** Client-side active list persistence with fallback: Stores active `listId` in client state / `idb-keyval` per household, falling back to the most recently updated list if unset or deleted. — **Reversibility:** costly — State persistence contract across app launches.
- **D-04:** Route parameter with fallback: Supports `/lists` and `/lists/:id` route parameter for deep linking and sharing while maintaining offline PWA caching. — **Reversibility:** reversible — Router configuration and URL mapping.
- **D-05:** Tonal M3 empty state card: When list has zero items, renders a centered surface card with `shopping_cart` icon, guidance copy, and "Add Item" + "Scan Barcode" quick action buttons. — **Reversibility:** reversible — Empty state presentation.
- **D-06:** Subtle item source badges: Deals and recipes display a subtle tonal chip/icon (e.g. `restaurant` for meal plan recipes, `sell`/sale badge for deals), keeping manual items clean and uncluttered without per-item author clutter. — **Reversibility:** reversible — Item row presentation.
- **D-07:** Expandable archived lists section: Archived lists are viewed and restored via an expandable accordion panel labeled "Archived (N)" at the bottom of the list switcher sheet. — **Reversibility:** reversible — Secondary archive management interaction.

#### Store Grouping & Check-off Behavior
- **D-08:** Collapsible accordion panels (`mat-expansion-panel`): Items are grouped by store in expansion panels (default open) displaying store name, item count chip, and computed subtotal; users can collapse stores as they finish them. — **Reversibility:** costly — Structural grouping container layout for all list views.
- **D-09:** In-place strikethrough with dimming: Tapping an item checkbox immediately marks it bought with strike-through text and 50% opacity in-place, accompanied by an instant `MatSnackBar` Undo toast. Items move to the bottom only when user taps "Clear/archive bought". — **Reversibility:** costly — Core in-store shopping feedback model and mutation lifecycle.
- **D-10:** "Anywhere" items pinned last: Items without an assigned store (`merchantId: null`) are pinned in the final store expansion panel labeled "Anywhere" with store icon. — **Reversibility:** reversible — Group sorting layout.
- **D-11:** CDK drag-and-drop manual reordering: Items within each store group can be reordered via CDK Drag and Drop (`cdkDropList`) to allow users to match their custom supermarket aisle path. — **Reversibility:** costly — CDK dnd module integration and order persistence.

#### Add/Edit Item Sheet Ergonomics
- **D-12:** Primary FAB only: Single floating action button at bottom-right triggers the Add Item modal (`MatBottomSheet` on mobile <600px, `MatDialog` on desktop >=600px), with store pre-selected to Anywhere or active store panel. — **Reversibility:** reversible — FAB click handler and positioning.
- **D-13:** Minimalist two-field form: Modal features an auto-focused Item Name field and Store selector, with Quantity, Price, and Notes tucked neatly inside a collapsible "More options" accordion for rapid <3 second additions. — **Reversibility:** costly — Core item entry form layout and validation schema.
- **D-14:** Tonal Store Choice Chips (`mat-chip-set`): Single-tap choice chips for household favorite stores (from onboarding) plus "Anywhere" and "+ Other store" for one-tap store assignment on touch screens. — **Reversibility:** reversible — Store picker UI component.
- **D-15:** Always close on save: Submitting the form (via Enter or "Save" button) immediately saves the item, closes the modal, and presents an Undo snackbar toast. — **Reversibility:** reversible — Form submission workflow.

#### Barcode Scanner HUD & Scanning Modes
- **D-16:** Top Bar scanner icon button + empty state action: Scanner camera is triggered via a dedicated `qr_code_scanner` icon button in the Top App Bar and from the empty list card button. — **Reversibility:** reversible — Action trigger locations.
- **D-17:** M3 Segmented Button in HUD (`Add to list | Mark bought`): Full-screen dark-scheme dialog displays a segmented button toggling between adding new items and shopping cart check-off mode. — **Reversibility:** costly — Viewfinder HUD interaction model and dual-mode state machine.
- **D-18:** In-HUD confirmation sheet: Detecting a barcode pauses the camera and displays a mini M3 card overlay with resolved product name, photo from Open Food Facts, store chip, and "Add to list" confirm button. — **Reversibility:** costly — Scanner camera lifecycle, API proxy integration, and confirmation gate.
- **D-19:** Inline unknown product prompt & manual keypad tab: When Open Food Facts lookup misses or camera is offline/denied, HUD offers inline product name input to save the item and a "Type code" keypad tab. — **Reversibility:** reversible — Fallback presentation logic.
- **D-20:** Web Audio feedback: Emits synthesized clean audio chime and triggers haptic vibration (`navigator.vibrate`) upon barcode detection. — **Reversibility:** reversible — Sensory feedback integration.

### the agent's Discretion
- D-04: Route parameter `/lists/:id` with `/lists` automatic redirect to active list.

### Deferred Ideas (OUT OF SCOPE)
None — discussion remained strictly within the boundaries of Phase 25.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| **LIST-01** | User can view and manage shopping lists organized by store groups with item counts. | Supported by typed `ShoppingListDetail` [VERIFIED: packages/shared/src/api/lists.ts:86-90], backend `storeGroups` [VERIFIED: apps/service/src/services/lists.ts:80-110], `mat-accordion` with `mat-expansion-panel` (D-08), Anywhere group pinning (D-10), and client-side list persistence in `idb-keyval` (D-03). |
| **LIST-02** | User can check off grocery items with optimistic checkbox state and instant `MatSnackBar` Undo option. | Supported by `updateListItem` API [VERIFIED: apps/service/src/services/lists.ts:341-369], `SnackbarService.showUndo` [VERIFIED: apps/web/src/app/core/feedback/snackbar.service.ts:40-51], TanStack `injectMutation` optimistic updates with `cancelQueries` / `setQueryData` rollback, and in-place 50% opacity strikethrough (D-09). |
| **LIST-03** | User can add and edit grocery items using an ergonomic modal (`MatBottomSheet` on mobile, `MatDialog` on desktop). | Supported by CDK `BreakpointObserver` responsive modal launcher (D-12), fast two-field entry form (Item Name + `mat-chip-set` store choice chips, D-13/D-14), collapsible "More options" accordion, and `POST /api/lists/:id/items` / `PATCH /api/lists/:id/items/:itemId`. |
| **LIST-04** | User can scan physical grocery item barcodes with the device camera, receiving Web Audio audio cues and instant product identification from Open Food Facts. | Supported by `@undecaf/barcode-detector-polyfill` [VERIFIED: apps/web/package.json:31] / native `BarcodeDetector`, full-screen dark HUD dialog (D-17), zero-asset Web Audio oscillator chime + `navigator.vibrate` (D-20), and Fastify Open Food Facts proxy `GET /api/barcodes/:barcode` [VERIFIED: apps/service/src/services/barcodes.ts:7-108]. |
</phase_requirements>

## Summary

Phase 25 establishes Hestia's shopping list experience and camera barcode scanning system. It builds upon the Angular 19 + Material 3 foundation (Phase 22), the adaptive navigation shell and FIFO `SnackbarService` (Phase 23), and the authenticated household context (Phase 24).

The core technical scope consists of:
1. **Shopping List Domain & Store Grouping:** Viewing active household lists at `/lists` and `/lists/:id`, displaying items grouped by store in `mat-expansion-panel` accordions with store item counts and server-calculated subtotals. Unassigned items are cleanly partitioned into an "Anywhere" panel pinned at the bottom.
2. **In-Place Check-off & Undo Lifecycle:** Optimistic checkbox mutations dimming checked items to 50% opacity with in-place strikethrough, accompanied by a single-slot FIFO snackbar with prioritized indefinite Undo action.
3. **Ergonomic Modal Architecture:** Add/Edit Grocery Item modal launched as `MatBottomSheet` on mobile (<600px) and `MatDialog` on desktop (>=600px), featuring a sub-3-second fast entry form (auto-focused Name + favorite store choice chips) and collapsible "More options".
4. **Camera Barcode Scanner HUD & Open Food Facts Integration:** Full-screen dark-scheme viewfinder dialog using standard browser `BarcodeDetector` (polyfilled via `@undecaf/barcode-detector-polyfill`), synthesized Web Audio chime (no external audio assets), haptic vibration feedback, in-HUD product confirmation card hitting the backend Open Food Facts proxy (`/api/barcodes/:barcode`), and manual keypad/offline fallback.
5. **Aisle Reordering via CDK Drag and Drop:** Reordering items within each store group via `cdkDropList` to allow household shoppers to match physical supermarket aisle routes, persisted on device via `idb-keyval`.

**Primary recommendation:** Build a dedicated `ListsService` orchestrating TanStack Angular Query signals (`injectQuery`, `injectMutation`) with `ApiClientService`, create responsive dialog/sheet wrappers for item entry and list switching, leverage native `BarcodeDetector` with WebAssembly polyfill fallback for camera scanning, and strictly adhere to M3 design tokens with zero bespoke CSS and zero `::ng-deep`.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| **List Persistence & Fallback** | Client State (`idb-keyval` / localStorage) | Angular Router | `idb-keyval` maintains active `listId` per household across offline sessions; Router handles deep links (`/lists/:id`). |
| **Store Subtotals & Money Math** | Backend API (`apps/service`) | — | Subtotals are pre-computed on the server (`subtotal()`) to prevent JavaScript floating-point rounding errors and ensure identical calculations across devices. |
| **Optimistic Check-off State** | Client Cache (`@tanstack/angular-query`) | Backend Database (Postgres RLS) | TanStack `onMutate` immediately applies in-place strikethrough and dimming; rollbacks on network failure; `OfflineQueueService` queues writes if offline. |
| **Undo Notification Management** | Client Service (`SnackbarService`) | — | `SnackbarService` manages single-slot FIFO toast queue with indefinite hold for Undo actions (`duration: 0`). |
| **Responsive Modal Adaptation** | Client Component / CDK (`BreakpointObserver`) | Angular Material (`MatBottomSheet` / `MatDialog`) | CDK `BreakpointObserver` tests `(max-width: 599.98px)` to open bottom sheet on mobile and centered dialog on desktop. |
| **Aisle Path Reordering** | Client Storage (`idb-keyval`) | CDK Drag & Drop (`DragDropModule`) | Drag-and-drop reordering is performed via CDK `cdkDropList`; item order within store panels is preserved in client storage keyed by `listId:storeId`. |
| **Barcode Image Decoding** | Browser Runtime (`BarcodeDetector` / polyfill) | Web Worker / WebAssembly | Frame decoding runs in browser via hardware-accelerated BarcodeDetector or ZBar WebAssembly; no raw video frames are sent over the wire. |
| **Barcode Product Metadata** | Backend Proxy (`/api/barcodes/:barcode`) | Open Food Facts API v3 & Postgres Cache | Fastify route queries local Postgres cache first; falls back to Open Food Facts v3 API with timeout; caches results in `barcode_products`. |
| **Sensory Feedback (Audio/Haptics)** | Browser APIs (`AudioContext`, `navigator.vibrate`) | — | Synthesized oscillator chime and vibration pulse operate 100% locally with zero external network or audio file dependencies. |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@angular/material` | 19.2.0 [VERIFIED: apps/web/package.json:20] | Material Design 3 UI components | Project-mandated UI design system; provides cards, expansion panels, chips, dialogs, bottom sheets, snackbars, and buttons with zero bespoke CSS. |
| `@angular/cdk` | 19.2.0 [VERIFIED: apps/web/package.json:16] | Responsive layout & Drag-and-Drop | `BreakpointObserver` manages <600px viewport switching; `DragDropModule` (`cdkDropList`, `cdkDrag`) manages aisle reordering. |
| `@tanstack/angular-query-experimental` | 5.60.0 [VERIFIED: apps/web/package.json:28] | Server state caching & optimistic mutations | Angular Signals integration (`injectQuery`, `injectMutation`); handles offline mutation queue, cache hydration, and rollback. |
| `idb-keyval` | 6.2.2 [VERIFIED: apps/web/package.json:32] | Client-side persistent key-value store | Lightweight IndexedDB wrapper for active list ID and custom aisle ordering persistence across sessions. |
| `@undecaf/barcode-detector-polyfill` | 0.9.23 [VERIFIED: apps/web/package.json:31] | W3C BarcodeDetector API polyfill | Provides standard `BarcodeDetector` on browsers lacking native implementation (e.g. Safari / iOS) using ZBar WebAssembly. |
| `zod` | 4.6.6 [VERIFIED: apps/web/package.json:34] | Schema validation & type inference | Validates all API request/response payloads against shared contracts in `@hestia/shared`. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Web Audio API (`AudioContext`) | Native Browser API | Audio chime generation | Synthesizes a clean two-tone or bell chime upon barcode detection without external audio files. |
| `navigator.vibrate` | Native Browser API | Haptic feedback | Triggers a 50ms vibration pulse when a barcode is successfully captured on supported mobile devices. |
| `MediaDevices.getUserMedia` | Native Browser API | Camera video stream | Captures live rear camera feed (`facingMode: 'environment'`) for viewfinder HUD. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `@undecaf/barcode-detector-polyfill` | `@zxing/browser` | ZXing is larger, slower, and lacks standard W3C `BarcodeDetector` interface. `@undecaf` uses native `BarcodeDetector` where available and only loads WASM when missing. |
| Web Audio API Oscillator | Bundled `.mp3` / `.wav` asset | External audio files require additional asset bundling, network transfer, MIME handling in service workers, and CSP rules. Oscillator synthesis is 0 bytes and works instantly offline. |
| Backend Sort Position Column | Client `idb-keyval` order map | Adding a `position` column to `shopping_list_item` would require DB migrations, multi-client conflict resolution, and complex reordering mutations. Client-side aisle path persistence fulfills D-11 cleanly without schema churn. |

---

## Package Legitimacy Audit

> All dependencies required for Phase 25 are already installed and locked in `apps/web/package.json`. No new external packages are introduced in this phase.

| Package | Registry | Current Version | Source Repo | Verdict | Disposition |
|---------|----------|-----------------|-------------|---------|-------------|
| `@angular/material` | npm | 19.2.0 | `github.com/angular/components` | [OK] | Approved (existing) |
| `@angular/cdk` | npm | 19.2.0 | `github.com/angular/components` | [OK] | Approved (existing) |
| `@tanstack/angular-query` | npm | 5.60.0 | `github.com/tanstack/query` | [OK] | Approved (existing) |
| `idb-keyval` | npm | 6.2.2 | `github.com/jakearchibald/idb-keyval` | [OK] | Approved (existing) |
| `@undecaf/barcode-detector-polyfill` | npm | 0.9.23 | `github.com/undecaf/barcode-detector-polyfill` | [OK] | Approved (existing) |
| `zod` | npm | 4.6.6 | `github.com/colinhacks/zod` | [OK] | Approved (existing) |

**Packages removed due to [SLOP] verdict:** None  
**Packages flagged as suspicious [SUS]:** None  

---

## Architecture Patterns

### System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Angular 19 PWA (Browser)"]
        Nav["Route: /lists & /lists/:id"] --> ListsComp["ListsComponent (Canvas 1200px)"]
        ListsComp --> Switcher["List Switcher (BottomSheet <600px | MatMenu >=600px)"]
        ListsComp --> Accordion["Store Group Accordion (mat-expansion-panel)"]
        
        Accordion --> AisleDnd["CDK DropList (Aisle Reordering)"]
        Accordion --> Checkbox["mat-checkbox (Optimistic Check-off)"]
        
        Checkbox --> Dim["In-Place Strikethrough & 50% Opacity (D-09)"]
        Checkbox --> UndoToast["SnackbarService.showUndo() (FIFO Queue)"]
        
        ListsComp --> FAB["Primary MatFab (Bottom-Right)"]
        FAB --> ItemModal["Item Entry Modal (BottomSheet <600px | MatDialog >=600px)"]
        ItemModal --> FastForm["2-Field Fast Entry (Name + Store Chips)"]
        
        ListsComp --> TopBarScanner["TopBar qr_code_scanner Trigger"]
        TopBarScanner --> ScannerHUD["BarcodeScannerDialog (Full-Screen Dark HUD)"]
        ScannerHUD --> VideoStream["Camera Stream (getUserMedia)"]
        VideoStream --> Detector["BarcodeDetector API (Native / Wasm Polyfill)"]
        Detector --> Senses["Web Audio Bell Chime + navigator.vibrate (D-20)"]
        Detector --> OFFProxy["GET /api/barcodes/:barcode"]
        OFFProxy --> ConfirmCard["In-HUD Confirmation Card (D-18)"]
    end

    subgraph StateTier ["State & Offline Cache"]
        ListsService["ListsService (TanStack Query)"]
        IDBStorage["idb-keyval (Active listId & Aisle Order)"]
        MutCache["MutationCache (Offline Queue Sync)"]
    end

    subgraph BackendAPI ["Fastify Service (Port 3000)"]
        FastifyList["/api/households/:id/lists & /api/lists/:id"]
        FastifyItem["/api/lists/:id/items & /items/:itemId"]
        FastifyBarcode["/api/barcodes/:barcode (OFF Proxy + DB Cache)"]
        PostgresDB[(PostgreSQL + RLS)]
    end

    ListsComp <--> ListsService
    ListsService <--> IDBStorage
    ListsService <--> MutCache
    MutCache <--> FastifyItem
    ListsService <--> FastifyList
    OFFProxy <--> FastifyBarcode
    FastifyBarcode <--> PostgresDB
    FastifyList <--> PostgresDB
    FastifyItem <--> PostgresDB
```

### Recommended Project Structure
```
apps/web/src/app/features/lists/
├── lists.component.ts                    # Main screen canvas, store panels, FAB, empty state
├── lists.component.spec.ts               # Unit test suite covering LIST-01 & LIST-02
├── services/
│   ├── lists.service.ts                  # TanStack Query hooks, mutations, IDB persistence
│   └── lists.service.spec.ts             # Service query/mutation unit tests
├── components/
│   ├── store-group-panel.component.ts    # mat-expansion-panel per store with CDK drop list
│   ├── list-item-row.component.ts        # Individual grocery row with drag handle & strikethrough
│   ├── list-switcher-sheet.component.ts  # Mobile MatBottomSheet list switcher
│   ├── empty-list-card.component.ts      # Tonal surface card for empty lists (D-05)
│   └── list-header-menu.component.ts     # More_vert actions (Rename, Clear, Archive, Delete)
├── item-form/
│   ├── item-form.component.ts            # Fast entry form (Name, Store Chips, More Options)
│   └── item-form.component.spec.ts       # Form validation, sub-3s fast entry tests (LIST-03)
├── scanner/
│   ├── barcode-scanner-dialog.component.ts # Full-screen dark HUD dialog (LIST-04)
│   ├── barcode-scanner-dialog.component.spec.ts # Scanner detection, error states, and mode tests
│   ├── scanner-feedback.ts              # Web Audio API chime synthesis & haptic vibration
│   └── barcode-detector.service.ts      # Native BarcodeDetector + polyfill resolver
└── dialogs/
    └── confirm-action-dialog.component.ts # Reusable M3 confirm dialog for delete & clear bought
```

---

### Pattern 1: Optimistic In-Place Check-off with FIFO Undo
**What:** When checking off an item, immediately update local query cache with `{ status: 'bought' }`, apply 50% opacity and strikethrough in-place (D-09), and trigger `SnackbarService.showUndo(...)`. If the user taps "Undo", roll back the mutation. If the network is offline, `OfflineQueueService` preserves the write in TanStack's `MutationCache`.
**Example:**
```typescript
// Verified pattern based on TanStack Query + SnackbarService
async toggleItemBought(listId: string, item: ListItem): Promise<void> {
  const previousDetail = this.queryClient.getQueryData<ShoppingListDetail>(
    queryKeys.list(this.householdId(), listId)
  );

  const nextStatus: ListItemStatus = item.status === 'bought' ? 'needed' : 'bought';

  // Optimistic update in-place (D-09)
  this.queryClient.setQueryData<ShoppingListDetail>(
    queryKeys.list(this.householdId(), listId),
    (old) => {
      if (!old) return old;
      return {
        ...old,
        storeGroups: old.storeGroups.map((group) => ({
          ...group,
          items: group.items.map((i) => i.id === item.id ? { ...i, status: nextStatus } : i),
        })),
        bought: nextStatus === 'bought'
          ? [...old.bought, { ...item, status: nextStatus }]
          : old.bought.filter((b) => b.id !== item.id),
      };
    }
  );

  // Trigger prioritized Undo toast (NAV-03, D-09)
  const message = nextStatus === 'bought'
    ? 'Item marked bought. Tap "Undo" to restore.'
    : 'Item marked needed. Tap "Undo" to restore.';

  this.snackbarService.showUndo(message, () => {
    // Revert query data and issue undo mutation
    this.queryClient.setQueryData(queryKeys.list(this.householdId(), listId), previousDetail);
    this.updateItemMutation.mutate({
      listId,
      itemId: item.id,
      body: { status: item.status },
    });
  });

  // Execute mutation
  this.updateItemMutation.mutate({
    listId,
    itemId: item.id,
    body: { status: nextStatus },
  });
}
```

---

### Pattern 2: Responsive Modal Adapter (`MatBottomSheet` vs `MatDialog`)
**What:** Adheres to D-01 and D-12: `<600px` opens a `MatBottomSheet` from the bottom of the viewport; `>=600px` opens a centered `MatDialog`.
**Example:**
```typescript
// Verified pattern using CDK BreakpointObserver
export const COMPACT_BREAKPOINT = '(max-width: 599.98px)';

openItemForm(listId: string, storeId?: string | null): void {
  const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
  const data = { listId, preselectedStoreId: storeId ?? null };

  if (isMobile) {
    this.bottomSheet.open(ItemFormComponent, { data, panelClass: 'm3-bottom-sheet' });
  } else {
    this.dialog.open(ItemFormComponent, { data, width: '480px', panelClass: 'm3-dialog' });
  }
}
```

---

### Pattern 3: Web Audio Bell Chime Synthesis & Haptics (Zero Asset Dependencies)
**What:** Emits a synthesized clean bell chime and triggers device vibration on successful barcode detection without external audio files (D-20).
**Example:**
```typescript
// Sensory feedback helper: zero audio assets, works completely offline
export function triggerScanSuccessFeedback(): void {
  // 1. Synthesize Web Audio chime
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Harmonic pleasant dual-frequency bell tone: 1046.5Hz (C6) decaying to 1318.5Hz (E6)
      osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1318.5, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.20);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.20);
      osc.onended = () => { void ctx.close(); };
    }
  } catch {
    // Graceful fallback if AudioContext is blocked by browser policy
  }

  // 2. Trigger haptic vibration (50ms pulse)
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(50);
    }
  } catch {
    // Graceful fallback for non-vibrating devices
  }
}
```

---

### Pattern 4: CDK Drag & Drop Aisle Reordering within Store Panels
**What:** Items within each store expansion panel are enclosed in a `cdkDropList` with `cdkDrag` rows (D-11). Dropping reorders items locally and writes the custom index map to `idb-keyval`.
**Example:**
```typescript
// CDK Drag and Drop aisle reordering
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { set as idbSet } from 'idb-keyval';

async onItemDropped(storeId: string, event: CdkDragDrop<ListItem[]>): Promise<void> {
  if (event.previousIndex === event.currentIndex) return;

  const currentItems = [...this.storeItems()];
  moveItemInArray(currentItems, event.previousIndex, event.currentIndex);
  this.storeItems.set(currentItems);

  // Persist custom aisle sequence in IDB
  const key = `aisle_order_${this.listId()}_${storeId || 'anywhere'}`;
  const orderedIds = currentItems.map((item) => item.id);
  await idbSet(key, orderedIds);
}
```

---

### Anti-Patterns to Avoid
- **Bespoke CSS Stylesheets & `::ng-deep`:** Forbidden by GEMINI.md and FND-02. All styling must use `@angular/material` components, design tokens (`var(--mat-sys-...)`), and CDK layout utilities.
- **Client-Side Float Arithmetic for Subtotals:** Never calculate `item.price * item.quantity` with raw JavaScript floats. Use the server-provided `storeGroup.subtotalCents` [VERIFIED: packages/shared/src/api/lists.ts:61].
- **Unbounded Camera Streaming:** Leaving `<video>` stream active after scanner dismissal drains battery, causes camera privacy indicators to stay lit, and blocks subsequent camera opens. Always call `stream.getTracks().forEach(t => t.stop())` on dialog close.
- **Synchronous Network Blocking for Scanner HUD:** Never freeze the camera reticle while waiting for Open Food Facts. Pause video playback, display an in-HUD progress spinner, and keep the HUD dismissible at all times.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| **Barcode frame decoding** | Custom canvas pixel edge detection | Browser native `BarcodeDetector` / `@undecaf/barcode-detector-polyfill` | Barcode decoding is computationally intensive and error-prone. Modern browsers decode 1D/2D barcodes in hardware. |
| **Aisle reordering animations** | Custom touch pointer / CSS transform listeners | `@angular/cdk/drag-drop` (`cdkDropList`, `cdkDrag`) | CDK handles touch/mouse normalization, placeholder insertion, accessible keyboard reordering, and boundary constraints. |
| **Notification serialization** | Custom toast timeout array | `SnackbarService` (`apps/web/src/app/core/feedback/snackbar.service.ts`) | Phase 23 already built an accessible, single-slot FIFO queue with indefinite hold for Undo actions and DoS protection. |
| **Store Subtotals** | Custom float currency calculation | Backend `storeGroupSchema.subtotalCents` | Decimal rounding bugs in currency arithmetic cause discrepancy bugs; backend computes integer cents. |
| **Sound Synthesis** | Bundled `.mp3` audio files and `<audio>` elements | Web Audio API `OscillatorNode` | Audio files fail under offline PWA caching if MIME or CSP is misconfigured; synthesized oscillators work 100% offline with zero payload. |

---

## Runtime State Inventory

> Greenfield feature phase for Angular 19 web app; no data rename or migration required.

| Category | Items Found | Action Required |
|----------|-------------|-----------------|
| Stored data | None | None |
| Live service config | None | None |
| OS-registered state | None | None |
| Secrets/env vars | None | None |
| Build artifacts | None | None |

---

## Common Pitfalls

### Pitfall 1: Double-Mutation Race Conditions on Rapid Check-off
**What goes wrong:** Tapping item checkboxes rapidly in an aisle sends multiple parallel `PATCH` requests; an out-of-order response can revert a bought item back to needed.
**Why it happens:** Network jitter and latency differences between requests.
**How to avoid:** TanStack `injectMutation` with optimistic cache update and query cancellation (`queryClient.cancelQueries`) ensures the local state always reflects the user's latest interaction.
**Warning signs:** Checkboxes flickering on or off during rapid checking in poor store connectivity.

### Pitfall 2: Camera Stream Leaks on Dialog Dismissal
**What goes wrong:** User closes the barcode scanner dialog, but the device camera stays active (green privacy LED remains lit on Android/iOS, device heats up).
**Why it happens:** Dialog is destroyed without explicitly stopping the `MediaStreamTrack` instances.
**How to avoid:** In `BarcodeScannerDialogComponent.ngOnDestroy()`, call `this.stream?.getTracks().forEach(track => track.stop())`.
**Warning signs:** Browser tab title shows camera recording dot even after returning to the shopping list.

### Pitfall 3: Missing Material Symbols Rounded SVGs (`sell`, `flash_on`, `drag_indicator`)
**What goes wrong:** Source badges (D-06), scanner flashlight button, or drag-and-drop handles render as blank squares or fallback text.
**Why it happens:** In Phase 22, icons are served exclusively via `MatIconRegistry` and `DomSanitizer` from `icons.ts` [VERIFIED: apps/web/src/app/core/icons/icons.ts:5-97]. `sell`, `flash_on`, and `drag_indicator` are not currently in `icons.ts`.
**How to avoid:** Add the exact SVG strings for `sell`, `flash_on`, and `drag_indicator` to `apps/web/src/app/core/icons/icons.ts` in Wave 0 before rendering components that use them.
**Warning signs:** Console warnings from `MatIconRegistry: Error retrieving icon`.

### Pitfall 4: Subtotal Drift Between In-Place Checked Items
**What goes wrong:** Checking off an item in-place changes the store panel subtotal, confusing the shopper before they tap "Clear bought".
**Why it happens:** Re-computing subtotal on the client without bought items while they are still visibly present in the panel.
**How to avoid:** The store expansion panel subtotal should represent the pre-computed store total; striking through an item visually marks it bought without destabilizing the panel header subtotal until "Clear bought" removes it.

---

## Code Examples

### 1. Fast Two-Field Item Form Entry (LIST-03, D-13, D-14)
```typescript
// apps/web/src/app/features/lists/item-form/item-form.component.ts
import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';

@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="item-form-container">
      <h2 class="form-title">{{ isEditing() ? 'Edit Item' : 'Add Grocery Item' }}</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <!-- Auto-focused Item Name (D-13) -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Item Name</mat-label>
          <input matInput formControlName="itemName" placeholder="e.g., Organic Whole Milk" cdkFocusInitial />
          @if (form.controls.itemName.hasError('required')) {
            <mat-error>Enter a name.</mat-error>
          }
        </mat-form-field>

        <!-- Store Choice Chips (D-14) -->
        <div class="store-chips-section">
          <label class="section-label">Store</label>
          <mat-chip-set class="store-chip-set" aria-label="Select store">
            <mat-chip-option
              [selected]="selectedStoreId() === null"
              (selectionChange)="selectStore(null, 'Anywhere')"
            >
              Anywhere
            </mat-chip-option>
            @for (store of favoriteStores(); track store.id) {
              <mat-chip-option
                [selected]="selectedStoreId() === store.id"
                (selectionChange)="selectStore(store.id, store.name)"
              >
                {{ store.name }}
              </mat-chip-option>
            }
          </mat-chip-set>
        </div>

        <!-- Collapsible More Options (D-13) -->
        <mat-expansion-panel class="more-options-panel" [elevation]="0">
          <mat-expansion-panel-header>
            <mat-panel-title>More options</mat-panel-title>
          </mat-expansion-panel-header>

          <div class="more-fields-grid">
            <mat-form-field appearance="outline">
              <mat-label>Quantity / Unit</mat-label>
              <input matInput formControlName="quantityNote" placeholder="e.g., 2 gallons" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Estimated Price ($)</mat-label>
              <input matInput type="number" step="0.01" formControlName="price" placeholder="0.00" />
            </mat-form-field>
          </div>
        </mat-expansion-panel>

        <!-- Form Actions -->
        <div class="form-actions">
          <button mat-button type="button" (click)="onDismiss()">Dismiss Item Form</button>
          <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
            {{ isEditing() ? 'Save Changes' : 'Add Grocery Item' }}
          </button>
        </div>
      </form>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemFormComponent {
  // Handles both MatDialog and MatBottomSheet injection cleanly
}
```

---

### 2. Barcode Camera Stream & Detection Lifecycle (LIST-04, D-16, D-17, D-18)
```typescript
// apps/web/src/app/features/lists/scanner/barcode-detector.service.ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BarcodeDetectorService {
  private detector: any = null;

  async initDetector(): Promise<void> {
    if (typeof window === 'undefined') return;

    // Check if BarcodeDetector exists natively
    if (!('BarcodeDetector' in window)) {
      const { BarcodeDetectorPolyfill } = await import('@undecaf/barcode-detector-polyfill');
      (window as any).BarcodeDetector = BarcodeDetectorPolyfill;
    }

    const Formats = ['ean_13', 'upc_a', 'upc_e', 'ean_8', 'code_128', 'qr_code'];
    const BarcodeClass = (window as any).BarcodeDetector;
    this.detector = new BarcodeClass({ formats: Formats });
  }

  async detect(source: HTMLVideoElement | HTMLCanvasElement): Promise<string | null> {
    if (!this.detector) await this.initDetector();
    try {
      const results = await this.detector.detect(source);
      if (results && results.length > 0) {
        return results[0].rawValue;
      }
    } catch {
      // Frame decode failure or unsupported format
    }
    return null;
  }
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Multi-screen list navigations & separate sub-pages | Single direct active list view with responsive `MatBottomSheet`/`MatMenu` switcher (D-01) | Phase 25 (Hestia v3.1) | Faster, single-tap access to primary grocery list without intermediate navigation screens. |
| Removing checked items immediately | In-place strikethrough with 50% opacity and instant Undo toast (D-09) | Phase 25 (Hestia v3.1) | Preserves visual continuity while walking supermarket aisles; prevents disorientation from shifting lists. |
| Heavier ZXing browser library | Standard W3C `BarcodeDetector` with ZBar WASM polyfill fallback | Phase 25 (Hestia v3.1) | Zero bundle overhead on modern Chromium browsers; hardware-accelerated scanning on mobile devices. |
| MP3 audio asset chime downloads | Pure Web Audio API `OscillatorNode` synthesis (D-20) | Phase 25 (Hestia v3.1) | Instant playback, zero network requests, 100% offline reliability. |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Custom aisle order within store groups is stored client-side in `idb-keyval` rather than adding a `position` column to Postgres DB table. | Architecture Patterns | Low. DB schema does not have a position column [VERIFIED: apps/service/src/db/types.ts:331-355]; client persistence fulfills D-11 cleanly without migration. |

---

## Open Questions

1. **What happens if a scanned barcode has no match in Open Food Facts?**
   - What we know: Backend `/api/barcodes/:barcode` returns 404 Problem details ("Product not found for scanned barcode.").
   - Resolution: Follow D-19 and UI-SPEC copywriting contract: Prompt the user with an inline product name input field and "Save Changes" button, prefilling the scanned barcode number.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Web app build & tests | ✓ | v24+ [VERIFIED: root package.json:7] | — |
| pnpm | Workspace package manager | ✓ | 10.34.5 [VERIFIED: root package.json:5] | — |
| `@angular/material` | All UI components | ✓ | 19.2.0 [VERIFIED: apps/web/package.json:20] | — |
| `@undecaf/barcode-detector-polyfill` | Barcode decoding on Safari | ✓ | 0.9.23 [VERIFIED: apps/web/package.json:31] | Native `BarcodeDetector` in Chrome/Edge |
| Camera (`MediaDevices.getUserMedia`) | Device camera barcode scanner | Browser API | Target device | "Type Code Manually" keypad tab (D-19) |
| Web Audio API (`AudioContext`) | Audio chime on scan | Browser API | Target device | Silent scan with haptic vibration |
| Open Food Facts Proxy | Barcode product lookup | ✓ | `/api/barcodes/:barcode` in `apps/service` | Inline product name prompt (D-19) |

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.1 with `@analogjs/vitest-angular` and `@testing-library/angular` |
| Config file | `apps/web/vite.config.ts` |
| Quick run command | `pnpm --filter @hestia/web test` |
| Full suite command | `pnpm -r test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| **LIST-01** | View active shopping list grouped by stores with counts and Anywhere panel last | Unit / Component | `pnpm --filter @hestia/web test src/app/features/lists/lists.component.spec.ts` | ❌ Wave 0 |
| **LIST-02** | Optimistic check-off with 50% opacity/strikethrough and Undo snackbar | Unit / Component | `pnpm --filter @hestia/web test src/app/features/lists/components/list-item-row.component.spec.ts` | ❌ Wave 0 |
| **LIST-03** | Add/Edit item modal opens responsive sheet (<600px) or dialog (>=600px) with 2-field fast entry | Unit / Component | `pnpm --filter @hestia/web test src/app/features/lists/item-form/item-form.component.spec.ts` | ❌ Wave 0 |
| **LIST-04** | Barcode scanner HUD opens, reads barcode, emits audio chime, and populates product details | Unit / Component | `pnpm --filter @hestia/web test src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm --filter @hestia/web test`
- **Per wave merge:** `pnpm -r test`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] Add `sell`, `flash_on`, and `drag_indicator` SVGs to `apps/web/src/app/core/icons/icons.ts`
- [ ] `apps/web/src/app/features/lists/lists.component.spec.ts` — covers LIST-01 & LIST-02
- [ ] `apps/web/src/app/features/lists/item-form/item-form.component.spec.ts` — covers LIST-03
- [ ] `apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts` — covers LIST-04

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | Yes | Bearer JWT attached by `ApiClientService` [VERIFIED: apps/web/src/app/core/api/api-client.service.ts:20-27]; rejected 401 triggers token refresh or route guard redirect to `/auth`. |
| V4 Access Control | Yes | Household isolation enforced by Postgres Row Level Security (RLS) in `apps/service`; switching households evicts all `HOUSEHOLD_SCOPE` queries [VERIFIED: apps/web/src/app/core/household/active-household.service.ts:36]. |
| V5 Input Validation | Yes | Zod schema validation on all list mutations (`createListItemRequestSchema`, `updateListItemRequestSchema`) [VERIFIED: packages/shared/src/api/lists.ts:143-173]. |
| V6 Cryptography | No | Handled by Supabase GoTrue; no client-side cryptography. |

### Known Threat Patterns for Angular 19 + Fastify

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Cross-Tenant List Mutation Tampering | Tampering | Fastify verifies caller belongs to household before performing list actions (`ctx.inHousehold`, `ctx.asUser`) with Postgres RLS. |
| Barcode Parameter Injection | Tampering | Backend validates barcode param against `barcodeSchema` regex `/^[A-Za-z0-9_-]+$/` [VERIFIED: packages/shared/src/api/barcodes.ts:8-13] before querying database or Open Food Facts. |
| Offline Mutation Flood (DoS) | Denial of Service | `SnackbarService` caps queue at 20 items [VERIFIED: apps/web/src/app/core/feedback/snackbar.service.ts:25]; TanStack `MutationCache` deduplicates paused mutations. |
| Camera Video Frame Exfiltration | Information Disclosure | Camera frames are decoded exclusively in browser memory via `BarcodeDetector`; frames never leave the device. |

---

## Sources

### Primary (HIGH confidence)
- `packages/shared/src/api/lists.ts` - Zod schemas for `ListItem`, `StoreGroup`, `ShoppingListDetail`, and list mutation payloads.
- `packages/shared/src/api/barcodes.ts` - `barcodeSchema` and `BarcodeProduct` schemas.
- `apps/service/src/routes/lists.ts` & `apps/service/src/routes/barcodes.ts` - Fastify API routes and validation pipelines.
- `apps/service/src/services/barcodes.ts` - Open Food Facts proxy, Postgres caching, and timeout handling.
- `apps/service/src/services/lists.ts` - Store grouping, subtotals, item lifecycle, and pantry conversion.
- `apps/web/package.json` - Installed packages, versions, and build dependencies.
- `apps/web/src/app/core/feedback/snackbar.service.ts` - Single-slot FIFO toast queue and Undo priority.
- `apps/web/src/app/core/icons/icons.ts` - Registered Material Symbols Rounded inline SVGs.

### Secondary (MEDIUM confidence)
- W3C Barcode Detection API Specification (`wicg.github.io/shape-detection-api/#barcode-detection-api`)
- `@undecaf/barcode-detector-polyfill` documentation and usage patterns.
- MDN Web Docs: Web Audio API `OscillatorNode` and `AudioContext`.

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries verified in `package.json` and in active use across previous phases.
- Architecture: HIGH — patterns directly align with approved UI-SPEC and user-locked decisions in CONTEXT.md.
- Pitfalls: HIGH — verified against codebase inspection (e.g. missing icon definitions, camera stream handling).

**Research date:** 2026-11-26  
**Valid until:** 2026-12-26  
