# Phase 27: Meals, Bills, Chores & Household Settings - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-27
**Phase:** 27-Meals, Bills, Chores & Household Settings
**Areas discussed:** Meal Planner Structure & Placement Flow, Bills & Subscriptions Hierarchy, Chores Rotation & Ergonomics, Household Settings & Push Notifications

---

## Meal Planner Structure & Placement Flow

### Q1: How should the 7-day weekly meal planner layout adapt across mobile and desktop viewports?

| Option | Description | Selected |
|--------|-------------|----------|
| Responsive Dual Mode | Vertical 7-day agenda on mobile (<840px) with day-jump chips, switching to 7-column card board on desktop (>=840px) (mirrors Phase 20 layout) | ✓ |
| Horizontal Tabbed Days | mat-tab-group with Mon–Sun tabs showing one day at a time across all screen sizes | |
| Vertical Accordion Days | Single scrollable view with collapsible mat-expansion-panel for each day of the week | |
| You decide | Agent discretion | |

**User's choice:** Responsive Dual Mode — Vertical 7-day agenda on mobile (<840px) with day-jump chips, switching to 7-column card board on desktop (>=840px) (mirrors Phase 20 layout)
**Notes:** Reuses the proven Phase 20 responsive layout pattern for small and large screens.

### Q2: When a user taps an empty slot to place a meal, how should the meal placement interface be structured?

| Option | Description | Selected |
|--------|-------------|----------|
| Tabbed Placement Modal | MatBottomSheet on mobile / MatDialog on desktop with two tabs: "Quick Food" (8 suggestion chips + custom item input) and "Recipes" (searchable recipes with readiness % badges) | ✓ |
| Unified Predictive Search | Single search bar with recent recipe suggestions and a "Save as custom item" fallback if no recipe matches | |
| Direct Split Actions | Slot displays separate "+ Quick Item" and "+ Recipe" buttons opening focused sheets | |
| You decide | Agent discretion | |

**User's choice:** Tabbed Placement Modal — MatBottomSheet on mobile / MatDialog on desktop with two tabs: "Quick Food" (8 suggestion chips + custom item input) and "Recipes" (searchable recipes with readiness % badges)
**Notes:** Provides fast 1-tap placement for leftovers/custom items or selecting a saved recipe.

### Q3: Where should the Recipe Library (browsing, searching, and creating recipes) live in relation to the Meal Planner?

| Option | Description | Selected |
|--------|-------------|----------|
| Primary Tabs on /meals | "Planner" and "Recipes" primary tabs (mat-tab-group / mat-tab-nav-bar mirroring the /deals pattern from Phase 26 D-01) | ✓ |
| Dedicated /recipes Route | Separate route and nav item for the full recipe catalog, keeping /meals strictly for the 7-day schedule | |
| Side/Bottom Drawer on Planner | "Browse Recipes" button opens a side-sheet or bottom drawer overlay without leaving the planner | |
| You decide | Agent discretion | |

**User's choice:** Primary Tabs on /meals — "Planner" and "Recipes" primary tabs (mat-tab-group / mat-tab-nav-bar mirroring the /deals pattern from Phase 26 D-01)
**Notes:** Keeps navigation clean and consistent with the Deals primary tabs pattern.

### Q4: How should users trigger exporting missing recipe/meal ingredients into household shopping lists?

| Option | Description | Selected |
|--------|-------------|----------|
| Dual Export Triggers | Header button "Add Week to List" for full-week aggregation, plus an "Add to List" action inside each planned meal / recipe detail (opens list picker if multi-list, with Undo snackbar) | ✓ |
| Bulk Week Only | A single prominent "Export Week to Shopping List" action in the planner header to keep meal cards clean | |
| Multi-Select Slot Mode | A "Select meals" mode with checkboxes on slots to batch-add specific days/meals to the list | |
| You decide | Agent discretion | |

**User's choice:** Dual Export Triggers — Header button "Add Week to List" for full-week aggregation, plus an "Add to List" action inside each planned meal / recipe detail (opens list picker if multi-list, with Undo snackbar)
**Notes:** Supports both full-week meal prep shopping and single-meal shopping list additions.

---

## Bills & Subscriptions Hierarchy

### Q1: How should household bills and recurring subscriptions be organized and presented on the Bills screen?

| Option | Description | Selected |
|--------|-------------|----------|
| Spend Summary Hero Card + Grouped Sections | Tonal summary card showing monthly recurring total and upcoming due, followed by sections for Overdue (error badge), Upcoming, and Active Subscriptions | ✓ |
| Primary Tabs: Bills vs Subscriptions | mat-tab-group separating one-time/variable utility bills from recurring digital/service subscriptions | |
| Unified Sortable Table | mat-table with sortable columns for Due Date, Category, Amount, and Autopay status | |
| You decide | Agent discretion | |

**User's choice:** Spend Summary Hero Card + Grouped Sections — Tonal summary card showing monthly recurring total and upcoming due, followed by sections for Overdue (error badge), Upcoming, and Active Subscriptions
**Notes:** Clear financial overview with priority on overdue and upcoming obligations.

### Q2: When a user pays an upcoming or overdue bill, how should recording the payment work?

| Option | Description | Selected |
|--------|-------------|----------|
| 1-Tap Mark Paid with Undo Toast | Direct button on row immediately logs full payment for current occurrence and advances due date, with instant MatSnackBar Undo toast (mirrors list item check-off) | ✓ |
| Confirmation Sheet/Dialog | Tapping "Pay" always opens MatBottomSheet (<600px) / MatDialog (>=600px) to confirm paid date and amount before submitting | |
| Inline Expandable Payment Drawer | Tapping "Pay" expands the row downward to reveal date and amount inputs with "Submit Payment" | |
| You decide | Agent discretion | |

**User's choice:** 1-Tap Mark Paid with Undo Toast — Direct button on row immediately logs full payment for current occurrence and advances due date, with instant MatSnackBar Undo toast (mirrors list item check-off)
**Notes:** Immediate feedback with undo safety net matching shopping lists.

### Q3: How should detailed bill information and past payment history be displayed?

| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated Route /bills/:id | Deep-linkable route with TopBar back button showing bill overview, edit/delete actions, and past payment history list (newest first) | ✓ (Discretion) |
| Responsive Detail Sheet/Dialog | MatBottomSheet (<600px) / MatDialog (>=600px) overlay displaying past payments and quick edit button | |
| Inline Accordion on Row | Expandable mat-expansion-panel showing recent payment history directly inside the main list | |
| You decide | Agent discretion | ✓ (Chosen) |

**User's choice:** You decide
**Notes:** Agent resolved to Dedicated Route `/bills/:id` for full payment history inspection and deep linking without crowding dialogs.

### Q4: How should the Add/Edit Bill form be presented across viewports?

| Option | Description | Selected |
|--------|-------------|----------|
| Responsive Dialog | MatDialog (full-screen on mobile <600px with top app bar; centered 560px surface card on desktop >=600px) with currency-prefixed field, recurrence dropdown, and mat-slide-toggle switches | ✓ (Discretion) |
| Full-Page Route | Dedicated /bills/new and /bills/:id/edit routes with TopBar back button and bottom save action | |
| Slide-Over Side Panel | Desktop drawer sliding in from the right edge, bottom sheet on mobile | |
| You decide | Agent discretion | ✓ (Chosen) |

**User's choice:** You decide
**Notes:** Agent resolved to Responsive Dialog (`MatDialog`: full-screen on mobile, centered 560px on desktop) maintaining consistency with lists and deals modals.

---

## Chores Rotation & Ergonomics

### Q1: How should household chores be grouped and displayed on the Chores screen?

| Option | Description | Selected |
|--------|-------------|----------|
| Time-Grouped List with Collapsible Completed | Sections for Overdue (error badge), Today, This Week, and Later, with an expandable "Completed" section at the bottom (matching Shopping Lists "Bought" pattern) | ✓ |
| Flat List with Filter Chips | Single scrollable list with top filter chips ("All", "Mine", "Overdue", "Today", "Completed") | |
| Kanban / Board View | Columns for "To Do", "In Progress", and "Done" | |
| You decide | Agent discretion | |

**User's choice:** Time-Grouped List with Collapsible Completed — Sections for Overdue (error badge), Today, This Week, and Later, with an expandable "Completed" section at the bottom (matching Shopping Lists "Bought" pattern)
**Notes:** Reuses the established time grouping and collapsible completed pattern.

### Q2: How should marking a chore complete and advancing the rotation turn behave?

| Option | Description | Selected |
|--------|-------------|----------|
| Checkbox Check-off with Next-Assignee Undo Toast | Tapping checkbox immediately completes chore, advances turn to next member, and fires MatSnackBar: "Completed [Chore]. Next up: [Member]" with Undo action | ✓ |
| Explicit "Done" Button on Row | Dedicated filled tonal button per row to prevent accidental taps, triggering next-assignee snackbar | |
| Slide-to-Complete Gesture | Swipe row right to complete, with haptic feedback and next turn announcement | |
| You decide | Agent discretion | |

**User's choice:** Checkbox Check-off with Next-Assignee Undo Toast — Tapping checkbox immediately completes chore, advances turn to next member, and fires MatSnackBar: "Completed [Chore]. Next up: [Member]" with Undo action
**Notes:** Clear feedback on who is up next with 1-tap undo safety net.

### Q3: How should household members be reordered within a chore's rotation?

| Option | Description | Selected |
|--------|-------------|----------|
| CDK Drag & Drop in Chore Form/Detail | Member list inside Chore Form / Detail with cdkDropList, drag_indicator handles, and live indicator showing whose turn is next | ✓ |
| Direct Assignee Chip Quick Sheet | Tapping the assignee chip on the chore list row opens a quick MatBottomSheet with drag reordering without opening the full edit form | |
| Up/Down Arrow Buttons | Non-drag list with arrow buttons to shift member positions up and down (simpler on touch) | |
| You decide | Agent discretion | |

**User's choice:** CDK Drag & Drop in Chore Form/Detail — Member list inside Chore Form / Detail with cdkDropList, drag_indicator handles, and live indicator showing whose turn is next
**Notes:** Direct, accessible drag-and-drop powered by `@angular/cdk/drag-drop` fulfilling requirement CORE-03.

### Q4: Where and how should one-off household Errands be integrated alongside recurring Chores?

| Option | Description | Selected |
|--------|-------------|----------|
| Primary Tabs: Chores vs Errands | mat-tab-group on the Chores view ("Recurring Chores" and "Errands") matching the Primary Tabs pattern used across Deals and Meals | ✓ |
| Collapsible Errands Accordion | Errands housed in an expandable mat-expansion-panel section underneath the recurring chores list | |
| Dedicated /errands Route | Fully separate route and destination in navigation | |
| You decide | Agent discretion | |

**User's choice:** Primary Tabs: Chores vs Errands — mat-tab-group on the Chores view ("Recurring Chores" and "Errands") matching the Primary Tabs pattern used across Deals and Meals
**Notes:** Preserves the Primary Tabs design pattern across feature views.

---

## Household Settings & Push Notifications

### Q1: How should navigation and routing be structured across Bills, Chores, Hub, and Household Settings?

| Option | Description | Selected |
|--------|-------------|----------|
| Clean Deep-Link Routes with /hub Launcher | /hub provides a calm card hub for household domains, while direct routes /bills, /chores, and /settings allow bookmarks and deep linking | ✓ |
| Nested /hub Sub-routes | All household utilities strictly nested under /hub with persistent Hub chrome | |
| Add Direct Navigation Bar items | Replace Hub in the bottom bar / rail with separate direct tabs for Bills and Chores | |
| You decide | Agent discretion | |

**User's choice:** Clean Deep-Link Routes (/bills, /chores, /settings) with /hub Launcher — /hub provides a calm card hub for household domains, while direct routes /bills, /chores, and /settings allow bookmarks and deep linking
**Notes:** Clean URLs and deep linking with a centralized launcher hub.

### Q2: How should Web Push notification preferences and device permissions be presented in Household Settings?

| Option | Description | Selected |
|--------|-------------|----------|
| Device Status Banner + Categorized Toggle List | Top banner showing device push permission status and test notification trigger, followed by domain-grouped mat-list rows with mat-slide-toggle switches | ✓ |
| Flat Switch List Card | Single unified surface card listing all 7 notification preferences in a flat list with mat-slide-toggle switches | |
| Dialog Notification Sheet | Dedicated "Push Preferences" button that opens a bottom sheet or dialog to configure notification toggles | |
| You decide | Agent discretion | |

**User's choice:** Device Status Banner + Categorized Toggle List — Top banner showing device push permission status and test notification trigger, followed by domain-grouped mat-list rows with mat-slide-toggle switches
**Notes:** Clear device permission diagnostics and granular toggles for all 7 event types fulfilling requirement CORE-04.

### Q3: How should household members and member invitation workflows be presented in Settings?

| Option | Description | Selected |
|--------|-------------|----------|
| Member Roster Card + Invite Modal with 1-Tap Copy | Surface card showing member list with role chips, plus an "Invite Member" button opening a sheet/dialog with shareable link, 8-char code, and instant copy button | ✓ |
| Permanent Inline Invite Card | Always-visible card showing an active invite link and 8-character code with one-tap copy button | |
| Member Management Table | Detailed mat-table with columns for Member Name, Role, Joined Date, and action menu to generate invites or remove members | |
| You decide | Agent discretion | |

**User's choice:** Member Roster Card + Invite Modal with 1-Tap Copy — Surface card showing member list with role chips, plus an "Invite Member" button opening a sheet/dialog with shareable link, 8-char code, and instant copy button
**Notes:** Clean roster presentation with quick copy modal fulfilling requirement CORE-04.

### Q4: How should Household Settings sections (Profile, Favorite Stores, Notifications, Members, Danger Zone) be structured on the page?

| Option | Description | Selected |
|--------|-------------|----------|
| Categorized Surface Cards | Distinct outlined cards for Household Profile, Favorite Stores (chips), Notifications, Members, and Danger Zone (red accent with explicit confirm dialog) (mirrors Phase 20 layout) | ✓ |
| Tabbed Settings Hub | mat-tab-group dividing Settings into "General Profile", "Notifications", "Members & Invites", and "Danger Zone" tabs | |
| Sub-Page Navigation | List of setting categories leading to dedicated sub-routes (/settings/profile, /settings/notifications, /settings/members) | |
| You decide | Agent discretion | |

**User's choice:** Categorized Surface Cards — Distinct outlined cards for Household Profile, Favorite Stores (chips), Notifications, Members, and Danger Zone (red accent with explicit confirm dialog) (mirrors Phase 20 layout)
**Notes:** Follows standard MD3 surface card grouping and protects sensitive actions with a clear danger zone.

---

## the agent's Discretion

- **D-07:** Dedicated route `/bills/:id` chosen for full payment history and deep linking, keeping the primary bills screen fast and responsive.
- **D-08:** Responsive Dialog (`MatDialog`: full-screen on mobile, centered 560px on desktop) chosen for Add/Edit Bill form, maintaining design system consistency with lists and deals modals.

## Deferred Ideas

None — discussion stayed within phase scope.
