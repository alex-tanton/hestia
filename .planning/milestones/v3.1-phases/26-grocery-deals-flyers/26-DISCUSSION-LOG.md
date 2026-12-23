# Phase 26: Grocery Deals & Flyers - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-27
**Phase:** 26-Grocery Deals & Flyers
**Areas discussed:** Screen Structure & Sub-Navigation, Deal Card Presentation & Density, One-Tap 'Add to List' Workflow, Flyer Item Browsing

---

## Screen Structure & Sub-Navigation

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) MD3 Primary Tabs (Flyers \| Search Deals) | Clean separation of browsing weekly circulars vs searching specific items | |
| Single Unified Scroll View | Top horizontal carousel of active flyers followed immediately by a search bar and deals feed | |
| You decide | Choose the cleanest MD3 pattern for mobile and desktop | ✓ |

**User's choice:** You decide (Selected MD3 Primary Tabs 'Flyers | Search Deals')  
**Notes:** Provides clear distinction between circular browsing and keyword deal search while resetting scroll position between tabs.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Flyers tab default | Show active weekly circulars first, matching traditional grocery planning patterns | ✓ |
| Search Deals tab default | Land immediately on the deal search input and category chips | |
| Remember last active tab | Save preferred sub-tab in client storage per household with Flyers fallback | |
| You decide | Choose the cleanest option | |

**User's choice:** Flyers tab default  
**Notes:** Circular browsing is the primary weekly routine for household shoppers.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Embedded persistent M3 search bar | Centered search input directly in the view above the filter chips | ✓ |
| Search input integrated into Top App Bar | Activated when on the Search Deals tab, keeping view canvas maximized | |
| You decide | Choose the cleanest option | |

**User's choice:** Embedded persistent M3 search bar  
**Notes:** Keeps the single-`<h1>` Top App Bar hierarchy consistent and avoids header layout shifts.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Two-tier horizontal filter chips | Row 1 for Store scope; Row 2 for Category chips + 'Sort & Filter' button | |
| Single scrollable chip row | Combined store and category chips in one horizontal scrollable set with a filter sheet trigger | ✓ |
| Compact filter icon button | Clean search bar with an adjacent 'tune' button opening a full filter sheet | |
| You decide | Choose the cleanest option | |

**User's choice:** Single scrollable chip row  
**Notes:** Minimizes vertical header height on mobile viewports while keeping favorite store and category chips reachable in one gesture.

---

## Deal Card Presentation & Density

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Responsive hybrid | Compact horizontal list card on mobile (<600px with 72px image, price, discount badge & Add button); 2-3 column card grid on desktop (>=600px) | ✓ |
| Uniform vertical card grid across all devices | 1 column on small phones, 2-4 columns on tablets and desktop | |
| Compact list rows only | Dense tabular list across all breakpoints with small thumbnail and inline action button | |
| You decide | Choose the cleanest option | |

**User's choice:** Responsive hybrid  
**Notes:** Preserves vertical scanning speed on mobile phones while utilizing desktop widescreen real estate.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Primary sale price + discount badge | Bold sale price with unit (/lb), tonal discount badge (-XX%), strikethrough original price, and subtle conditional tag | ✓ |
| Savings-focused badge | Bold sale price with high-visibility 'Save $X.XX' pill instead of percentage, plus original price strikethrough | |
| Minimalist pricing | Bold sale price with compact percentage chip only, keeping card text clean and uncluttered | |
| You decide | Choose the cleanest option | |

**User's choice:** Primary sale price + discount badge  
**Notes:** Conveys all key retail pricing signals at a glance with clear visual hierarchy.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Stable placeholder container | Fixed-dimension container with subtle category icon and store avatar, preserving uniform card geometry | ✓ |
| Collapsible image container | When no image exists, collapse image slot and expand text to fill available width | |
| Store logo placeholder | Show the merchant brand logo whenever item photo is missing or fails to load | |
| You decide | Choose the cleanest option | |

**User's choice:** Stable placeholder container  
**Notes:** Prevents layout jitter and reflows when deal items load asynchronously.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Responsive details sheet/dialog | Tapping card body opens MatBottomSheet (<600px) or MatDialog (>=600px) with full dates, merchant details, source link, and Add action | ✓ |
| Inline expandable details | Tapping card body expands it slightly in-place to show validity dates and flyer source link | |
| No modal popup | Card is self-contained with no extra sheet; tapping card body triggers item addition directly | |
| You decide | Choose the cleanest option | |

**User's choice:** Responsive details sheet/dialog  
**Notes:** Provides a dedicated space to view original flyer cutouts and validity dates without cluttering the compact deal card.

---

## One-Tap 'Add to List' Workflow

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Immediate add to active list with Undo snackbar | Adds item in 1 tap directly to currently active household list | ✓ |
| Quick list picker sheet | Mini bottom-sheet/menu to select which list if household has multiple lists | |
| Always prompt for list | Always show a quick list selector regardless of list count | |
| You decide | Choose the cleanest option | |

**User's choice:** Immediate add to active list with Undo snackbar  
**Notes:** Delivers zero-friction one-tap deal capturing while shopping or browsing circulars.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Full metadata binding | Automatically assigns merchantId, unitPrice, and deal source tag | ✓ |
| Name and store only | Sets merchantId for store grouping, but leaves price uncommitted | |
| You decide | Choose the cleanest option | |

**User's choice:** Full metadata binding  
**Notes:** Directly maps the item into the store's group accordion on the shopping list with subtotal calculations.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) In-card 'Added' state with checkmark | Button transforms to a checkmark / tonal state indicating it is on the active list, plus instant Undo snackbar toast | ✓ |
| Quick pulse animation | Button pulses green checkmark for 1 second, then reverts to '+ Add' | |
| Photo corner badge | Floating 'On list' badge appears on the deal image while keeping the button available | |
| You decide | Choose the cleanest option | |

**User's choice:** In-card 'Added' state with checkmark  
**Notes:** Gives unambiguous visual feedback that the deal is already captured on the user's shopping list.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Increment quantity | Subsequent taps increment item quantity (e.g., 2x) with snackbar feedback and Undo option | |
| Toggle remove | Tapping the checkmark removes the item from the shopping list with an instant Undo snackbar | ✓ |
| Locked 'Added' state | Button remains disabled once added; quantity adjustments are made in list view | |
| You decide | Choose the cleanest option | |

**User's choice:** Toggle remove  
**Notes:** Enables seamless tap-to-add and tap-to-remove toggling directly from search and flyer feeds.

---

## Flyer Item Browsing

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Dedicated drill-down view (/deals/flyers/:id) | Deep-linkable screen with merchant header, back navigation button, validity badge, and item grid | ✓ |
| Full-screen modal/dialog overlay | Opens flyer items in an overlay on top of the flyers tab | |
| Inline expandable flyer card | Tapping a flyer card expands its deal items directly in-place in the flyers grid | |
| You decide | Choose the cleanest option | |

**User's choice:** Dedicated drill-down view (/deals/flyers/:id)  
**Notes:** Supports browser history, back navigation, and shareable/bookmarkable deep links.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Responsive elevated store cards | mat-card (1 col mobile, 2-3 cols desktop) with circular store logo, merchant name, validity date range, deal count chip, and Browse button | ✓ |
| Compact store list rows | Dense list items with store avatar, name, valid dates, and a chevron navigation arrow | |
| You decide | Choose the cleanest option | |

**User's choice:** Responsive elevated store cards  
**Notes:** Gives a rich, tactile circular presentation fitting the Warm Terracotta MD3 theme.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Horizontal category filter chips | Scrollable mat-chip-set at the top (All, Produce, Meat, Dairy, etc.) for instant category switching | ✓ |
| Grouped category sections | Deals pre-grouped under category section headers with item counts | |
| Search input + category chips | In-flyer quick filter bar combining text search and category chips | |
| You decide | Choose the cleanest option | |

**User's choice:** Horizontal category filter chips  
**Notes:** Fast one-thumb category filtering within large 50+ item weekly circulars.

| Option | Description | Selected |
|--------|-------------|----------|
| (Recommended) Status chip + postal code guidance | Subtle freshness chip at top, and a clear surface guidance card with 'Set Postal Code' button if unconfigured | ✓ |
| Header refresh icon button only | An icon button in the header with rotating spinner during background fetch | |
| Persistent top warning banner | Full-width warning banner when data is stale or postal code is missing | |
| You decide | Choose the cleanest option | |

**User's choice:** Status chip + postal code guidance  
**Notes:** Informative and non-intrusive status reporting with an actionable recovery path.

---

## the agent's Discretion

- Screen Structure implementation details (`mat-tab-group` vs `mat-tab-nav-bar` query param synchronization).
- Secondary filter sheet layout for sorting options and price range.

## Deferred Ideas

None — discussion remained strictly within the boundaries of Phase 26.
