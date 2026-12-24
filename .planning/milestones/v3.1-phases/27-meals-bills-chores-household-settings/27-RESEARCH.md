# Phase 27: Meals, Bills, Chores & Household Settings - Research

**Researched:** 2026-11-28
**Domain:** Angular 19, Material Design 3, TanStack Angular Query, CDK Breakpoints & Drag-Drop, Web Push Notifications
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-00:** Visual Confirmation Gate: Display all visual elements and theming to user for confirmation before committing visual assets. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets (carried forward from Phase 22, 23, 24, 25, 26).
- **D-01:** Responsive dual mode weekly planner: Vertical 7-day card agenda on mobile viewports (<840px) with day-jump chips, switching to a 7-column card board grid on desktop/expanded viewports (>=840px), mirroring the Phase 20 ergonomic layout. — **Reversibility:** costly — Fundamental layout and responsive breakpoints for the meal planner schedule.
- **D-02:** Tabbed meal placement modal: Tapping an empty slot opens `MatBottomSheet` on mobile (<600px) and `MatDialog` on desktop (>=600px) with two primary tabs: "Quick Food" (8 suggestion chips e.g. Leftovers, Takeout, plus custom item input per Phase 15 MEAL-01) and "Recipes" (searchable recipe list with computed readiness score % badges). — **Reversibility:** costly — Core meal creation and slot placement UX contract.
- **D-03:** Primary tabs sub-navigation on `/meals`: The `/meals` route presents two primary tabs ("Planner" and "Recipes") via `mat-tab-group` / `mat-tab-nav-bar` with scroll position reset, maintaining consistency with `/deals` (Phase 26 D-01). — **Reversibility:** costly — Router structure and recipe browsing entry point.
- **D-04:** Dual grocery list export triggers: Planner header features an "Add Week to List" button for full 7-day ingredient aggregation (`weekAddToListRequestSchema`), plus an individual "Add to List" action inside each planned meal slot / recipe detail sheet, opening a list picker when multiple household lists exist, accompanied by an instant Undo `MatSnackBar` toast. — **Reversibility:** costly — Cross-feature integration between meal planning and shopping lists.
- **D-05:** Spend summary hero card + grouped sections: Bills screen presents an elevated tonal summary card at the top displaying monthly recurring spend and upcoming total due, followed by grouped `mat-list` sections for "Overdue" (error container badge), "Upcoming / Due Soon", and "Active Subscriptions" (with recurring renewal cycles). — **Reversibility:** costly — Bills layout hierarchy and financial overview presentation.
- **D-06:** 1-Tap "Mark Paid" with instant Undo toast: Each upcoming or overdue bill row features a direct "Mark Paid" action button that immediately logs full payment for the current occurrence, advances the bill's due date to the next cycle, and triggers a single-slot `MatSnackBar` with "Undo" action (mirroring Shopping Lists item check-off Phase 25 D-09). A secondary menu item allows recording partial or custom payment amounts. — **Reversibility:** costly — Core payment mutation lifecycle and instant feedback contract.
- **D-07:** Dedicated route `/bills/:id` for history & details: Deep-linkable `/bills/:id` route with TopBar back button displays bill overview cards, edit/delete actions, and a full chronological payment history list (`mat-list` with `check_circle` status and amounts, newest first). — **Reversibility:** reversible — Component routing and deep-linking structure (agent's discretion).
- **D-08:** Responsive add/edit bill dialog: `MatDialog` (full-screen modal on mobile <600px with top-bar Save/Close; centered 560px surface card on desktop >=600px) with segmented button for "Bill" vs "Subscription", currency prefix `$`, recurrence dropdown, and M3 `mat-slide-toggle` switches. — **Reversibility:** costly — Form layout and validation container (agent's discretion).
- **D-09:** Time-grouped chores list with collapsible completed section: Chores are grouped into sections for "Overdue" (error container badge), "Today", "This Week", and "Later", with an expandable/collapsible `mat-expansion-panel` labeled "Completed (N)" at the bottom of the view (matching Shopping Lists "Bought" pattern). — **Reversibility:** costly — Task grouping structure and completion states.
- **D-10:** Checkbox check-off with next-assignee Undo toast: Tapping a chore's checkbox immediately marks it completed, advances the turn to the next member in the rotation, and displays a single-slot `MatSnackBar` toast: "Completed [Chore]. Next up: [Member Name]" with an "Undo" action button. — **Reversibility:** costly — Chore rotation mutation lifecycle and team awareness feedback.
- **D-11:** CDK drag & drop rotation editor: In the Chore Form / Detail screen, rotation members are managed in an accessible `cdkDropList` with `drag_indicator` handles, allowing touch/mouse drag-and-drop reordering with a live indicator showing who holds the current turn and who is up next. — **Reversibility:** costly — Rotation reordering interface per CORE-03.
- **D-12:** Primary tabs for recurring chores vs errands: The Chores view features `mat-tab-group` primary tabs ("Recurring Chores" and "Errands") matching the Primary Tabs design pattern established across Deals and Meals. — **Reversibility:** costly — Navigation integration of one-off errands alongside recurring chore routines.
- **D-13:** Clean deep-link routes with `/hub` launcher: `/hub` acts as the primary household launcher card grid to `/bills`, `/chores`, and `/settings`, while direct routes (`/bills`, `/chores`, `/settings`) support bookmarking and deep linking. — **Reversibility:** costly — Top-level routing hierarchy and hub navigation contract.
- **D-14:** Device status banner + categorized push toggle list: Top elevated banner shows browser Web Push permission status ("Push active on this device" with a "Send test notification" button), followed by domain-grouped `mat-list` rows with M3 `mat-slide-toggle` switches for the 7 notification preference types (`bill_due`, `chore_due`, `chore_rotation`, `list_activity`, `meal_reminder`, `weekly_meal_nudge`, `flyer_refresh`). — **Reversibility:** costly — Notification preference configuration and VAPID push alignment per CORE-04.
- **D-15:** Member roster card + invite modal with 1-tap copy: "Household Members" card displays active members with role chips (`Admin`, `Member`) and joined dates. An "Invite Member" button opens `MatBottomSheet` (<600px) / `MatDialog` (>=600px) generating an invite link & 8-character code with 1-tap `content_copy` button and instant snackbar confirmation. — **Reversibility:** costly — Household member invitation workflow per CORE-04.
- **D-16:** Categorized surface cards with red accent danger zone: `/settings` uses distinct outlined surface cards: "Household Profile" (name, postal code, timezone with Save), "Favorite Stores" (interactive store chips + picker), "Push Notifications", "Members & Invites", and a bottom "Danger Zone" card (red error-container accent with explicit confirmation dialog for leaving or deleting the household). — **Reversibility:** costly — Settings screen layout and sensitive action protection.

### the agent's Discretion

- **D-07:** Dedicated route `/bills/:id` chosen for full payment history and deep linking, keeping the primary bills screen fast and responsive.
- **D-08:** Responsive Dialog (`MatDialog`: full-screen on mobile, centered 560px on desktop) chosen for Add/Edit Bill form, maintaining design system consistency with lists and deals.

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CORE-01 | User can view a 7-day meal planner board, browse recipes in a card grid, and place custom meals onto slots with suggestion chips. | Supported by `apps/service/src/routes/meal-plan.ts` (`GET /api/households/:id/meal-plan?week=YYYY-MM-DD`, `POST /api/households/:id/meal-plan`), `apps/service/src/routes/recipes.ts`, responsive 7-day agenda/board (<840px vertical agenda, >=840px 7-column board), tabbed placement modal (`MatBottomSheet` <600px, `MatDialog` >=600px), and ingredient list export (`weekAddToListRequestSchema`). |
| CORE-02 | User can view scheduled bills with recurrence frequency, autopay indicators, and mark bills as paid. | Supported by `apps/service/src/routes/bills.ts` (`GET /api/households/:id/bills`, `POST /api/bills/:id/pay`), spend summary hero card (monthly spend and upcoming total due), 1-tap "Mark Paid" button with instant FIFO Undo toast (`DELETE /api/bills/:id/payments/:paymentId`), and dedicated `/bills/:id` payment history route. |
| CORE-03 | User can view household chores with current assignee chips, reorder members in the rotation, and mark chores complete. | Supported by `apps/service/src/routes/chores.ts` (`GET /api/households/:id/chores`, `POST /api/chores/:id/complete`), `errandRoutes`, `@angular/cdk/drag-drop` `cdkDropList` with `drag_indicator` handles in Add/Edit Chore dialog, instant checkbox check-off with next assignee Undo toast, and `currentTurn`/`nextTurn` server-computed badges. |
| CORE-04 | User can configure Web Push notification preferences with `mat-slide-toggle` and manage household member invites. | Supported by `apps/service/src/routes/users.ts` (`GET/PATCH /api/users/me/notification-preferences`, `POST/DELETE /api/users/me/push-subscriptions`), `householdRoutes` (`GET /api/households/:id/members`, `POST /api/households/:id/invites`), device push permission status banner, and 5 categorized surface cards in `/settings`. |
</phase_requirements>

---

## Summary

Phase 27 delivers the remaining core household management domains in Hestia: Meal Planning (`CORE-01`), Bills & Subscriptions (`CORE-02`), Chores & Rotations (`CORE-03`), and Household Settings & Web Push Notifications (`CORE-04`). All 4 pillars are implemented as Angular 19 standalone components using Google Material Design 3 (`@angular/material`), Angular CDK primitives (`BreakpointObserver`, `DragDropModule`), and TanStack Query with Angular Signals.

Architecturally, the application state is partitioned strictly by active household (`HOUSEHOLD_SCOPE`) to guarantee multi-tenant isolation. All mutations feature optimistic feedback paired with persistent single-slot `MatSnackBar` Undo toasts (matching the safety net established in Shopping Lists Phase 25). Deep links are supported across all domains (`/meals`, `/bills`, `/bills/:id`, `/chores`, `/settings`), coordinated from the `/hub` launcher grid.

**Primary recommendation:** Build 4 dedicated feature modules (`features/meals`, `features/bills`, `features/chores`, `features/settings`) alongside domain query services wrapping `ApiClientService` and typed Zod schemas. Enforce strict adherence to in-repo discrete values (`MealType`: `'breakfast' | 'dinner' | 'lunch'` — omitting `'snack'`), compute week boundaries strictly from Sunday anchor dates (`YYYY-MM-DD`), and scope notification preference updates appropriately (`householdId` required strictly for `'weekly_meal_nudge'`).

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 7-Day Meal Schedule & Slot Hydration | Browser / Client | API / Backend | Client queries `GET /api/households/:id/meal-plan?week=YYYY-MM-DD` and renders responsive dual-mode layout; backend validates Sunday anchor and enforces RLS isolation. |
| Recipe Matching & Readiness Calculation | API / Backend | Browser / Client | Backend computes ingredient bucket matches (`on_sale`, `in_pantry`, `to_buy`) in `recipe_readiness` table; client displays tonal tertiary percentage badges. |
| 1-Tap Bill Payment & Undo Lifecycle | Browser / Client | API / Backend | Client triggers `POST /api/bills/:id/pay`, optimistically advances occurrence date, displays persistent Undo toast, and reverts via `DELETE /api/bills/:id/payments/:paymentId`. |
| Anchored Recurrence & Next Due Derivation | API / Backend | Shared Library (`@hestia/recurrence`) | Recurrence is never stored; backend dynamically derives `currentOccurrenceDate` and `isOverdue` on every read using `@hestia/recurrence` and household timezone. |
| Chore Rotation Drag-and-Drop Reordering | Browser / Client | Shared Library (`@hestia/recurrence`) | Angular CDK `DragDropModule` handles accessible reordering in Add/Edit Chore dialog; backend executes `rebaseRotationOnEdit` to preserve active turn assignment. |
| Web Push Subscription & Notification Toggles | Browser / Client | API / Backend | Browser service worker registers push subscription via VAPID key; backend stores push endpoint and handles edge notification dispatch. |
| Household Member Invites & Secret Links | API / Backend | Browser / Client | Backend generates 8-character Crockford Base32 cryptographic code (`POST /api/households/:id/invites`); client provides 1-tap clipboard copy and share sheet. |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@angular/core` | `^19.2.0` | Frontend framework | Project standard standalone components with Signals and `OnPush` change detection. |
| `@angular/material` | `^19.2.0` | Material Design 3 UI library | Google MD3 implementation (`mat-card`, `mat-list`, `mat-tabs`, `mat-slide-toggle`, `mat-dialog`, `mat-bottom-sheet`). |
| `@angular/cdk` | `^19.2.0` | Layout & interaction primitives | `BreakpointObserver` responsive layout switching and `DragDropModule` accessible rotation list reordering. |
| `@tanstack/angular-query` | `^5.60.0` | Server state & query caching | Signal-based reactive query management (`injectQuery`, `injectMutation`) with IDB persistence. |
| `@hestia/shared` | `workspace:*` | Shared API types and Zod schemas | Single source of truth for request/response validation contracts. |
| `@hestia/recurrence` | `workspace:*` | Anchored recurrence & rotation math | Pure functional recurrence calculation (`currentBillOccurrence`, `currentTurn`, `rebaseRotationOnEdit`). |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `zod` | `4.6.6` | Runtime payload validation | Validating API request payloads and query responses in client services. |
| `idb-keyval` | `6.2.2` | Persistent client storage | TanStack Query offline cache hydration across browser restarts. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CDK `DragDropModule` | HTML5 Drag and Drop API | Hand-rolled HTML5 DnD lacks touch support on mobile devices, keyboard accessibility, and accessible ARIA live region announcements. |
| Responsive Dialog/BottomSheet | Always `MatDialog` | Bottom sheet on mobile (<600px) provides superior ergonomic reachability on one-handed mobile devices; full-screen dialogs fit dense forms. |

**Installation:**
All required packages are already installed in `apps/web/package.json`. No new package installations required.

---

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@angular/material` | npm | 9 yrs | ~3.8M/wk | github.com/angular/components | `[OK]` | Approved (Pre-installed) |
| `@angular/cdk` | npm | 9 yrs | ~4.5M/wk | github.com/angular/components | `[OK]` | Approved (Pre-installed) |
| `@tanstack/angular-query-experimental` | npm | 2 yrs | ~120K/wk | github.com/tanstack/query | `[OK]` | Approved (Pre-installed) |

**Packages removed due to [SLOP] verdict:** None.
**Packages flagged as suspicious [SUS]:** None.

---

## Architecture Patterns

### System Architecture Diagram

```mermaid
flowchart TD
    subgraph UI_Shell [Angular 19 MD3 Shell]
        Hub[Hub Launcher Grid /hub] -->|Navigate| MealsView[/meals]
        Hub -->|Navigate| BillsView[/bills]
        Hub -->|Navigate| ChoresView[/chores]
        Hub -->|Navigate| SettingsView[/settings]
        BillsView -->|Deep Link| BillDetail[/bills/:id]
    end

    subgraph Meals_Domain [Meals & Recipes CORE-01]
        MealsView --> MealsPlanner[7-Day Planner Agenda/Board]
        MealsView --> RecipeCatalog[Saved Recipes Grid]
        MealsPlanner --> PlacementModal[Meal Placement Dialog/Sheet]
        PlacementModal -->|Tab 1: Quick Food| QuickChips[8 Suggestion Chips + Input]
        PlacementModal -->|Tab 2: Recipes| RecipeSearch[Recipe Search + Readiness Badges]
        MealsPlanner -->|Add Week to List| ExportWeek[weekAddToListRequestSchema]
    end

    subgraph Bills_Domain [Bills & Subscriptions CORE-02]
        BillsView --> SpendHero[Spend Summary Hero Card]
        BillsView --> GroupedBills[Overdue / Upcoming / Subscriptions Lists]
        GroupedBills -->|1-Tap Mark Paid| PayMutation[POST /api/bills/:id/pay]
        PayMutation -->|Success| UndoToast[Single-Slot Persistent Undo Toast]
        UndoToast -->|Undo Tapped| RevertPay[DELETE /api/bills/:id/payments/:paymentId]
        GroupedBills -->|Add/Edit Bill| BillDialog[Responsive Bill Dialog]
    end

    subgraph Chores_Domain [Chores & Rotations CORE-03]
        ChoresView --> ChoresTabs[Tabs: Recurring Chores vs Errands]
        ChoresTabs --> TimeGrouped[Overdue / Today / This Week / Later]
        TimeGrouped -->|Checkbox Tap| CompleteChore[POST /api/chores/:id/complete]
        CompleteChore -->|Success| NextAssigneeToast[Snackbar: Next Up Assignee + Undo]
        TimeGrouped --> CompletedAccordion[Completed Chores Panel]
        ChoresView -->|Add/Edit Chore| ChoreDialog[Chore Dialog + CDK Rotation Editor]
        ChoreDialog -->|cdkDropList| RotationDrag[Drag Indicator Handles + Live Turn Badges]
    end

    subgraph Settings_Domain [Settings & Web Push CORE-04]
        SettingsView --> ProfileCard[Household Profile Card]
        SettingsView --> FavoriteStores[Favorite Stores Card]
        SettingsView --> PushCard[Web Push Notifications Card]
        PushCard --> PushBanner[Device Permission Banner + Test Push]
        PushCard --> PushToggles[7 Slide Toggles Domain Grouped]
        SettingsView --> MembersCard[Members Roster & Invite Modal]
        MembersCard --> CopyInvite[Copy Link & 8-Char Code]
        SettingsView --> DangerZone[Danger Zone: Leave / Delete Household]
    end

    subgraph Server_Layer [Fastify Backend & TanStack Query]
        ApiClient[ApiClientService]
        QueryCache[(QueryClient Cache + idb-keyval)]
        FastifyAPI[Fastify API Endpoints]
        ApiClient --> FastifyAPI
        Server_Layer <--> UI_Shell
    end
```

### Recommended Project Structure

```
apps/web/src/app/features/
├── hub/
│   ├── hub.component.ts                    # Updated launcher linking to /meals, /bills, /chores, /settings
│   └── hub.component.spec.ts
├── meals/
│   ├── meals.component.ts                  # Primary tabs container (/meals: Planner vs Recipes, D-03)
│   ├── meals.component.spec.ts
│   ├── services/
│   │   ├── meals.service.ts                # Meal plan queries, placement mutations, export week
│   │   ├── meals.service.spec.ts
│   │   ├── meal-modal.service.ts           # Responsive sheet (<600px) vs dialog (>=600px)
│   │   └── meal-modal.service.spec.ts
│   └── components/
│       ├── meal-planner-board.component.ts # Responsive 7-day agenda (<840px) vs board (>=840px, D-01)
│       ├── meal-placement-dialog.component.ts # Tabbed modal: Quick Food vs Recipes (D-02)
│       └── recipe-browser.component.ts     # Recipe card grid with readiness % badges (D-03)
├── bills/
│   ├── bills.component.ts                  # Bills list, spend hero, grouped sections (D-05, D-06)
│   ├── bills.component.spec.ts
│   ├── bill-detail/
│   │   ├── bill-detail.component.ts        # Dedicated /bills/:id history & actions (D-07)
│   │   └── bill-detail.component.spec.ts
│   ├── services/
│   │   ├── bills.service.ts                # Bills queries, pay mutation, undo payment
│   │   └── bills.service.spec.ts
│   └── components/
│       ├── spend-summary-hero.component.ts # Monthly spend & upcoming due tonal card (D-05)
│       └── bill-form-dialog.component.ts   # Responsive Add/Edit Bill dialog (D-08)
├── chores/
│   ├── chores.component.ts                 # Chores view with Recurring vs Errands tabs (D-12)
│   ├── chores.component.spec.ts
│   ├── services/
│   │   ├── chores.service.ts               # Chore queries, complete mutation, undo completion, errands
│   │   └── chores.service.spec.ts
│   └── components/
│       ├── chore-list-row.component.ts     # Chore row with checkbox, assignee chip, due badge (D-10)
│       ├── chore-form-dialog.component.ts  # Add/Edit Chore dialog with CDK rotation editor (D-11)
│       └── errands-list.component.ts       # One-off errands list & check-off (D-12)
└── settings/
    ├── settings.component.ts               # 5 categorized surface cards container (D-16)
    ├── settings.component.spec.ts
    ├── services/
    │   ├── settings.service.ts             # Profile update, member invites, leave/delete household
    │   ├── settings.service.spec.ts
    │   ├── web-push.service.ts             # Browser push subscription & notification preferences
    │   └── web-push.service.spec.ts
    └── components/
        ├── push-preferences.component.ts   # Device banner & 7 slide toggles (D-14)
        ├── member-roster.component.ts      # Active members list & role chips (D-15)
        ├── member-invite-dialog.component.ts # Invite modal with 1-tap copy link/code (D-15)
        └── danger-zone-dialog.component.ts # Destructive confirmation for leave/delete (D-16)
```

---

## In-Repo Discrete Values & Provenance Citations

All discrete values are verified by direct file reading this session:

### 1. MealType
- `[VERIFIED: packages/shared/src/api/meal-plan.ts:10-11]`
```ts
export const mealTypeSchema = z.enum(['breakfast', 'lunch', 'dinner']);
export type MealType = z.infer<typeof mealTypeSchema>;
```
- Also verified in `apps/service/src/db/types.ts:41`:
```ts
export type MealType = 'breakfast' | 'dinner' | 'lunch';
```
> [!IMPORTANT]
> **No `'snack'` MealType:** The database schema and Zod validation strictly allow `'breakfast'`, `'lunch'`, `'dinner'`. The UI must NOT send `'snack'` to the backend; custom snacks must be placed under one of the 3 canonical slots or custom titles.

### 2. ReadinessBucket
- `[VERIFIED: packages/shared/src/api/recipes.ts:52-53]`
```ts
export const readinessBucketSchema = z.enum(['on_sale', 'in_pantry', 'to_buy']);
export type ReadinessBucket = z.infer<typeof readinessBucketSchema>;
```

### 3. RecurrenceUnit
- `[VERIFIED: packages/shared/src/api/common.ts:42-43]`
```ts
export const recurrenceUnitSchema = z.enum(['day', 'week', 'month', 'year']);
export type RecurrenceUnit = z.infer<typeof recurrenceUnitSchema>;
```
- Used identically across bills (`packages/shared/src/api/bills.ts:35`) and chores (`packages/shared/src/api/chores.ts:62`).

### 4. HouseholdRole
- `[VERIFIED: packages/shared/src/api/common.ts:34-35]`
```ts
export const householdRoleSchema = z.enum(['admin', 'member']);
export type HouseholdRole = z.infer<typeof householdRoleSchema>;
```

### 5. NotificationType
- `[VERIFIED: packages/shared/src/api/notifications.ts:7-17]`
```ts
export const notificationTypes = [
  'bill_due',
  'chore_due',
  'chore_rotation',
  'list_activity',
  'meal_reminder',
  'weekly_meal_nudge',
  'flyer_refresh',
] as const;
export const notificationTypeSchema = z.enum(notificationTypes);
export type NotificationType = z.infer<typeof notificationTypeSchema>;
```

### 6. Household Scoped Notification Type
- `[VERIFIED: packages/shared/src/api/notifications.ts:23]`
```ts
export const householdNotificationType = 'weekly_meal_nudge' satisfies NotificationType;
```
- `[VERIFIED: packages/shared/src/api/notifications.ts:50-67]`
```ts
  .superRefine((body, ctx) => {
    const scoped = body.type === householdNotificationType;
    const named = body.householdId !== undefined && body.householdId !== null;
    if (scoped && !named) {
      ctx.addIssue({
        code: 'custom',
        path: ['householdId'],
        message: 'Name the household this setting applies to.',
      });
    }
    if (!scoped && named) {
      ctx.addIssue({
        code: 'custom',
        path: ['householdId'],
        message: 'Only the weekly meal nudge is set per household.',
      });
    }
  });
```

### 7. Notification Defaults
- `[VERIFIED: apps/service/src/services/notifications.ts:19-27]`
```ts
export const notificationDefaults: Readonly<Record<NotificationType, boolean>> = {
  bill_due: true,
  chore_due: true,
  chore_rotation: true,
  list_activity: true,
  meal_reminder: false,
  weekly_meal_nudge: false,
  flyer_refresh: false,
};
```

### 8. BillVisibility
- `[VERIFIED: packages/shared/src/api/bills.ts:17-18]`
```ts
export const billVisibilitySchema = z.enum(['household', 'personal']);
export type BillVisibility = z.infer<typeof billVisibilitySchema>;
```

### 9. ChoreAssignment
- `[VERIFIED: packages/shared/src/api/chores.ts:41-46]`
```ts
export const choreAssignmentSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('rotation'), rotationOrder: rotationOrderSchema }),
  z.object({ type: z.literal('single'), assignedTo: idSchema.nullable() }),
  z.object({ type: z.literal('none') }),
]);
export type ChoreAssignment = z.infer<typeof choreAssignmentSchema>;
```

### 10. Rotation Duplicate Message
- `[VERIFIED: packages/shared/src/api/chores.ts:18]`
```ts
export const rotationDuplicateMessage = 'Each member can appear only once in the rotation.';
```

### 11. ErrandStatus
- `[VERIFIED: packages/shared/src/api/errands.ts:8]`
```ts
export const errandStatusSchema = z.enum(['open', 'done']);
```

### 12. Sunday Requirement Assertion
- `[VERIFIED: apps/service/src/services/meal-plan.ts:82-85]`
```ts
/** A week query's `week` must actually be that week's Sunday, or the request is rejected. */
export function assertSunday(week: string): void {
  const day = new Date(`${week}T00:00:00Z`).getUTCDay();
  if (day !== 0) throw fail(400, 'week must be a Sunday date (YYYY-MM-DD).');
}
```

### 13. Invite Code Regex
- `[VERIFIED: packages/shared/src/api/invites.ts:19]`
```ts
code: z.string().regex(/^[0-9A-HJKMNP-TV-Z]{8}$/),
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Rotation offset rebasing on member edits | Custom index math | `@hestia/recurrence` `rebaseRotationOnEdit` / server endpoint | Modulo arithmetic with negative offsets requires edge-case preservation so current turn stays with the right member. |
| Drag-and-drop member reordering | Manual mouse/touch event tracking | Angular CDK `DragDropModule` (`cdkDropList`, `cdkDrag`, `moveItemInArray`) | CDK provides complete touch gesture support, drop placeholder animation, and keyboard accessibility out of the box. |
| Recurrence date derivation | Custom client Date calculation | Backend-derived `currentOccurrenceDate` | Calendar date calculations across timezones with leap years and variable month lengths lead to off-by-one errors; backend already derives dates cleanly via `@hestia/recurrence`. |
| Single-slot persistent toast serialization | Custom toast stacking component | `SnackbarService.showUndo()` | Handles FIFO queueing, priority slot holding for Undo actions, and automatic dismissal. |
| Web Push base64url key extraction | Custom ArrayBuffer encoding | Browser `PushSubscription.toJSON().keys` | Browser standard provides `{ p256dh, auth }` in exact base64url format required by `pushKeysSchema`. |

---

## Common Pitfalls

### Pitfall 1: Attempting to submit `'snack'` as a `MealType`
- **What goes wrong:** Fastify API returns `400 Bad Request` with Zod validation failure.
- **Why it happens:** The UI design contract describes 4 slots including snacks, but the underlying database schema and Zod contract only define `'breakfast'`, `'lunch'`, and `'dinner'` (`[VERIFIED: packages/shared/src/api/meal-plan.ts:10]`).
- **How to avoid:** Constrain planner slot options strictly to the 3 canonical meal types (`'breakfast'`, `'lunch'`, `'dinner'`). Custom food items like snacks can be added under one of these slots or custom titles.

### Pitfall 2: Including `householdId` when updating per-user notification preferences
- **What goes wrong:** API returns `400 Bad Request: "Only the weekly meal nudge is set per household."`
- **Why it happens:** `updateNotificationPreferenceRequestSchema` (`[VERIFIED: packages/shared/src/api/notifications.ts:50-67]`) strictly enforces that `householdId` must be omitted (`undefined`) for the 6 global types (`bill_due`, `chore_due`, `chore_rotation`, `list_activity`, `meal_reminder`, `flyer_refresh`) and provided ONLY for `weekly_meal_nudge`.
- **How to avoid:** When toggling notification preferences, dynamically set `householdId: pref.type === 'weekly_meal_nudge' ? activeHouseholdId : undefined`.

### Pitfall 3: Querying meal plan with a non-Sunday date string
- **What goes wrong:** `GET /api/households/:id/meal-plan?week=YYYY-MM-DD` fails with `400 Bad Request: "week must be a Sunday date (YYYY-MM-DD)."`
- **Why it happens:** The backend enforces `assertSunday(week)` (`[VERIFIED: apps/service/src/services/meal-plan.ts:83]`).
- **How to avoid:** Use utility function to resolve the current week's Sunday date string (`YYYY-MM-DD`) before making query calls. When navigating previous/next weeks, add/subtract exactly 7 days (`addDays(sunday, 7)`).

### Pitfall 4: Dollar amount floating-point representation
- **What goes wrong:** Submitting floating point dollar amounts (e.g. `85.50`) causes backend type errors or fractional cent truncation.
- **Why it happens:** The wire schema strictly expects integer cents via `centsSchema` (`[VERIFIED: packages/shared/src/api/common.ts:15]`: `z.int().min(0).max(99_999_999)`).
- **How to avoid:** Parse dollar inputs with `Math.round(parseFloat(val) * 100)` before sending, and format display amounts with `(cents / 100).toFixed(2)`.

### Pitfall 5: Timezone shift on calendar dates
- **What goes wrong:** Dates appear one day earlier or later than intended (e.g. Wednesday displaying as Tuesday).
- **Why it happens:** Parsing `YYYY-MM-DD` strings with `new Date("2026-11-28")` interprets the string as UTC midnight, which in Western timezones shifts to the previous calendar day.
- **How to avoid:** Treat `calendarDateSchema` as pure string components `YYYY-MM-DD`. Parse using string splitting or append `T00:00:00` with local context without UTC timezone shift.

### Pitfall 6: Duplicate members in chore rotation order
- **What goes wrong:** Submitting a chore form with the same member in multiple rotation slots fails with inline error `rotationDuplicateMessage` (`[VERIFIED: packages/shared/src/api/chores.ts:18]`: `"Each member can appear only once in the rotation."`).
- **Why it happens:** `rotationOrderSchema` refines `new Set(order).size === order.length`.
- **How to avoid:** In the rotation editor UI, disable adding a member if they are already present in the rotation list.

---

## Code Examples

### 1. Meal Plan Week Query & Placement
```typescript
// Source: apps/service/src/routes/meal-plan.ts & packages/shared/src/api/meal-plan.ts
import { inject, Injectable } from '@angular/core';
import { injectQuery, injectMutation, QueryClient } from '@tanstack/angular-query';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { queryKeys } from '../../../../lib/api/keys';
import {
  mealPlanWeekResponseSchema,
  createMealPlanEntryRequestSchema,
  type MealPlanWeekResponse,
  type CreateMealPlanEntryRequest,
} from '@hestia/shared';

@Injectable({ providedIn: 'root' })
export class MealsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly queryClient = inject(QueryClient);

  getMealPlanQuery(weekSunday: string) {
    return injectQuery(() => {
      const hhId = this.household.activeHouseholdId();
      return {
        queryKey: hhId ? queryKeys.mealPlan(hhId, weekSunday) : ['meal-plan', 'inactive'],
        queryFn: ({ signal }) =>
          this.api.get(
            `/api/households/${hhId}/meal-plan?week=${weekSunday}`,
            mealPlanWeekResponseSchema,
            signal,
          ),
        enabled: !!hhId && !!weekSunday,
      };
    });
  }

  placeMealMutation() {
    return injectMutation(() => ({
      mutationFn: async (req: { entry: CreateMealPlanEntryRequest; weekSunday: string }) => {
        const hhId = this.household.activeHouseholdId();
        return this.api.post(
          `/api/households/${hhId}/meal-plan`,
          req.entry,
          createMealPlanEntryRequestSchema,
        );
      },
      onSuccess: (_data, variables) => {
        const hhId = this.household.activeHouseholdId();
        if (hhId) {
          this.queryClient.invalidateQueries({
            queryKey: queryKeys.mealPlan(hhId, variables.weekSunday),
          });
        }
      },
    }));
  }
}
```

### 2. 1-Tap Bill Payment with Instant Undo
```typescript
// Source: apps/service/src/routes/bills.ts & apps/web/src/app/core/feedback/snackbar.service.ts
import { inject, Injectable } from '@angular/core';
import { injectMutation, QueryClient } from '@tanstack/angular-query';
import { ApiClientService } from '../../../core/api/api-client.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { queryKeys } from '../../../../lib/api/keys';
import { billPaymentSchema, type Bill, type BillPayment } from '@hestia/shared';

@Injectable({ providedIn: 'root' })
export class BillsService {
  private readonly api = inject(ApiClientService);
  private readonly snackbar = inject(SnackbarService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly queryClient = inject(QueryClient);

  markBillPaid(bill: Bill) {
    // 1-Tap Mark Paid: sends empty body {} to pay current occurrence in full
    this.api
      .post(`/api/bills/${bill.id}/pay`, {}, billPaymentSchema)
      .then((payment: BillPayment) => {
        const hhId = this.household.activeHouseholdId();
        if (hhId) {
          this.queryClient.invalidateQueries({ queryKey: queryKeys.bills(hhId) });
        }

        // Show persistent Undo toast holding slot until acted upon (D-06, D-16)
        this.snackbar.showUndo(
          `Marked "${bill.name}" as paid. Next due: ${bill.currentOccurrenceDate}`,
          () => {
            // Revert payment via DELETE /api/bills/:id/payments/:paymentId
            this.api
              .delete(`/api/bills/${bill.id}/payments/${payment.id}`)
              .then(() => {
                if (hhId) {
                  this.queryClient.invalidateQueries({ queryKey: queryKeys.bills(hhId) });
                }
              });
          },
        );
      });
  }
}
```

### 3. CDK Drag-and-Drop Chore Rotation Editor
```typescript
// Source: @angular/cdk/drag-drop & packages/shared/src/api/chores.ts
import { Component, input, output, signal } from '@angular/core';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import type { Member } from '@hestia/shared';

@Component({
  selector: 'app-chore-rotation-editor',
  standalone: true,
  imports: [DragDropModule, MatIconModule, MatChipsModule, MatButtonModule],
  template: `
    <div cdkDropList class="rotation-list" (cdkDropListDropped)="onDrop($event)">
      @for (member of rotationMembers(); track member.userId; let idx = $index) {
        <div cdkDrag class="rotation-row">
          <mat-icon cdkDragHandle svgIcon="drag_indicator" class="drag-handle"
                    aria-label="Drag to reorder member"></mat-icon>
          <span class="member-name">{{ member.displayName }}</span>
          @if (idx === 0) {
            <mat-chip highlighted class="turn-chip">Current Turn</mat-chip>
          } @else if (idx === 1) {
            <mat-chip class="turn-chip">Up Next</mat-chip>
          }
          <button mat-icon-button (click)="removeMember(idx)" aria-label="Remove member from rotation">
            <mat-icon svgIcon="close"></mat-icon>
          </button>
        </div>
      }
    </div>
  `,
})
export class ChoreRotationEditorComponent {
  readonly availableMembers = input.required<Member[]>();
  readonly rotationMembers = signal<Member[]>([]);
  readonly orderChanged = output<string[]>();

  onDrop(event: CdkDragDrop<Member[]>) {
    const updated = [...this.rotationMembers()];
    moveItemInArray(updated, event.previousIndex, event.currentIndex);
    this.rotationMembers.set(updated);
    this.orderChanged.emit(updated.map((m) => m.userId));
  }

  removeMember(index: number) {
    const updated = this.rotationMembers().filter((_, i) => i !== index);
    this.rotationMembers.set(updated);
    this.orderChanged.emit(updated.map((m) => m.userId));
  }
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Multi-tab routing with reload | MD3 Primary Tabs with `selectedIndex` & Signal sync | Phase 26 (D-01) | Instant in-view tab switching without full route navigation or layout flashes. |
| Ad-hoc modal sheets | `MatBottomSheet` (<600px) / 560px `MatDialog` (>=600px) | Phase 23 (D-03) | Ergonomic reachability on mobile phones with unified dialog surface on desktop. |
| Hard-coded notification endpoints | Standard W3C PushManager + VAPID key | Phase 11 & Phase 27 | Reliable standards-compliant Web Push subscriptions matching browser push standards. |
| Stored "next due" dates | Anchored recurrence pure functions | Core architecture | Eliminates calendar drift and synchronizes multi-tenant views with zero stored date skew. |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Browser supports `Notification.permission` and service worker PushManager in runtime environment. | Web Push Notifications | In unsupported browsers (e.g. non-HTTPS, or disabled permission), the banner safely falls back to showing "Web Push not supported / disabled". Low risk. |

---

## Open Questions

None — all technical contracts, data schemas, API routes, and UI design specifications are verified and fully grounded in the codebase.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Application runtime | ✓ | `v24.x` | — |
| pnpm | Package management | ✓ | `10.34.5` | — |
| Vitest | Automated unit testing | ✓ | `5.0.1` | — |
| Angular Material | Component library | ✓ | `19.2.19` | — |
| Angular CDK | Breakpoint & DragDrop | ✓ | `19.2.19` | — |
| PostgreSQL / Kysely | Data persistence | ✓ | 16+ | — |

**Missing dependencies:** None.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.1 with `@analogjs/vite-plugin-angular` & jsdom |
| Config file | `apps/web/vite.config.ts` |
| Quick run command | `pnpm --filter @hestia/web test` |
| Full suite command | `pnpm -r test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CORE-01 | 7-day meal planner displays slots, recipe card grid, suggestion chips, and ingredient export | unit / component | `pnpm --filter @hestia/web test -- src/app/features/meals/meals.component.spec.ts` | ❌ Wave 0 Gap |
| CORE-01 | Meal placement dialog tabs ("Quick Food" vs "Recipes") and recipe readiness badges | unit / component | `pnpm --filter @hestia/web test -- src/app/features/meals/components/meal-placement-dialog.component.spec.ts` | ❌ Wave 0 Gap |
| CORE-02 | Bills list spend hero summary, grouped overdue/upcoming sections, and 1-tap mark paid with undo | unit / component | `pnpm --filter @hestia/web test -- src/app/features/bills/bills.component.spec.ts` | ❌ Wave 0 Gap |
| CORE-02 | Deep-linkable `/bills/:id` payment history list and bill actions | unit / component | `pnpm --filter @hestia/web test -- src/app/features/bills/bill-detail/bill-detail.component.spec.ts` | ❌ Wave 0 Gap |
| CORE-03 | Chores time-grouped sections, checkbox check-off with next assignee toast, and completed panel | unit / component | `pnpm --filter @hestia/web test -- src/app/features/chores/chores.component.spec.ts` | ❌ Wave 0 Gap |
| CORE-03 | Add/Edit Chore dialog CDK drag-and-drop rotation order editor | unit / component | `pnpm --filter @hestia/web test -- src/app/features/chores/components/chore-form-dialog.component.spec.ts` | ❌ Wave 0 Gap |
| CORE-04 | Household settings 5 categorized surface cards, Danger Zone confirm, and member invites | unit / component | `pnpm --filter @hestia/web test -- src/app/features/settings/settings.component.spec.ts` | ❌ Wave 0 Gap |
| CORE-04 | Web Push device banner, test push trigger, and 7 notification preference toggles | unit / component | `pnpm --filter @hestia/web test -- src/app/features/settings/components/push-preferences.component.spec.ts` | ❌ Wave 0 Gap |
| CORE-01-04 | Hub launcher grid routes cleanly to all 4 domains | unit / component | `pnpm --filter @hestia/web test -- src/app/features/hub/hub.component.spec.ts` | ❌ Wave 0 Gap |

### Sampling Rate
- **Per task commit:** `pnpm --filter @hestia/web test`
- **Per wave merge:** `pnpm -r test && pnpm --filter @hestia/web build`
- **Phase gate:** Full suite green and test coverage thresholds satisfied before phase sign-off.

### Wave 0 Gaps
- [ ] `apps/web/src/app/features/meals/meals.component.spec.ts` — covers CORE-01
- [ ] `apps/web/src/app/features/meals/services/meals.service.spec.ts` — covers meal plan data queries & export
- [ ] `apps/web/src/app/features/bills/bills.component.spec.ts` — covers CORE-02
- [ ] `apps/web/src/app/features/bills/bill-detail/bill-detail.component.spec.ts` — covers CORE-02 `/bills/:id`
- [ ] `apps/web/src/app/features/chores/chores.component.spec.ts` — covers CORE-03
- [ ] `apps/web/src/app/features/settings/settings.component.spec.ts` — covers CORE-04
- [ ] `apps/web/src/app/features/settings/services/web-push.service.spec.ts` — covers push subscription & preferences

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | Yes | Handled by `AuthService` wrapping Supabase GoTrue with JWT access token verification. |
| V3 Session Management | Yes | Validated token in `ApiClientService`, auto-refresh, and immediate offline cache purge upon sign out (`ActiveHouseholdService.clearHousehold()`). |
| V4 Access Control | Yes | PostgreSQL Row-Level Security (RLS) guarantees household data isolation via `withUserDb` transactions; `bill_personal_iff_no_household` constraint enforces ownership. |
| V5 Input Validation | Yes | Shared Zod schemas (`createMealPlanEntryRequestSchema`, `createBillRequestSchema`, `createChoreRequestSchema`, `updateNotificationPreferenceRequestSchema`, `rotationOrderSchema`). |
| V6 Cryptography | Yes | Invite codes use 8-character Crockford Base32 cryptographic random generation (`createdInviteSchema`); Web Push uses browser native VAPID P-256 ECDSA key negotiation. |

### Known Threat Patterns for Angular 19 / Material 3

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Multi-tenant household cache leakage | Information Disclosure | `ActiveHouseholdService` thoroughly purges `HOUSEHOLD_SCOPE` queries from `QueryClient` cache upon household switch (`Pitfall 3`). |
| Insecure Web Push subscription manipulation | Tampering | Push endpoint updates are restricted to the authenticated user's own account (`/api/users/me/push-subscriptions`). |
| Replay attacks on chore completion | Tampering | Chore completion optionally accepts client-generated UUID / occurrence date; server computes canonical state and idempotently drops duplicates. |
| Notification flood DoS | Denial of Service | `SnackbarService` caps queue length at 20 items (`maxQueueSize = 20`) to prevent toast memory exhaustion. |
| Cross-site Scripting (XSS) via custom recipe/chore names | Tampering | Angular's template binding engine automatically contextually encodes all interpolated strings; SVGs are rendered strictly via `MatIconRegistry` and `DomSanitizer` from static dictionary. |

---

## Sources

### Primary (HIGH confidence)
- `packages/shared/src/api/meal-plan.ts` — Meal plan entries, requests, week schema
- `packages/shared/src/api/recipes.ts` — Recipe details, readiness breakdown, suggestions
- `packages/shared/src/api/bills.ts` — Bill schemas, payments, subscriptions
- `packages/shared/src/api/chores.ts` — Chore schemas, rotation orders, assignments, completions
- `packages/shared/src/api/errands.ts` — Errand schemas and status
- `packages/shared/src/api/notifications.ts` — 7 notification types, scoped preferences, push schemas
- `packages/shared/src/api/households.ts` — Household details, member roster, invite schemas
- `apps/service/src/routes/` — Fastify route definitions and controllers
- `apps/service/src/services/` — Business logic and recurrence calculations
- `apps/web/src/app/core/` — Existing services (`ApiClientService`, `SnackbarService`, `ActiveHouseholdService`)
- `apps/web/src/lib/api/keys.ts` — Structured query keys dictionary

### Secondary (MEDIUM confidence)
- Angular Material 3 component documentation for `@angular/material@19.2.19`
- Angular CDK DragDrop documentation for `@angular/cdk@19.2.19`

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Verified via `apps/web/package.json`
- Architecture: HIGH — Verified against established Phase 23–26 patterns
- Pitfalls: HIGH — Verified against Zod contracts and Fastify service backstops

**Research date:** 2026-11-28
**Valid until:** 2026-12-28 (stable Angular 19 & backend contracts)

---

## RESEARCH COMPLETE
