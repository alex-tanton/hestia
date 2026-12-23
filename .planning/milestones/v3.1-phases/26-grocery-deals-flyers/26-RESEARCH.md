# Phase 26: Grocery Deals & Flyers - Research
**Researched:** 2026-11-27  
**Domain:** Grocery Deals Discovery, Weekly Store Flyers Catalog, Material Design 3 Filter Chips & Tabs, Deal Pricing Presentation, One-Tap Shopping List Mutations  
**Confidence:** HIGH  

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Visual Confirmation Gate
- **D-00:** Visual Confirmation Gate: Display all visual elements and theming to user for confirmation before committing visual assets. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets (carried forward from Phase 22, 23, 24, 25).

#### Screen Structure & Sub-Navigation
- **D-01:** Primary sub-navigation with MD3 Primary Tabs: `/deals` presents two primary tabs ("Flyers" and "Search Deals") via `mat-tab-group` / `mat-tab-nav-bar` with scroll position reset on switch (mirroring Phase 18 pattern). — **Reversibility:** costly — Core deals navigation structure and routing boundary.
- **D-02:** Flyers tab default landing: Navigating to `/deals` displays the "Flyers" tab by default, showing active weekly store circulars first to align with traditional grocery planning workflows. — **Reversibility:** reversible — Tab configuration and default route index.
- **D-03:** Embedded persistent M3 search bar: On the "Search Deals" tab, an embedded centered `mat-form-field` search bar (with prefix `search` icon and suffix clear button) sits directly at the top of the view above filter chips. — **Reversibility:** reversible — View header layout and search trigger.
- **D-04:** Single scrollable filter chip row: Store scope and category chips are laid out in a single horizontally scrollable `mat-chip-set` with an adjacent 'tune' filter icon button opening a responsive filter sheet/dialog for sort and price controls. — **Reversibility:** reversible — Filter container and chip layout.

#### Deal Card Presentation & Density
- **D-05:** Responsive hybrid deal cards: Deals render as compact horizontal list cards on mobile (<600px with 72x72 photo, title, bold price, discount badge & Add button) and 2 to 3-column elevated card grids on desktop (>=600px). — **Reversibility:** costly — Fundamental layout and responsive breakpoints for deal items.
- **D-06:** Pricing hierarchy & discount badge styling: Bold primary sale price with unit (/lb or /ea), tonal tertiary container discount badge (-XX%), strikethrough original price, and subtle conditional terms tag ('With card' / 'Coupon'). — **Reversibility:** costly — Visual typography hierarchy, pricing parser integration, and deal styling.
- **D-07:** Stable image placeholder container: Deal image uses a fixed-dimension container with subtle category icon and store avatar fallback when photos are missing or offline, preventing card jitter and layout shifts. — **Reversibility:** reversible — Media component layout.
- **D-08:** Responsive deal details sheet/dialog: Tapping the deal card body (outside '+ Add') opens `MatBottomSheet` on mobile (<600px) or `MatDialog` on desktop (>=600px) with full validity dates, merchant info, flyer source link, and Add action. — **Reversibility:** reversible — Secondary inspection modal pattern.

#### One-Tap 'Add to List' Workflow
- **D-09:** Immediate add to active list: Tapping '+ Add' adds the item in 1 tap directly to the currently active household shopping list, accompanied by an instant Undo `MatSnackBar` toast. — **Reversibility:** costly — Primary mutation lifecycle and list targeting contract.
- **D-10:** Full deal metadata binding: Added item automatically receives the deal's `merchantId` (for instant store accordion grouping per Phase 25 D-08), `unitPrice` (for accurate subtotals), and a deal source tag (`sell` icon). — **Reversibility:** costly — Data model mapping between deals and list items.
- **D-11:** In-card 'Added' checkmark feedback: Deal button immediately transforms to a tonal filled state with `check` icon indicating the item is already present on the active shopping list. — **Reversibility:** reversible — Visual button state reflection.
- **D-12:** Toggle removal behavior: Tapping the checkmark on an already-added deal item removes it from the active shopping list with an instant Undo snackbar toast, reverting the button to '+ Add'. — **Reversibility:** reversible — Inverted mutation trigger for fast item toggling.

#### Flyer Item Browsing
- **D-13:** Dedicated flyer drill-down route: Selecting a flyer navigates to `/deals/flyers/:id` with deep linking support, TopBar back navigation button, merchant banner, validity badge, and paginated deal items. — **Reversibility:** costly — Router configuration and screen lifecycle.
- **D-14:** Responsive elevated store flyer cards: Main "Flyers" tab presents elevated store cards (`mat-card` 1 col mobile, 2-3 cols desktop) with circular store logo, merchant name, validity date range ("Nov 24 – Nov 30"), deal count chip, and "Browse Flyer" button. — **Reversibility:** costly — Flyer catalog UI structure.
- **D-15:** Horizontal flyer category filter chips: Inside `/deals/flyers/:id`, a horizontal `mat-chip-set` at the top (`All`, `Produce`, `Meat & Seafood`, `Dairy & Eggs`, `Pantry`, etc.) provides instant category filtering. — **Reversibility:** reversible — Flyer item filtering control.
- **D-16:** Freshness status chip & postal code guidance: Subtle status chip ('Updated 2h ago' / 'Refreshing circulars...') at the top; if household postal code is unconfigured, displays a calm surface card with 'Set Household Postal Code' button. — **Reversibility:** reversible — Status indicator and empty state guidance.

### the agent's Discretion
- **D-01 (Primary Tabs):** Implemented via `mat-tab-group` with query parameter synchronization (`/deals?tab=flyers` vs `/deals?tab=search`) and programmatic `window.scrollTo(0, 0)` on tab changes. This supports bookmarking, browser history back/forward navigation, and seamless deep links.
- **D-04 (Filter Dialog/Sheet):** Responsive modal using `MatBottomSheet` on mobile (<600px) and centered `MatDialog` on desktop (>=600px). Houses sort selection (`relevance` vs `price`), store scope (`favorites` vs `all`), and price bounds (`minPrice` and `maxPrice` in dollars, converting to integer cents for the API).

### Deferred Ideas (OUT OF SCOPE)
None — discussion remained strictly within the boundaries of Phase 26.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| **DEAL-01** | User can browse active weekly flyers presented in elevated store cards with logos and valid date ranges. | Implemented via `FlyersCatalogComponent` on `/deals?tab=flyers` and `FlyerDetailComponent` on `/deals/flyers/:id`. Backed by `GET /api/households/:id/flyers` and `GET /api/households/:id/flyers/:flyerId/items` with Zod validation. Elevated `mat-card` presentation with 48px circular merchant avatars, `logoUrl`, valid date range format ("Nov 24 – Nov 30"), deal count chips, and "Browse Flyer" CTA. |
| **DEAL-02** | User can search grocery deals and filter by store and category using M3 filter chips (`mat-chip-set`). | Implemented via `DealSearchComponent` on `/deals?tab=search`. Features an embedded persistent search bar with `search` prefix icon and `close` suffix clear button, single horizontally scrollable `mat-chip-set` for store scope (`Favorites`, `All Stores`) and categories (`Produce`, `Meat & Seafood`, etc.), adjacent `tune` filter icon button with active badge opening responsive sort/price sheet, backed by `GET /api/households/:id/deals/search`. |
| **DEAL-03** | User can view calculated discount badges and original price comparisons on deal cards, and add deals directly to a shopping list. | Implemented via `DealCardComponent` and `DealsService` coordinating with `ListsService`. Renders bold sale price with unit (`$2.99 /lb`), strikethrough original price (`$4.99`), tonal tertiary container discount badge (`-40%`), and conditional terms tag (`With card` / `Coupon`). '+ Add' button performs 1-tap addition via `POST /api/lists/:id/items` with `{ source: 'from_deal', dealId }` and instant Undo `MatSnackBar` toast, transitioning into a filled checkmark "Added" button that supports 1-tap toggle removal with Undo toast. |
</phase_requirements>

## Summary

Phase 26 delivers the complete Grocery Deals Discovery and Weekly Store Flyers feature suite for Hestia under Google Material Design 3. The implementation connects to existing Fastify backend endpoints (`/api/households/:id/flyers`, `/api/households/:id/deals/search`, `/api/households/:id/flyers/:flyerId/items`) and builds on established frontend patterns from Phase 22 (Warm Terracotta M3 tokens), Phase 23 (Responsive Bottom Sheet / Dialog pattern & FIFO SnackbarService), Phase 24 (Active Household and Favorite Store Chips), and Phase 25 (Shopping List item mutations and store accordion groupings).

The phase delivers two primary workflows via a unified `/deals` hub with MD3 Primary Tabs:
1. **Weekly Store Flyers Catalog (`/deals?tab=flyers`):** Default landing displaying active circulars in elevated `mat-card`s with 48px circular logos, date ranges, and deal count chips, with deep linking into dedicated flyer views (`/deals/flyers/:id`).
2. **Deal Search & Filter View (`/deals?tab=search`):** Persistent search input, horizontally scrollable `mat-chip-set` for store and category filtering, responsive sort/price filter modal, and responsive hybrid deal cards (compact 72px thumbnail horizontal list card on mobile <600px; 2-3 column elevated card grid on desktop >=600px).

Crucially, deal cards feature instant one-tap addition to the active shopping list with an indefinite-hold Undo `MatSnackBar` toast. The added item automatically binds the deal's store identity for accordion grouping in `ListsComponent`, and the in-card button reactively transitions to a filled "Added" checkmark that supports toggle removal with an Undo toast.

**Primary recommendation:** Build `DealsService` in `apps/web/src/app/features/deals/services/deals.service.ts` to manage TanStack Queries (`flyers`, `flyerItems`, `dealSearch`) and coordinate with `ListsService` for reactive one-tap addition and toggle removal, then implement `DealsComponent`, `FlyersCatalogComponent`, `DealSearchComponent`, `DealCardComponent`, `FlyerDetailComponent`, and the responsive modals (`DealDetailModalComponent`, `DealFilterDialogComponent`).

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Weekly Store Flyers Catalog | Browser / Client | API / Backend | Client renders responsive elevated store cards with logos and dates; API serves cached Flipp flyer catalog via `/api/households/:id/flyers`. |
| Deals Keyword Search & Query Caching | API / Backend | Browser / Client | Fastify service manages Flipp search queue, rate limiting, and PostgreSQL `deal_query_cache`; client handles debouncing and TanStack Query state. |
| Store & Category Filtering | Browser / Client | API / Backend | Client provides ergonomic horizontally scrollable `mat-chip-set` and modal controls; API narrows results via SQL query parameters. |
| Deal Pricing & Discount Presentation | Browser / Client | — | Client formats integer cents into dollar values (`$2.99 /lb`), displays pre-computed `discountPercent` in tertiary tonal container badge (`-40%`), and shows original price strikethrough. |
| One-Tap Add to Shopping List | Browser / Client & API / Backend | Database / Storage | Client triggers mutation sending `{ source: 'from_deal', dealId }`; server atomically snapshots verified deal pricing, merchant identity, and external IDs into `shopping_list_item` under PostgreSQL transaction. |
| In-Card Toggle Feedback ('+ Add' / 'Added') | Browser / Client | — | Client reactively checks active shopping list items (`item.source === 'from_deal' && item.dealExternalId === deal.externalId`), driving button visual state and deletion toggle without extra server roundtrips. |
| Dedicated Flyer Drill-Down | Browser / Client | API / Backend | Dedicated route `/deals/flyers/:id` deep-links directly to store circular items with category chips and back navigation button. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@angular/core` | `^19.2.0` [VERIFIED: apps/web/package.json:19] | Standalone components, Signals, inject-based DI | Official modern Angular reactive primitives. |
| `@angular/material` | `^19.2.0` [VERIFIED: apps/web/package.json:20] | Official Google Material Design 3 UI components | Strict project requirement (FND-02, zero bespoke CSS). |
| `@angular/cdk` | `^19.2.0` [VERIFIED: apps/web/package.json:16] | `BreakpointObserver` responsive layout detection | Established breakpoint standard `COMPACT_BREAKPOINT = '(max-width: 599.98px)'`. |
| `@angular/router` | `^19.2.0` [VERIFIED: apps/web/package.json:22] | Deep-linking, route params, query parameter sync | Standard Angular routing with lazy loading. |
| `@tanstack/angular-query` | `^5.60.0` [VERIFIED: apps/web/package.json:28] | Server state management, caching, optimistic updates | Standard project server-state layer (FND-04). |
| `zod` | `4.6.6` [VERIFIED: apps/web/package.json:34] | Runtime schema validation for deals and lists | Shared contract enforcement between client and service. |
| `@hestia/shared` | `workspace:*` [VERIFIED: apps/web/package.json:26] | Shared DTO schemas and domain models | Source of truth for `Deal`, `Flyer`, `ListItem`, and query schemas. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `idb-keyval` | `6.2.2` [VERIFIED: apps/web/package.json:32] | Client-side IndexedDB persistence | Persisting active list selection across browser restarts. |
| `vitest` | `5.0.1` [VERIFIED: apps/web/package.json:52] | Unit and component testing engine | Fast, modern test runner configured with `@analogjs/vitest-angular`. |
| `@testing-library/angular` | `17.4.0` [VERIFIED: apps/web/package.json:44] | User-centric DOM testing utilities | Asserting accessibility, user interactions, and DOM text. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `mat-tab-group` with query params | Sub-routes (`/deals/flyers`, `/deals/search`) | Query parameters (`/deals?tab=flyers`, `/deals?tab=search`) maintain a single TopBar single-`<h1>` context while allowing instant tab switching with preserved scroll state. |
| Server-computed item toggle state | Separate API endpoint for check status | Deriving added state client-side from `ListsService.activeListQuery` eliminates redundant network round-trips and keeps the deal card immediately reactive to list mutations. |

**Installation:**
No new external packages are required. All dependencies are already installed and verified in `apps/web/package.json`.

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@angular/material` | npm | 8 yrs | 2.5M/wk | `github.com/angular/components` | [OK] | Already installed |
| `@angular/cdk` | npm | 8 yrs | 3.1M/wk | `github.com/angular/components` | [OK] | Already installed |
| `@tanstack/angular-query` | npm | 2 yrs | 350k/wk | `github.com/tanstack/query` | [OK] | Already installed |
| `idb-keyval` | npm | 8 yrs | 1.8M/wk | `github.com/jakearchibald/idb-keyval` | [OK] | Already installed |
| `zod` | npm | 5 yrs | 28M/wk | `github.com/colinhacks/zod` | [OK] | Already installed |

**Packages removed due to [SLOP] verdict:** None  
**Packages flagged as suspicious [SUS]:** None  

## Architecture Patterns

### System Architecture Diagram

```
+---------------------------------------------------------------------------------------------------+
|                                        Browser / Angular 19                                       |
|                                                                                                   |
|   +-------------------------------------------------------------------------------------------+   |
|   | ShellComponent (TopBar: single <h1> "Grocery Deals & Flyers", Household Switcher, Status)  |   |
|   +-------------------------------------------------------------------------------------------+   |
|                                                 |                                                 |
|                      +--------------------------+--------------------------+                      |
|                      |                                                     |                      |
|                      v                                                     v                      |
|   +-------------------------------------+               +-------------------------------------+   |
|   | DealsComponent (/deals)             |               | FlyerDetailComponent                |   |
|   | - mat-tab-group (?tab=flyers|search)|               | (/deals/flyers/:id)                 |   |
|   | - Freshness Status Chip (D-16)      |               | - TopBar Back Button (D-13)         |   |
|   | - Postal Code Guidance Banner (D-16)|               | - Store Banner with Logo (48px)     |   |
|   +-------------------------------------+               | - Horizontal Category Chips (D-15)  |   |
|            |                   |                        | - Paginated Deal Cards Grid         |   |
|            v                   v                        +-------------------------------------+   |
|   +-----------------+ +-----------------+                                  |                      |
|   | Tab 0: Flyers   | | Tab 1: Search   |                                  |                      |
|   | FlyersCatalog   | | DealSearch      |                                  |                      |
|   | - Scope chips   | | - Search bar    |                                  |                      |
|   | - Store cards   | | - Category chips|                                  v                      |
|   |   (DEAL-01)     | | - Tune modal    |                        +-------------------+            |
|   +-----------------+ |   (DEAL-02)     |                        | DealCardComponent |            |
|                       +-----------------+                        | - 72px Thumbnail  |            |
|                                |                                 | - Sale Price +    |            |
|                                +-------------------------------->|   Unit (D-06)     |            |
|                                                                  | - Discount Badge  |            |
|                                                                  | - '+ Add' /       |            |
|                                                                  |   'Added' Toggle  |            |
|                                                                  +-------------------+            |
|                                                                            |                      |
|                                            +-------------------------------+                      |
|                                            | Tap '+ Add'                                          |
|                                            v                                                      |
|                             +------------------------------+                                      |
|                             | DealsService / ListsService  |                                      |
|                             | - Immediate 1-tap add        |                                      |
|                             | - Instant Undo MatSnackBar   |                                      |
|                             | - In-card toggle state sync  |                                      |
|                             +------------------------------+                                      |
|                                            |                                                      |
+--------------------------------------------|------------------------------------------------------+
                                             | HTTP POST /api/lists/:id/items { source: 'from_deal' }
                                             v
+---------------------------------------------------------------------------------------------------+
|                                Fastify Service & PostgreSQL                                       |
|                                                                                                   |
|   - Authenticate & check household membership under RLS                                           |
|   - Atomic snapshot of deal row: unit_price, merchant_id, merchant_name, valid_to                 |
|   - Inserts into shopping_list_item; returns updated ShoppingListDetail                           |
+---------------------------------------------------------------------------------------------------+
```

### Recommended Project Structure
```
apps/web/src/app/features/deals/
├── components/
│   ├── deal-card.component.ts             # Responsive hybrid deal card (<600px list, >=600px grid)
│   ├── deal-card.component.spec.ts        # Unit tests for DealCardComponent
│   ├── deal-search.component.ts           # Embedded search bar, category chips & deal results
│   ├── deal-search.component.spec.ts      # Unit tests for DealSearchComponent
│   ├── flyer-card.component.ts            # Elevated store flyer card with logo, dates & deal count
│   ├── flyer-card.component.spec.ts       # Unit tests for FlyerCardComponent
│   ├── flyers-catalog.component.ts        # Store flyers tab catalog & scope selector
│   └── flyers-catalog.component.spec.ts   # Unit tests for FlyersCatalogComponent
├── dialogs/
│   ├── deal-detail-modal.component.ts     # Responsive detail modal (BottomSheet / Dialog)
│   ├── deal-detail-modal.component.spec.ts
│   ├── deal-filter-dialog.component.ts    # Responsive filter & sort sheet/dialog
│   └── deal-filter-dialog.component.spec.ts
├── flyer-detail/
│   ├── flyer-detail.component.ts          # Dedicated flyer route (/deals/flyers/:id)
│   └── flyer-detail.component.spec.ts     # Unit tests for FlyerDetailComponent
├── services/
│   ├── deals.service.ts                   # TanStack queries, mutations & list bridge
│   └── deals.service.spec.ts              # Unit tests for DealsService
├── deals.component.ts                     # Main /deals hub with MD3 Primary Tabs
└── deals.component.spec.ts                # Unit tests for DealsComponent
```

### Pattern 1: Responsive Modal Presentation via CDK BreakpointObserver
**What:** Open a `MatBottomSheet` on mobile (<600px) and a centered `MatDialog` on desktop (>=600px) from a single invocation method.  
**When to use:** For deal detail inspection (D-08) and filter & sort controls (D-04).  
**Example:**
```typescript
// Verified pattern from Phase 23 D-03 and Phase 25 D-05
@Injectable({ providedIn: 'root' })
export class DealModalService {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly dialog = inject(MatDialog);

  openDealDetails(deal: Deal, isAdded: boolean): Observable<DealDetailActionResult | undefined> {
    const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    if (isMobile) {
      const ref = this.bottomSheet.open(DealDetailModalComponent, {
        data: { deal, isAdded },
        panelClass: 'deal-detail-bottom-sheet',
      });
      return ref.afterDismissed();
    } else {
      const ref = this.dialog.open(DealDetailModalComponent, {
        data: { deal, isAdded },
        width: '560px',
        maxWidth: '90vw',
      });
      return ref.afterClosed();
    }
  }
}
```

### Pattern 2: Server Snapshot Deal Addition & Reactive Checkmark Toggle
**What:** When adding a deal to the active list, only `{ source: 'from_deal', dealId: deal.id }` travels over the network. The client immediately marks the deal as added and provides an Undo snackbar.  
**When to use:** In-card '+ Add' and 'Added' toggle button (D-09, D-10, D-11, D-12).  
**Example:**
```typescript
// Source: apps/service/src/services/lists.ts:263-282 & packages/shared/src/api/lists.ts:134-147
async toggleDeal(deal: Deal): Promise<void> {
  const activeListId = await this.listsService.resolveActiveListId(this.householdId());
  if (!activeListId) return;

  const existingItem = this.getDealListItem(deal);
  if (existingItem) {
    // Already added -> toggle remove (D-12)
    await this.listsService.deleteItem(activeListId, existingItem.id);
  } else {
    // Add to list (D-09, D-10)
    await this.listsService.addItem(activeListId, {
      source: 'from_deal',
      dealId: deal.id,
    });
  }
}
```

### Anti-Patterns to Avoid
- **Client-Invented Deal Prices:** Never send client-computed prices or hand-crafted snapshot fields for deal additions. Always send `{ source: 'from_deal', dealId: deal.id }` so the database transaction copies the verified price snapshot.
- **Custom CSS Modals or Tab Strips:** Never hand-roll custom slide-up sheets, drawer animations, or tab bars. Use official `@angular/material/tabs`, `@angular/material/bottom-sheet`, and `@angular/material/dialog`.
- **`::ng-deep` for Theming:** Never use `::ng-deep` to style badges or tabs. Rely exclusively on Material 3 CSS variables (`--mat-sys-tertiary-container`, `--mat-sys-primary`, `--mat-sys-surface-container-low`).
- **Naive UTC Date Parsing:** Never do `new Date(flyer.validFrom)` directly without time anchoring; it causes timezone-shifted dates (showing Wednesday instead of Thursday in North American timezones).

## Common Pitfalls

### Pitfall 1: Timezone Shifting in Flyer Validity Dates
**What goes wrong:** A flyer valid from `"2026-11-24"` displays as "Nov 23" on users' devices.  
**Why it happens:** Standard JavaScript `new Date("YYYY-MM-DD")` treats the string as UTC midnight. In UTC-5 (EST), UTC midnight is 7:00 PM the previous evening.  
**How to avoid:** Append `'T00:00:00'` or parse the date parts explicitly: `const [y, m, d] = dateStr.split('-'); const date = new Date(+y, +m - 1, +d);`.  
**Warning signs:** Date displays off-by-one day in local development or test suites running in local timezones.

### Pitfall 2: Race Condition Between Deal Addition and Active List Resolution
**What goes wrong:** Clicking '+ Add' throws "No active list" if the household's shopping lists are still resolving.  
**Why it happens:** Shopping list resolution is asynchronous; `activeListId` starts as `null` while IndexedDB or API fetches complete.  
**How to avoid:** Call `await this.listsService.resolveActiveListId(householdId)` prior to dispatching mutations, and fallback to creating a default "Groceries" list if no list exists.  
**Warning signs:** Unhandled rejection `Error: No active list` in browser console on fast taps.

### Pitfall 3: Card Media Jitter and Layout Shift (CLS)
**What goes wrong:** Deal cards jump and shift height as thumbnail images load or fail to load.  
**Why it happens:** External product image CDNs can be slow, intermittent, or 404. Without fixed containers, the card collapses then expands.  
**How to avoid:** Wrap deal images in a rigid `72px × 72px` container on mobile and fixed-height wrapper on desktop with an inline SVG placeholder fallback (category icon or store avatar) rendered on `(error)` event (D-07).  
**Warning signs:** Noticeable page jitter while scrolling through deal search results.

### Pitfall 4: Identifying Added Deals on Shopping Lists
**What goes wrong:** Deal card does not show the "Added" checkmark state even after adding to list, or fails to remove on toggle.  
**Why it happens:** `Deal` has `id` (database UUID) and `externalId` (Flipp string ID). In `ListItem`, the saved field is `dealExternalId` (matching `deal.externalId`), not `deal.id`.  
**How to avoid:** Match items by `item.source === 'from_deal' && item.dealExternalId === deal.externalId` (with fallback to `item.merchantId === deal.merchantId && item.itemName === deal.name`).  
**Warning signs:** In-card button remains '+ Add' after tap; second tap adds a duplicate item.

## Code Examples

### 1. In-Repo Discrete Values Verbatim Citations
```typescript
// [VERIFIED: packages/shared/src/api/deals.ts:14-15]
export const conditionalReasonSchema = z.enum(['coupon', 'loyalty_card']);
export type ConditionalReason = z.infer<typeof conditionalReasonSchema>;

// [VERIFIED: packages/shared/src/api/deals.ts:64]
export const DEAL_PAGE_SIZE = 50;

// [VERIFIED: packages/shared/src/api/deals.ts:71-75]
export const dealScopeSchema = z.enum(['favorites', 'all']);
export type DealScope = z.infer<typeof dealScopeSchema>;

export const dealSortSchema = z.enum(['relevance', 'price']);
export type DealSort = z.infer<typeof dealSortSchema>;

// [VERIFIED: packages/shared/src/api/lists.ts:8-12]
export const listItemSourceSchema = z.enum(['manual', 'from_deal', 'from_recipe']);
export type ListItemSource = z.infer<typeof listItemSourceSchema>;

export const priceUnitSchema = z.enum(['each', 'lb', 'oz']);
export type PriceUnit = z.infer<typeof priceUnitSchema>;

// [VERIFIED: packages/shared/src/api/lists.ts:134-140]
const dealListItemRequestSchema = z.object({
  source: z.literal('from_deal'),
  id: idSchema.optional(),
  dealId: idSchema,
  quantity: quantitySchema.nullish(),
  quantityNote: quantityNoteSchema.nullish(),
});

// [VERIFIED: apps/web/src/app/shell/shell.component.ts:30]
export const COMPACT_BREAKPOINT = '(max-width: 599.98px)';
```

### 2. DealsService Implementation Pattern
```typescript
// Verified TanStack Query and Angular Signals service pattern
@Injectable({ providedIn: 'root' })
export class DealsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly listsService = inject(ListsService);
  private readonly snackbar = inject(SnackbarService);
  private readonly queryClient = inject(QueryClient);

  // Queries
  getFlyersQuery(scope: Signal<DealScope>) {
    return injectQuery(() => {
      const hhId = this.household.activeHouseholdId();
      const currentScope = scope();
      return {
        queryKey: hhId ? queryKeys.flyers(hhId, currentScope) : ['inactive-flyers'],
        queryFn: ({ signal }) =>
          this.api.get(`/api/households/${hhId}/flyers?scope=${currentScope}`, flyersResponseSchema, signal),
        enabled: !!hhId,
      };
    });
  }

  getFlyerItemsQuery(flyerId: Signal<string>, category: Signal<string | undefined>, sort: Signal<DealSort>, page: Signal<number>) {
    return injectQuery(() => {
      const hhId = this.household.activeHouseholdId();
      const id = flyerId();
      const cat = category();
      const s = sort();
      const p = page();
      return {
        queryKey: hhId && id ? queryKeys.flyerItems(hhId, id, cat, s, p) : ['inactive-flyer-items'],
        queryFn: ({ signal }) => {
          const params = new URLSearchParams({ sort: s, page: String(p) });
          if (cat && cat !== 'All') params.set('category', cat);
          return this.api.get(`/api/households/${hhId}/flyers/${id}/items?${params.toString()}`, flyerItemsResponseSchema, signal);
        },
        enabled: !!hhId && !!id,
      };
    });
  }

  // Reactive deal addition & toggle removal (D-09, D-11, D-12)
  async toggleDealOnActiveList(deal: Deal): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) return;

    const listId = await this.listsService.resolveActiveListId(hhId);
    if (!listId) return;

    const activeList = this.listsService.activeListQuery.data();
    const allItems = activeList ? [...activeList.storeGroups.flatMap((g) => g.items), ...activeList.bought] : [];
    const existing = allItems.find(
      (item) => item.source === 'from_deal' && item.dealExternalId === deal.externalId
    );

    if (existing) {
      // Toggle Remove (D-12)
      await this.listsService.deleteItem(listId, existing.id);
      this.snackbar.showUndo(`"${deal.name}" removed from shopping list. Tap "Undo" to restore.`, () => {
        void this.listsService.addItem(listId, { source: 'from_deal', dealId: deal.id });
      });
    } else {
      // Toggle Add (D-09, D-10)
      await this.listsService.addItem(listId, { source: 'from_deal', dealId: deal.id });
      this.snackbar.showUndo(`"${deal.name}" added to ${deal.merchantName} list. Tap "Undo" to remove.`, () => {
        // Find created item to delete on undo
        const updatedList = this.listsService.activeListQuery.data();
        const created = updatedList?.storeGroups.flatMap((g) => g.items).find((i) => i.dealExternalId === deal.externalId);
        if (created) void this.listsService.deleteItem(listId, created.id);
      });
    }
  }
}
```

### 3. Deal Card Pricing & Badge Template Pattern
```html
<!-- Deal Card Presentation (D-05, D-06, D-07, D-11, D-12) -->
<article class="deal-card" [class.is-added]="isAdded()">
  <div class="deal-thumbnail-container">
    @if (deal.imageUrl && !imageFailed()) {
      <img [src]="deal.imageUrl" [alt]="deal.name" class="deal-image" (error)="imageFailed.set(true)" />
    } @else {
      <div class="deal-placeholder">
        <mat-icon svgIcon="receipt_long" class="placeholder-icon"></mat-icon>
      </div>
    }
  </div>

  <div class="deal-content" (click)="openDetails()">
    <div class="store-badge-row">
      <span class="store-name">{{ deal.merchantName }}</span>
    </div>
    <h3 class="deal-title">{{ deal.name }}</h3>

    <div class="pricing-row">
      <span class="sale-price">{{ formattedPrice() }}</span>
      @if (deal.originalPrice) {
        <span class="original-price">{{ formattedOriginalPrice() }}</span>
      }
      @if (deal.discountPercent) {
        <span class="discount-badge">-{{ deal.discountPercent }}%</span>
      }
    </div>

    @if (deal.conditionalPrice && deal.conditionalReason) {
      <span class="conditional-tag">
        {{ deal.conditionalReason === 'loyalty_card' ? 'With card' : 'Coupon required' }}
      </span>
    }
  </div>

  <div class="deal-actions">
    <button
      mat-flat-button
      [color]="isAdded() ? 'primary' : ''"
      [class.added-btn]="isAdded()"
      [class.unadded-btn]="!isAdded()"
      (click)="toggleAdd($event)"
      [attr.aria-label]="isAdded() ? 'Remove ' + deal.name + ' from shopping list' : 'Add ' + deal.name + ' to shopping list'"
    >
      <mat-icon [svgIcon]="isAdded() ? 'check' : 'add'"></mat-icon>
      <span>{{ isAdded() ? 'Added' : 'Add' }}</span>
    </button>
  </div>
</article>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom CSS tab bars and sliding indicator lines | Angular Material 3 `mat-tab-group` / `mat-tab-nav-bar` | Angular Material 17+ / M3 Foundation | Zero bespoke CSS; native keyboard navigation, accessible tablist ARIA semantics, and design token integration. |
| In-browser client arithmetic for sale discounts | Server pre-computed `discountPercent` and `displayPrice` [VERIFIED: packages/shared/src/api/deals.ts:27-28] | Flipp ingestion pipeline | Eliminates floating-point rounding errors and preserves weekly promotional strings ("2 for $5"). |
| Monolithic deal search without store scoping | Two-tier scope (`favorites` vs `all`) [VERIFIED: packages/shared/src/api/deals.ts:71] | Phase 24 Store Favorites | Fast, relevant circular discovery prioritized by household preferred supermarkets. |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Flipp source URLs (`sourceUrl`) are valid HTTPS URLs suitable for opening in new tabs. | Deal Card & Details Modal | Link click fails; mitigated by checking `deal.sourceUrl` presence before rendering "View on Flipp" button. |
| A2 | Active shopping list can be resolved or initialized synchronously from persisted storage. | One-Tap Add Workflow | Tapping '+ Add' might have slight delay on cold start; mitigated by `resolveActiveListId()` fallback. |

## Open Questions
None. All data schemas, backend endpoints, routing structures, and UI contracts are fully specified and verified against the repository.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Development & tests | ✓ | 20+ | — |
| npm | Package management | ✓ | 10+ | — |
| Angular & Material 3 | Frontend UI components | ✓ | 19.2.0 | — |
| Fastify Service | API endpoints & DB | ✓ | Service running | Vitest mock API client in unit tests |
| Vitest | Test execution | ✓ | 5.0.1 | — |

**Missing dependencies with no fallback:** None.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.1 with `@analogjs/vitest-angular` & `@testing-library/angular` [VERIFIED: apps/web/package.json:52] |
| Config file | `apps/web/vite.config.ts` [VERIFIED: apps/web/vite.config.ts:18-39] |
| Quick run command | `npm test -- apps/web/src/app/features/deals` |
| Full suite command | `npm test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| **DEAL-01** | Weekly flyers catalog renders elevated store cards with logos, dates, and deal count chips; dedicated flyer drill-down `/deals/flyers/:id` | Component / Unit | `npm test -- apps/web/src/app/features/deals/components/flyers-catalog.component.spec.ts apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.spec.ts` | ❌ Wave 0 Gap |
| **DEAL-02** | Deal search with persistent search bar, store scope and category filter chips, and responsive filter dialog | Component / Unit | `npm test -- apps/web/src/app/features/deals/components/deal-search.component.spec.ts apps/web/src/app/features/deals/dialogs/deal-filter-dialog.component.spec.ts` | ❌ Wave 0 Gap |
| **DEAL-03** | Calculated discount badge styling (-XX%), strikethrough original prices, 1-tap add to shopping list with Undo toast, and in-card 'Added' toggle | Component / Unit | `npm test -- apps/web/src/app/features/deals/components/deal-card.component.spec.ts apps/web/src/app/features/deals/dialogs/deal-detail-modal.component.spec.ts` | ❌ Wave 0 Gap |
| **DEAL-01/02/03** | Deals service queries, mutations, active list item integration, and toggle removal | Service Unit | `npm test -- apps/web/src/app/features/deals/services/deals.service.spec.ts` | ❌ Wave 0 Gap |
| **DEAL-01/02** | Primary `/deals` hub with MD3 Primary Tabs, query param sync, and postal code guidance card | Integration / Unit | `npm test -- apps/web/src/app/features/deals/deals.component.spec.ts` | ❌ Wave 0 Gap |

### Sampling Rate
- **Per task commit:** `npm test -- apps/web/src/app/features/deals`
- **Per wave merge:** `npm run typecheck && npm test`
- **Phase gate:** Full suite green and `npm run build` succeeds before `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] `apps/web/src/app/features/deals/services/deals.service.spec.ts` — covers service queries, API mapping, and list bridge
- [ ] `apps/web/src/app/features/deals/deals.component.spec.ts` — covers primary tab navigation, query param sync, and postal code guidance
- [ ] `apps/web/src/app/features/deals/components/flyers-catalog.component.spec.ts` — covers DEAL-01 flyer catalog & store cards
- [ ] `apps/web/src/app/features/deals/components/deal-search.component.spec.ts` — covers DEAL-02 search bar, filter chips, and results
- [ ] `apps/web/src/app/features/deals/components/deal-card.component.spec.ts` — covers DEAL-03 pricing, discount badges, and '+ Add' / 'Added' toggle
- [ ] `apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.spec.ts` — covers DEAL-01 flyer drill-down and category chips

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | Yes | Fastify JWT bearer authentication (`ctx.authenticate`) and Angular `authGuard` on `/deals` route. |
| V3 Session Management | Yes | Single-session token storage, proactive refresh in `ApiClientService`, and 401 redirection. |
| V4 Access Control | Yes | PostgreSQL Row-Level Security (RLS) via `ctx.inHousehold(user, id)`. Users cannot access deals or lists for other households. |
| V5 Input Validation | Yes | Strict Zod validation on all queries (`dealSearchQuerySchema`, `flyersQuerySchema`, `flyerItemsQuerySchema`) and body (`createListItemRequestSchema`). |
| V6 Cryptography | Yes | Standard TLS across Cloudflare Tunnel; Supabase JWT validation with signed secrets. |

### Known Threat Patterns for Angular 19 Deals Discovery

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Client Price Tampering | Tampering | Client only passes `{ source: 'from_deal', dealId }`. The backend reads verified price fields directly from the database `deal` row (`snapshotOfDeal`), preventing client-side price modification. |
| Replay of Add Mutation | Tampering | Service uses client-generated or server-generated idempotency keys (`onConflict.doNothing()`) so replaying additions never creates ghost rows. |
| External Link Hijacking | Spoofing | External links to Flipp circulars use `target="_blank"` with `rel="noopener noreferrer"`. |
| Uncontrolled Search Flood | Denial of Service | Deal search input is debounced (300ms) on client; backend employs `deal_query_cache` and in-flight request deduplication. |

## Sources

### Primary (HIGH confidence)
- `packages/shared/src/api/deals.ts` — Zod schemas for `dealSchema`, `flyerSchema`, `freshnessSchema`, `dealSearchQuerySchema`, `flyersQuerySchema`.
- `packages/shared/src/api/lists.ts` — Zod schemas for `createListItemRequestSchema` with `source: 'from_deal'`, `listItemSchema`.
- `apps/service/src/routes/deals.ts` & `apps/service/src/services/deals/deals.ts` — Fastify deals read path, query caching, and dormancy rules.
- `apps/service/src/services/lists.ts` — Atomic `snapshotOfDeal` implementation.
- `apps/web/src/app/features/lists/services/lists.service.ts` — TanStack Query mutations, optimistic updates, and Undo toast patterns.
- `apps/web/src/app/core/feedback/snackbar.service.ts` — FIFO persistent snackbar service with Undo support.
- `apps/web/src/app/core/icons/icons.ts` — In-memory Material Symbols Rounded inline SVGs.
- `apps/web/package.json` — Verified library versions.

### Secondary (MEDIUM confidence)
- `.planning/phases/26-grocery-deals-flyers/26-CONTEXT.md` — User implementation decisions (D-00 through D-16).
- `.planning/phases/26-grocery-deals-flyers/26-UI-SPEC.md` — UI design contract, copywriting contract, and 60/30/10 Warm Terracotta token palette.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — All packages already installed and active in `apps/web`.
- Architecture: HIGH — Follows established patterns from Phases 22, 23, 24, and 25.
- Pitfalls: HIGH — Identified specific timezone shift and deal ID vs externalId matching caveats.

**Research date:** 2026-11-27  
**Valid until:** 2026-12-27 (stable Angular Material 19 / Fastify architecture)
