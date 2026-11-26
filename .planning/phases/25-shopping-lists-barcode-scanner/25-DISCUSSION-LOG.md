# Phase 25: Shopping Lists & Barcode Scanner - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-26
**Phase:** 25-Shopping Lists & Barcode Scanner
**Areas discussed:** List Navigation & Multi-List Switching, Store Grouping & Check-off Behavior, Add/Edit Item Sheet Ergonomics, Barcode Scanner HUD & Scanning Modes

---

## List Navigation & Multi-List Switching

### Question 1: Landing Experience
| Option | Description | Selected |
|--------|-------------|----------|
| Direct view into active list with quick switcher | Users land immediately on their household grocery list with a header dropdown/sheet to switch or create lists | ✓ |
| Multi-list index overview | Users land on a screen listing all household lists with item counts, tapping opens detail | |
| You decide | Choose the cleanest MD3 pattern for common household workflows | |

**User's choice:** Direct view into active list with quick switcher (fastest for grocery trips).

### Question 2: List Switcher Format
| Option | Description | Selected |
|--------|-------------|----------|
| Responsive list switcher sheet/menu | Title chip/arrow triggers MatBottomSheet on mobile (<600px) and mat-menu on desktop (>=600px) showing household lists and "+ Create New List" | ✓ |
| Horizontal scrollable tab bar | MatTabNavPanel / scrollable tabs across the top showing all active lists with a trailing "+" button | |
| You decide | Pick the pattern that best preserves vertical canvas space on mobile | |

**User's choice:** Responsive list switcher sheet/menu (mirrors Phase 23 D-03).

### Question 3: List Management Actions
| Option | Description | Selected |
|--------|-------------|----------|
| List header three-dot menu (more_vert) | Top bar / list header menu with "Rename list", "Clear bought items", "Archive list", and "Delete list" (with confirmation dialog) | ✓ |
| Inside the list switcher sheet | Each list row in the switcher sheet provides quick action buttons (edit/archive/delete) | |
| Dedicated management route | Separate /lists/manage page for managing and archiving all household lists | |
| You decide | Follow the cleanest MD3 contextual action pattern | |

**User's choice:** List header three-dot menu (more_vert).

### Question 4: Active List Persistence
| Option | Description | Selected |
|--------|-------------|----------|
| Persist last-viewed list in client state with fallback | Stores the active list ID in client state/IDB per household; falls back to the most recently updated list if unset or deleted | ✓ |
| Explicit "Default List" setting | Household designates one list as default (e.g., "Groceries"), which always opens on navigation unless routed via /lists/:id | |
| You decide | Implement the most natural offline-resilient state persistence | |

**User's choice:** Persist last-viewed list in client state with fallback.

### Question 5: Empty State Presentation
| Option | Description | Selected |
|--------|-------------|----------|
| Tonal M3 empty card with quick actions | Centered surface card with shopping_cart icon, "Your list is empty" guidance, and "Add Item" + "Scan Barcode" action buttons | ✓ |
| Compact inline banner | Minimal one-line tonal banner with "No items needed" and a single primary button | |
| You decide | Clean MD3 empty state keeping visual calm | |

**User's choice:** Tonal M3 empty card with quick actions ("Add Item" + "Scan Barcode").

### Question 6: URL Deep Linking
| Option | Description | Selected |
|--------|-------------|----------|
| Route parameter with fallback (/lists and /lists/:id) | Deep linkable, supports browser back/forward, and /lists automatically redirects to the active list ID | |
| Flat route with query parameter (/lists?id=...) | Keeps base route uniform and updates query params on switch | |
| Single /lists route | Entirely signal-driven without URL changes | |
| You decide | Choose the best pattern for PWA offline caching and navigation | ✓ |

**User's choice:** You decide (Agent discretion: /lists route with optional parameter /lists/:id and fallback redirect, enabling deep linking while supporting offline PWA cache).

### Question 7: Item Source Attribution
| Option | Description | Selected |
|--------|-------------|----------|
| Subtle source badges for deals/recipes only | Displays small tonal chip/icon if from meal plan (restaurant) or deal sale, keeping manual items clean and uncluttered | ✓ |
| Full attribution chips | Show both source icon and contributor name ("by Alice") on every list item row | |
| Minimal text note only | Append "(from Chili recipe)" or "(from Metro deal)" in the secondary line of mat-list-item | |
| You decide | Balance household collaboration context with visual minimalism | |

**User's choice:** Subtle source badges for deals/recipes only.

### Question 8: Archived Lists Location
| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated "Archived Lists" sheet/dialog | "View archived lists" action inside switcher opens a sheet/dialog with Restore and Delete actions | |
| Expandable section at bottom of list switcher | Accordion panel labeled "Archived (N)" directly inside the list switcher sheet | ✓ |
| You decide | Choose the cleanest MD3 secondary management pattern | |

**User's choice:** Expandable section at bottom of list switcher.

---

## Store Grouping & Check-off Behavior

### Question 1: Store Group Structure
| Option | Description | Selected |
|--------|-------------|----------|
| Collapsible accordion panels (mat-expansion-panel) | Each store group is an expansion panel (default open) displaying store name, item count chip, and computed subtotal; users can collapse finished stores | ✓ |
| Flat continuous list with sticky section headers | Continuous mat-list with store header dividers and subtotal badges | |
| You decide | Pick the pattern best suited for in-store one-handed mobile shopping | |

**User's choice:** Collapsible accordion panels (mat-expansion-panel).

### Question 2: Checked-off Items Behavior
| Option | Description | Selected |
|--------|-------------|----------|
| Global collapsed "Bought" panel at the bottom | Tapping checkbox immediately moves item to a bottom "Bought (N)" accordion panel with an instant MatSnackBar Undo toast | |
| In-place strikethrough and dimming | Item stays in place with strike-through and 50% opacity; moves to bottom only when user taps "Clear/archive bought" | ✓ |
| Per-store completed sub-group | Each store expansion panel has its own "Bought" subsection at the bottom of that store | |
| You decide | Select the clearest workflow for in-aisle grocery shopping | |

**User's choice:** In-place strikethrough and dimming (with Undo toast).

### Question 3: "Anywhere" Store Positioning
| Option | Description | Selected |
|--------|-------------|----------|
| Pinned at the bottom of store groups | "Anywhere" appears as the final expansion panel with a store icon, keeping store-specific shopping focused first | ✓ |
| Positioned at the top | "Anywhere / General" appears first before store-specific panels | |
| You decide | Align with backend sorting specification (merchantId null sorts last) | |

**User's choice:** Pinned at the bottom of store groups.

### Question 4: Item Sorting / Ordering
| Option | Description | Selected |
|--------|-------------|----------|
| Automatic order added with alphabetical sort toggle | Defaults to chronological order with a header sort icon button | |
| CDK drag-and-drop manual ordering | Users can drag items to match their personal supermarket aisle route | ✓ |
| You decide | Choose the most touch-friendly pattern for mobile usage | |

**User's choice:** CDK drag-and-drop manual ordering.

---

## Add/Edit Item Sheet Ergonomics

### Question 1: Add Item Trigger
| Option | Description | Selected |
|--------|-------------|----------|
| Primary FAB + in-panel quick add button | Bottom-right FAB opens modal with store selector; each store expansion panel header/footer also has a "+ Add" button | |
| Primary FAB only | Single floating action button at bottom-right opens the Add Item modal with store defaulting to Anywhere or active store | ✓ |
| Top bar button + in-panel buttons | No FAB on Lists screen; action is in top bar and inside store panels | |
| You decide | Pick the pattern most ergonomic for fast entry | |

**User's choice:** Primary FAB only.

### Question 2: Form Layout & Fields
| Option | Description | Selected |
|--------|-------------|----------|
| Streamlined single-screen form with barcode suffix | Item name field (with qr_code_scanner suffix button), Quantity + Unit row, Store selector, collapsible "Price & Notes" section | |
| Minimalist two-field form | Item Name and Store only; Quantity, Price, and Notes tucked into a "More options" disclosure | ✓ |
| Full detailed form | All fields (Name, Quantity, Unit, Store, Price, Notes, Barcode) visible without accordion | |
| You decide | Balance rapid entry with field completeness | |

**User's choice:** Minimalist two-field form (for sub-3-second item additions).

### Question 3: Store Selector Presentation
| Option | Description | Selected |
|--------|-------------|----------|
| Tonal Store Choice Chips (mat-chip-set) | Single-tap chips for household favorite stores (e.g., Metro, Costco, IGA) + "Anywhere", plus a "+ Other store" option | ✓ |
| Standard M3 Select Dropdown (mat-select) | Clean floating-label dropdown menu listing favorite stores and Anywhere | |
| Store Autocomplete Input (mat-autocomplete) | Text field offering store suggestions as you type, allowing any store name | |
| You decide | Implement the most ergonomic store picker for touch screens | |

**User's choice:** Tonal Store Choice Chips (mat-chip-set).

### Question 4: Form Submission Pacing
| Option | Description | Selected |
|--------|-------------|----------|
| "Save" (closes) + "Add Another" secondary button | Enter or "Save" adds and closes modal; tapping "Add Another" adds item, clears name input, keeps focus for next item | |
| Always close on save | Every save closes modal immediately with an Undo snackbar toast | ✓ |
| Continuous add mode toggle | A "Keep open" switch inside the header keeps the sheet open until user taps Close/Done | |
| You decide | Implement the most fluid item entry pattern | |

**User's choice:** Always close on save.

---

## Barcode Scanner HUD & Scanning Modes

### Question 1: Scanner Entry Points
| Option | Description | Selected |
|--------|-------------|----------|
| Top Bar scanner icon button + empty state action | qr_code_scanner icon in the top toolbar for 1-tap scanning, plus prominent button in empty list card | ✓ |
| Split FAB or speed dial | FAB menu option for "Scan barcode" alongside "Add item manually" | |
| Inside Add Item sheet only | Camera button located exclusively inside the Add Item modal | |
| You decide | Select the quickest path for pantry and in-store barcode scanning | |

**User's choice:** Top Bar scanner icon button + empty state action.

### Question 2: HUD Scanning Modes
| Option | Description | Selected |
|--------|-------------|----------|
| M3 Segmented Button (Add to list \| Mark bought) | Segmented button in the HUD footer/header toggling between adding items to list and scanning items in cart to mark them bought | ✓ |
| Scan-to-add with auto-match checkoff | Single scanning mode: if barcode matches an unbought item on the active list, it checks it off; otherwise adds it as a new item | |
| Scan-to-add only | Scanner strictly adds new items; in-store check-off is performed using checkboxes | |
| You decide | Follow the established v3.0 dark-HUD scanning pattern | |

**User's choice:** M3 Segmented Button (Add to list | Mark bought).

### Question 3: Barcode Detection Event
| Option | Description | Selected |
|--------|-------------|----------|
| Instant auto-add with continuous scanning HUD pill | Plays chime, queries Open Food Facts, adds to active list with store=Anywhere, displays a transient HUD pill ("Added: Cheerios"), keeps camera live | |
| In-HUD confirmation sheet | Camera pauses and displays a mini M3 card with product name/photo, store chip, and "Add to list" confirm button | ✓ |
| Close HUD and open Add Item sheet | Closes scanner and pre-fills Add Item sheet with product name and barcode for manual review | |
| You decide | Balance pantry scanning speed with data accuracy | |

**User's choice:** In-HUD confirmation sheet.

### Question 4: Misses & Camera Fallbacks
| Option | Description | Selected |
|--------|-------------|----------|
| In-HUD inline item name input + manual keypad tab | If Open Food Facts has no match, mini sheet displays "Unknown product — Enter name" with input field; HUD also includes a "Type code" keypad tab | ✓ |
| Close scanner and open Add Item sheet | Closes scanner modal and opens the standard Add Item sheet with the scanned barcode pre-filled in notes | |
| Show error toast and retry | Shows a toast "Product not found" and resumes camera scanner immediately | |
| You decide | Ensure smooth fallback for unindexed items and missing camera permissions | |

**User's choice:** In-HUD inline item name input + manual keypad tab.

---

## the agent's Discretion
- D-04: Route parameter `/lists/:id` with `/lists` automatic redirect to active list.

## Deferred Ideas
None — discussion stayed strictly within the boundaries of Phase 25.