# Phase 26: Grocery Deals & Flyers - Context

**Gathered:** 2026-11-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Build grocery deal discovery with store flyer cards, filter chips, discount badges, and one-tap list addition. Covers requirements DEAL-01, DEAL-02, DEAL-03:
- **DEAL-01**: User can browse active weekly flyers presented in elevated store cards with logos and valid date ranges.
- **DEAL-02**: User can search grocery deals and filter by store and category using M3 filter chips (`mat-chip-set`).
- **DEAL-03**: User can view calculated discount badges and original price comparisons on deal cards, and add deals directly to a shopping list.
</domain>

<decisions>
## Implementation Decisions

### Visual Confirmation Gate
- **D-00:** Visual Confirmation Gate: Display all visual elements and theming to user for confirmation before committing visual assets. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets (carried forward from Phase 22, 23, 24, 25).

### Screen Structure & Sub-Navigation
- **D-01:** Primary sub-navigation with MD3 Primary Tabs: `/deals` presents two primary tabs ("Flyers" and "Search Deals") via `mat-tab-group` / `mat-tab-nav-bar` with scroll position reset on switch (mirroring Phase 18 pattern). — **Reversibility:** costly — Core deals navigation structure and routing boundary.
- **D-02:** Flyers tab default landing: Navigating to `/deals` displays the "Flyers" tab by default, showing active weekly store circulars first to align with traditional grocery planning workflows. — **Reversibility:** reversible — Tab configuration and default route index.
- **D-03:** Embedded persistent M3 search bar: On the "Search Deals" tab, an embedded centered `mat-form-field` search bar (with prefix `search` icon and suffix clear button) sits directly at the top of the view above filter chips. — **Reversibility:** reversible — View header layout and search trigger.
- **D-04:** Single scrollable filter chip row: Store scope and category chips are laid out in a single horizontally scrollable `mat-chip-set` with an adjacent 'tune' filter icon button opening a responsive filter sheet/dialog for sort and price controls. — **Reversibility:** reversible — Filter container and chip layout.

### Deal Card Presentation & Density
- **D-05:** Responsive hybrid deal cards: Deals render as compact horizontal list cards on mobile (<600px with 72x72 photo, title, bold price, discount badge & Add button) and 2 to 3-column elevated card grids on desktop (>=600px). — **Reversibility:** costly — Fundamental layout and responsive breakpoints for deal items.
- **D-06:** Pricing hierarchy & discount badge styling: Bold primary sale price with unit (/lb or /ea), tonal tertiary container discount badge (-XX%), strikethrough original price, and subtle conditional terms tag ('With card' / 'Coupon'). — **Reversibility:** costly — Visual typography hierarchy, pricing parser integration, and deal styling.
- **D-07:** Stable image placeholder container: Deal image uses a fixed-dimension container with subtle category icon and store avatar fallback when photos are missing or offline, preventing card jitter and layout shifts. — **Reversibility:** reversible — Media component layout.
- **D-08:** Responsive deal details sheet/dialog: Tapping the deal card body (outside '+ Add') opens `MatBottomSheet` on mobile (<600px) or `MatDialog` on desktop (>=600px) with full validity dates, merchant info, flyer source link, and Add action. — **Reversibility:** reversible — Secondary inspection modal pattern.

### One-Tap 'Add to List' Workflow
- **D-09:** Immediate add to active list: Tapping '+ Add' adds the item in 1 tap directly to the currently active household shopping list, accompanied by an instant Undo `MatSnackBar` toast. — **Reversibility:** costly — Primary mutation lifecycle and list targeting contract.
- **D-10:** Full deal metadata binding: Added item automatically receives the deal's `merchantId` (for instant store accordion grouping per Phase 25 D-08), `unitPrice` (for accurate subtotals), and a deal source tag (`sell` icon). — **Reversibility:** costly — Data model mapping between deals and list items.
- **D-11:** In-card 'Added' checkmark feedback: Deal button immediately transforms to a tonal filled state with `check` icon indicating the item is already present on the active shopping list. — **Reversibility:** reversible — Visual button state reflection.
- **D-12:** Toggle removal behavior: Tapping the checkmark on an already-added deal item removes it from the active shopping list with an instant Undo snackbar toast, reverting the button to '+ Add'. — **Reversibility:** reversible — Inverted mutation trigger for fast item toggling.

### Flyer Item Browsing
- **D-13:** Dedicated flyer drill-down route: Selecting a flyer navigates to `/deals/flyers/:id` with deep linking support, TopBar back navigation button, merchant banner, validity badge, and paginated deal items. — **Reversibility:** costly — Router configuration and screen lifecycle.
- **D-14:** Responsive elevated store flyer cards: Main "Flyers" tab presents elevated store cards (`mat-card` 1 col mobile, 2-3 cols desktop) with circular store logo, merchant name, validity date range ("Nov 24 – Nov 30"), deal count chip, and "Browse Flyer" button. — **Reversibility:** costly — Flyer catalog UI structure.
- **D-15:** Horizontal flyer category filter chips: Inside `/deals/flyers/:id`, a horizontal `mat-chip-set` at the top (`All`, `Produce`, `Meat & Seafood`, `Dairy & Eggs`, `Pantry`, etc.) provides instant category filtering. — **Reversibility:** reversible — Flyer item filtering control.
- **D-16:** Freshness status chip & postal code guidance: Subtle status chip ('Updated 2h ago' / 'Refreshing circulars...') at the top; if household postal code is unconfigured, displays a calm surface card with 'Set Household Postal Code' button. — **Reversibility:** reversible — Status indicator and empty state guidance.

### the agent's Discretion
- D-01: Implementation of Primary Tabs via `mat-tab-group` with lazy rendering or query parameter sub-routes (`/deals?tab=flyers` vs `/deals?tab=search`).
- D-04: Filter sheet layout details for secondary sort (`relevance` vs `price`) and price range sliders/inputs.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture & Design
- `.planning/research/ARCHITECTURE.md` — Component structure, Signals data flow, and CDK BreakpointObserver strategy
- `.planning/research/FEATURES.md` — Section 5: Deals & Flyers components and workflows
- `.planning/research/PITFALLS.md` — Zero bespoke CSS, no `::ng-deep`, responsive BreakpointObserver patterns

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — DEAL-01, DEAL-02, DEAL-03
- `.planning/PROJECT.md` — Flipp deals ingestion, discount badges, single-household isolation
- `.planning/ROADMAP.md` — Phase 26 goals, dependencies, and success criteria

### Data Contracts & Schemas
- `packages/shared/src/api/deals.ts` — `Deal`, `dealSchema`, `dealSearchQuerySchema`, `freshnessSchema`, `flyersQuerySchema`, `pageSchema`
- `packages/shared/src/api/lists.ts` — `ListItem`, `StoreGroup`, `createListItemRequestSchema`
- `apps/service/src/routes/deals.ts` — Deals search, flyers listing, and flyer item endpoints

### Prior Phase Decisions
- `.planning/phases/25-shopping-lists-barcode-scanner/25-CONTEXT.md` — Store grouping accordion (D-08), deal source badge (D-06), persistent Undo snackbar (D-09)
- `.planning/phases/24-authentication-onboarding-dashboard/24-CONTEXT.md` — Favorite store chips, FAB menu, card mutations
- `.planning/phases/23-core-services-auth-adaptive-shell/23-CONTEXT.md` — Responsive bottom sheet/dialog pattern (D-03), single-`<h1>` rule (D-10), FIFO snackbar with Undo (D-16)
- `.planning/phases/22-angular-19-material-design-3-foundation/22-CONTEXT.md` — Material 3 Warm Terracotta theming, inline SVGs, TanStack Query persistence
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `apps/web/src/app/core/api/api-client.service.ts`: Singleton Fastify API client wrapping `/api/households/:id/deals/search`, `/api/households/:id/flyers`, `/api/households/:id/flyers/:flyerId/items`, `/api/households/:id/merchants`, and `/api/households/:id/favorite-stores`.
- `apps/web/src/app/core/feedback/snackbar.service.ts`: Single-slot persistent FIFO snackbar service supporting Undo action triggers.
- `apps/web/src/app/core/household/active-household.service.ts`: Active household signal, switcher integration, and cache partition.
- `apps/web/src/app/core/icons/icon-registry.ts`: Material Symbols Rounded inline SVGs (including `receipt_long`, `receipt_long_filled`, `sell`, `search`, `tune`, `filter_list`, `check`, `undo`, `shopping_cart`, `arrow_back`, `expand_more`, `expand_less`).
- `apps/web/src/app/features/lists/services/shopping-list.service.ts`: Reactive shopping list state and item addition/deletion mutations.
- `packages/shared/src/api/deals.ts`: Full Zod schemas for deals, flyers, freshness timestamps, pagination, and search queries.

### Established Patterns
- Angular 19 standalone components with `ChangeDetectionStrategy.OnPush`.
- Angular CDK `BreakpointObserver` (`(max-width: 599.98px)` for mobile vs `(min-width: 600px)` for desktop/rail).
- Zero bespoke CSS and zero `::ng-deep`: layout exclusively via Angular Material 3 and CDK primitives.
- Single `<h1>` in TopBar; inner view headings demoted to `<h2>` or lower.
- TanStack Angular Query with Angular Signals (`injectQuery()`, `injectMutation()`).

### Integration Points
- `apps/web/src/app/app.routes.ts`: Deals route (`/deals`, `/deals/flyers/:id`).
- `apps/web/src/app/shell/navigation/nav-destinations.ts`: "Deals" destination (`receipt_long` icon).
- `apps/web/src/app/features/lists/lists.component.ts`: Shopping list item integration and store group routing.
</code_context>

<specifics>
## Specific Ideas

- **Responsive Hybrid Deal Cards:** Compact 72px thumbnail horizontal list card on mobile; 2-3 column elevated card grid on desktop.
- **One-Tap Toggle Button:** Single tap adds item to active list with Undo snackbar and transforms into a filled checkmark; second tap removes the item and reverts button to '+ Add'.
- **Full Metadata Mapping:** Adding a deal automatically assigns merchantId, price, and deal tag so items group seamlessly into the store's accordion panel on the Shopping List screen.
- **Dedicated Flyer Drill-Down:** Deep-linkable `/deals/flyers/:id` view with merchant banner, back button, validity pill, and horizontal category chips.
</specifics>

<deferred>
## Deferred Ideas

None — discussion remained strictly within the boundaries of Phase 26.
</deferred>

---

*Phase: 26-Grocery Deals & Flyers*
*Context gathered: 2026-11-27*
