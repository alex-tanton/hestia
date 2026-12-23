# Phase 27: Meals, Bills, Chores & Household Settings - Context

**Gathered:** 2026-11-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Build the remaining core household management screens in Angular 19 and Angular Material 3:
1. 7-day meal planner board, recipe browsing and matching, and quick custom meal placement with suggestion chips (`CORE-01`)
2. Scheduled bills list with recurrence frequency, autopay indicators, and payment recording (`CORE-02`)
3. Household chores list with current assignee chips, rotation drag-and-drop reordering, and completion toggle (`CORE-03`)
4. Household settings with Web Push notification preferences toggles (`mat-slide-toggle`) and member invite links (`CORE-04`)
</domain>

<decisions>
## Implementation Decisions

### Visual Confirmation Gate
- **D-00:** Visual Confirmation Gate: Display all visual elements and theming to user for confirmation before committing visual assets. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets (carried forward from Phase 22, 23, 24, 25, 26).

### Meal Planner Structure & Placement Flow
- **D-01:** Responsive dual mode weekly planner: Vertical 7-day card agenda on mobile viewports (<840px) with day-jump chips, switching to a 7-column card board grid on desktop/expanded viewports (>=840px), mirroring the Phase 20 ergonomic layout. — **Reversibility:** costly — Fundamental layout and responsive breakpoints for the meal planner schedule.
- **D-02:** Tabbed meal placement modal: Tapping an empty slot opens `MatBottomSheet` on mobile (<600px) and `MatDialog` on desktop (>=600px) with two primary tabs: "Quick Food" (8 suggestion chips e.g. Leftovers, Takeout, plus custom item input per Phase 15 MEAL-01) and "Recipes" (searchable recipe list with computed readiness score % badges). — **Reversibility:** costly — Core meal creation and slot placement UX contract.
- **D-03:** Primary tabs sub-navigation on `/meals`: The `/meals` route presents two primary tabs ("Planner" and "Recipes") via `mat-tab-group` / `mat-tab-nav-bar` with scroll position reset, maintaining consistency with `/deals` (Phase 26 D-01). — **Reversibility:** costly — Router structure and recipe browsing entry point.
- **D-04:** Dual grocery list export triggers: Planner header features an "Add Week to List" button for full 7-day ingredient aggregation (`weekAddToListRequestSchema`), plus an individual "Add to List" action inside each planned meal slot / recipe detail sheet, opening a list picker when multiple household lists exist, accompanied by an instant Undo `MatSnackBar` toast. — **Reversibility:** costly — Cross-feature integration between meal planning and shopping lists.

### Bills & Subscriptions Hierarchy
- **D-05:** Spend summary hero card + grouped sections: Bills screen presents an elevated tonal summary card at the top displaying monthly recurring spend and upcoming total due, followed by grouped `mat-list` sections for "Overdue" (error container badge), "Upcoming / Due Soon", and "Active Subscriptions" (with recurring renewal cycles). — **Reversibility:** costly — Bills layout hierarchy and financial overview presentation.
- **D-06:** 1-Tap "Mark Paid" with instant Undo toast: Each upcoming or overdue bill row features a direct "Mark Paid" action button that immediately logs full payment for the current occurrence, advances the bill's due date to the next cycle, and triggers a single-slot `MatSnackBar` with "Undo" action (mirroring Shopping Lists item check-off Phase 25 D-09). A secondary menu item allows recording partial or custom payment amounts. — **Reversibility:** costly — Core payment mutation lifecycle and instant feedback contract.
- **D-07:** Dedicated route `/bills/:id` for history & details: Deep-linkable `/bills/:id` route with TopBar back button displays bill overview cards, edit/delete actions, and a full chronological payment history list (`mat-list` with `check_circle` status and amounts, newest first). — **Reversibility:** reversible — Component routing and deep-linking structure (agent's discretion).
- **D-08:** Responsive add/edit bill dialog: `MatDialog` (full-screen modal on mobile <600px with top-bar Save/Close; centered 560px surface card on desktop >=600px) with segmented button for "Bill" vs "Subscription", currency prefix `$`, recurrence dropdown, and M3 `mat-slide-toggle` switches. — **Reversibility:** costly — Form layout and validation container (agent's discretion).

### Chores Rotation & Ergonomics
- **D-09:** Time-grouped chores list with collapsible completed section: Chores are grouped into sections for "Overdue" (error container badge), "Today", "This Week", and "Later", with an expandable/collapsible `mat-expansion-panel` labeled "Completed (N)" at the bottom of the view (matching Shopping Lists "Bought" pattern). — **Reversibility:** costly — Task grouping structure and completion states.
- **D-10:** Checkbox check-off with next-assignee Undo toast: Tapping a chore's checkbox immediately marks it completed, advances the turn to the next member in the rotation, and displays a single-slot `MatSnackBar` toast: "Completed [Chore]. Next up: [Member Name]" with an "Undo" action button. — **Reversibility:** costly — Chore rotation mutation lifecycle and team awareness feedback.
- **D-11:** CDK drag & drop rotation editor: In the Chore Form / Detail screen, rotation members are managed in an accessible `cdkDropList` with `drag_indicator` handles, allowing touch/mouse drag-and-drop reordering with a live indicator showing who holds the current turn and who is up next. — **Reversibility:** costly — Rotation reordering interface per CORE-03.
- **D-12:** Primary tabs for recurring chores vs errands: The Chores view features `mat-tab-group` primary tabs ("Recurring Chores" and "Errands") matching the Primary Tabs design pattern established across Deals and Meals. — **Reversibility:** costly — Navigation integration of one-off errands alongside recurring chore routines.

### Household Settings & Push Notifications
- **D-13:** Clean deep-link routes with `/hub` launcher: `/hub` acts as the primary household launcher card grid to `/bills`, `/chores`, and `/settings`, while direct routes (`/bills`, `/chores`, `/settings`) support bookmarking and deep linking. — **Reversibility:** costly — Top-level routing hierarchy and hub navigation contract.
- **D-14:** Device status banner + categorized push toggle list: Top elevated banner shows browser Web Push permission status ("Push active on this device" with a "Send test notification" button), followed by domain-grouped `mat-list` rows with M3 `mat-slide-toggle` switches for the 7 notification preference types (`bill_due`, `chore_due`, `chore_rotation`, `list_activity`, `meal_reminder`, `weekly_meal_nudge`, `flyer_refresh`). — **Reversibility:** costly — Notification preference configuration and VAPID push alignment per CORE-04.
- **D-15:** Member roster card + invite modal with 1-tap copy: "Household Members" card displays active members with role chips (`Admin`, `Member`) and joined dates. An "Invite Member" button opens `MatBottomSheet` (<600px) / `MatDialog` (>=600px) generating an invite link & 8-character code with 1-tap `content_copy` button and instant snackbar confirmation. — **Reversibility:** costly — Household member invitation workflow per CORE-04.
- **D-16:** Categorized surface cards with red accent danger zone: `/settings` uses distinct outlined surface cards: "Household Profile" (name, postal code, timezone with Save), "Favorite Stores" (interactive store chips + picker), "Push Notifications", "Members & Invites", and a bottom "Danger Zone" card (red error-container accent with explicit confirmation dialog for leaving or deleting the household). — **Reversibility:** costly — Settings screen layout and sensitive action protection.

### the agent's Discretion
- **D-07:** Dedicated route `/bills/:id` chosen for full payment history and deep linking, keeping the primary bills screen fast and responsive.
- **D-08:** Responsive Dialog (`MatDialog`: full-screen on mobile, centered 560px on desktop) chosen for Add/Edit Bill form, maintaining design system consistency with lists and deals.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture & Design
- `.planning/research/ARCHITECTURE.md` — Component structure, Signals data flow, and CDK BreakpointObserver strategy
- `.planning/research/FEATURES.md` — Sections 6–9: Meals, Bills, Chores, Settings component specifications
- `.planning/research/PITFALLS.md` — Zero bespoke CSS, no `::ng-deep`, responsive BreakpointObserver patterns

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — Requirements CORE-01, CORE-02, CORE-03, CORE-04
- `.planning/PROJECT.md` — Flexible meal planning, bills/subscriptions recurrence, chore rotations, Web Push notifications
- `.planning/ROADMAP.md` — Phase 27 goals, dependencies, and success criteria
- `.planning/milestones/v3.0-ROADMAP.md` — Phase 20 reference implementation patterns (Meals, Bills, Chores, Settings)

### Data Contracts & Schemas
- `packages/shared/src/api/meal-plan.ts` — `MealPlanEntry`, `MealType`, `createMealPlanEntryRequestSchema`, `addToListRequestSchema`, `weekAddToListRequestSchema`
- `packages/shared/src/api/recipes.ts` — `Recipe`, `RecipeDetail`, `RecipeIngredient`, `RecipeReadiness`, `ReadinessBucket`
- `packages/shared/src/api/bills.ts` — `Bill`, `BillDetail`, `BillPayment`, `createBillRequestSchema`, `billVisibilitySchema`
- `packages/shared/src/api/chores.ts` — `Chore`, `ChoreDetail`, `ChoreCompletion`, `ChoreAssignment`, `createChoreRequestSchema`, `rotationOrderSchema`
- `packages/shared/src/api/errands.ts` — `Errand`, `createErrandRequestSchema`
- `packages/shared/src/api/notifications.ts` — `notificationTypes`, `notificationPreferenceSchema`, `updateNotificationPreferenceRequestSchema`, `pushSubscriptionRequestSchema`
- `packages/shared/src/api/households.ts` — `Household`, `Member`, `updateHouseholdRequestSchema`
- `packages/shared/src/api/invites.ts` — `Invite`, `CreatedInvite`, `createdInviteSchema`

### Prior Phase Decisions
- `.planning/phases/26-grocery-deals-flyers/26-CONTEXT.md` — Primary tabs pattern (D-01), discount styling, one-tap add
- `.planning/phases/25-shopping-lists-barcode-scanner/25-CONTEXT.md` — Store grouping accordion (D-08), in-place strikethrough check-off (D-09), CDK Drag and Drop (D-11), persistent Undo snackbar (D-09)
- `.planning/phases/24-authentication-onboarding-dashboard/24-CONTEXT.md` — Favorite store choice chips, FAB quick actions, in-card mutations
- `.planning/phases/23-core-services-auth-adaptive-shell/23-CONTEXT.md` — Responsive bottom sheet/dialog pattern (D-03), single-`<h1>` rule (D-10), FIFO snackbar with Undo (D-16)
- `.planning/phases/22-angular-19-material-design-3-foundation/22-CONTEXT.md` — Material 3 Warm Terracotta theming, inline SVGs, TanStack Query persistence
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `apps/web/src/app/core/api/api-client.service.ts`: Singleton Fastify API client wrapping typed endpoints for meal plans, recipes, bills, chores, errands, notifications, and households.
- `apps/web/src/app/core/feedback/snackbar.service.ts`: Single-slot persistent FIFO snackbar service supporting Undo action triggers.
- `apps/web/src/app/core/household/active-household.service.ts`: Active household signal, switcher integration, and query cache partitioning.
- `apps/web/src/app/core/icons/icon-registry.ts`: Material Symbols Rounded inline SVGs (including `restaurant`, `cleaning_services`, `receipt_long`, `settings`, `drag_indicator`, `content_copy`, `tune`, `check`, `undo`, `delete`, `edit`, `schedule`, `sort`, `group`, `notifications`, `sync`, `flash_on`, `person`).
- `apps/web/src/app/core/offline/offline-queue.service.ts`: Offline mutation queue for reliable background syncing.
- `apps/web/src/app/shell/navigation/nav-destinations.ts`: Hub (`cleaning_services`) destination and Settings destination.

### Established Patterns
- Angular 19 standalone components with `ChangeDetectionStrategy.OnPush`.
- Angular CDK `BreakpointObserver` (`(max-width: 599.98px)` for mobile vs `(min-width: 600px)` for desktop/rail; `<840px` for planner agenda vs `>=840px` for 7-column calendar board).
- Zero bespoke CSS and zero `::ng-deep`: layout exclusively via Angular Material 3 and CDK primitives.
- Single `<h1>` in TopBar; inner view headings demoted to `<h2>` or lower.
- TanStack Angular Query with Angular Signals (`injectQuery()`, `injectMutation()`).

### Integration Points
- `apps/web/src/app/app.routes.ts`: Update routes for `/meals`, `/bills`, `/bills/:id`, `/chores`, `/hub`, and `/settings`.
- `apps/web/src/app/features/hub/hub.component.ts`: Update launcher cards to route to `/bills`, `/chores`, `/meals`, and `/settings`.
- `apps/web/src/app/features/dashboard/dashboard.component.ts`: Summary cards (today's meals, urgent chores, upcoming bills) link to the new feature views.
</code_context>

<specifics>
## Specific Ideas
- The 7-day meal planner adapts seamlessly between small smartphone screens (vertical agenda with quick day-jump chips) and desktop monitors (clean 7-column calendar board grid).
- Chores rotation reordering gives clear visual feedback on whose turn is next using CDK Drag and Drop with `drag_indicator` handles.
- Marking bills paid and completing chores provides instant feedback via single-slot `MatSnackBar` with a working "Undo" button, maintaining the safety net established in Shopping Lists.
- Web Push notification preferences offer granular toggles for all 7 household event types, with clear device permission status and a test push notification button.
</specifics>

<deferred>
## Deferred Ideas
None — discussion stayed within phase scope.
</deferred>

---

*Phase: 27-Meals, Bills, Chores & Household Settings*
*Context gathered: 2026-11-27*
