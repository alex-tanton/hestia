---
phase: 27-meals-bills-chores-household-settings
plan: 02
subsystem: ui
tags: [angular, material3, bills, subscriptions, tanstack-query, signals]

requires:
  - phase: 27-meals-bills-chores-household-settings
    provides: Phase 27 UI-SPEC and pattern baselines established in 27-01
provides:
  - BillsService domain query service, 1-tap Mark Paid with FIFO Undo, custom payment, and CRUD mutations
  - SpendSummaryHeroComponent tonal card displaying monthly recurring spend and upcoming due subtotal
  - BillsComponent grouped bills view (Overdue, Upcoming / Due Soon, Active Subscriptions) with overflow menu
  - BillDetailComponent deep-linkable /bills/:id route with overview and chronological payment history
  - BillFormDialogComponent responsive Add/Edit Bill dialog (<600px full-screen, >=600px 560px card)
affects: [dashboard, hub, e2e]

actuals:
  tokens: 22889
  tasks: 3
  commits: 3

commits: 3
plan_head_before: c6359541c4b24c181c3ccecb9c6587a73336a020
plan_head_after: c9a6181e9f03e1c1e3fc4edb823543d7a33a8a5b

tech-stack:
  added: []
  patterns:
    - "Signal-based form state in BillFormDialogComponent and CustomPaymentDialogComponent (avoiding @angular/forms/rxjs dependencies)"
    - "Integer-cent currency parsing via parseDollarsToCents (Math.round(val * 100) + centsSchema) and integer monthly normalization matching backend subscriptions.ts"

key-files:
  created:
    - apps/web/src/app/features/bills/services/bills.service.ts
    - apps/web/src/app/features/bills/services/bills.service.spec.ts
    - apps/web/src/app/features/bills/bills.component.ts
    - apps/web/src/app/features/bills/bills.component.spec.ts
    - apps/web/src/app/features/bills/bill-detail/bill-detail.component.ts
    - apps/web/src/app/features/bills/bill-detail/bill-detail.component.spec.ts
    - apps/web/src/app/features/bills/components/spend-summary-hero.component.ts
    - apps/web/src/app/features/bills/components/bill-form-dialog.component.ts
    - apps/web/src/app/features/bills/components/bill-form-dialog.component.spec.ts
  modified:
    - apps/web/src/app/app.routes.ts

key-decisions:
  - "Aligned recordCustomPayment with backend payBillRequestSchema ({ amountPaidCents, paidDate }) and integer-only computeMonthlyCents matching apps/service/src/services/subscriptions.ts."
  - "Used Angular Signal-based form state and @Input() setters in SpendSummaryHeroComponent for compatibility with Vitest JIT compilation and apps/web dependency constraints."

patterns-established:
  - "BillsService partitions queries strictly by activeHouseholdId via queryKeys.bills(hhId) and queryKeys.bill(hhId, id)."
  - "1-tap Mark Paid disables the row button during active mutation and shows a persistent Undo snackbar that deletes the created payment."

requirements-completed: [CORE-02]

coverage:
  - id: D1
    description: "BillsService queries household bills, computes overdue/upcoming/subscription groupings and monthly/upcoming spend totals, and executes 1-tap Mark Paid with Undo deletion"
    requirement: "CORE-02"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/bills/services/bills.service.spec.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "Deep-linkable /bills/:id route displays bill overview, edit/delete actions, and chronological payment history newest first"
    requirement: "CORE-02"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/bills/bill-detail/bill-detail.component.spec.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "Responsive Add/Edit Bill dialog toggles Bill/Subscription, validates inputs, and converts dollar inputs to integer cents"
    requirement: "CORE-02"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/bills/components/bill-form-dialog.component.spec.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "BillsComponent renders SpendSummaryHeroComponent, Overdue/Upcoming/Subscriptions sections, 1-tap Mark Paid, overflow menu, and calm empty state"
    requirement: "CORE-02"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/bills/bills.component.spec.ts"
        status: pass
    human_judgment: false

duration: 14min
completed: 2026-12-03
status: complete
---

# Phase 27 Plan 02: Bills & Subscriptions Summary

**Implemented Angular Material 3 Bills & Subscriptions ecosystem (`BillsService`, `SpendSummaryHeroComponent`, `BillsComponent`, `BillDetailComponent`, and `BillFormDialogComponent`) with integer-cent math, 1-tap Mark Paid + Undo, and `/bills/:id` payment history.**

## Performance

- **Duration:** 14 min
- **Started:** 2026-12-03T20:44:20Z
- **Completed:** 2026-12-03T20:58:15Z
- **Tasks:** 3
- **Files modified:** 10

## Accomplishments
- Built `BillsService` with household-scoped `getBillsQuery()` and `getBillDetailQuery()`, computed groupings (`overdueBills`, `upcomingBills`, `subscriptions`), integer-arithmetic `monthlyRecurringTotal` / `upcomingDueTotal`, 1-tap `markBillPaid()` with FIFO Undo deletion, `recordCustomPayment()`, and bill CRUD mutations.
- Built `BillDetailComponent` at `/bills/:id` with back navigation to `/bills`, overview metadata card, Mark Paid / Edit / Delete actions, and newest-first payment history with `check_circle` badges.
- Built `BillFormDialogComponent` (full-screen `<600px`, `560px` card `>=600px`) with Bill/Subscription segmented toggle, `$` amount input converted via `parseDollarsToCents`, recurrence selector, anchor date picker, and autopay slide-toggle.
- Built `BillsComponent` and `SpendSummaryHeroComponent` with Overdue error-container section (collapsed when empty), Upcoming / Due Soon, Active Subscriptions, 1-tap Mark Paid, overflow menu (`Record Custom Payment`, `View Details & History`, `Edit Bill`, `Delete Bill`), and empty/loading/error states.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end bills domain queries, 1-tap mark paid mutation with Undo & route wiring** - `66fd93b` (feat)
2. **Task 2: Deep-linkable /bills/:id history view & responsive Add/Edit Bill dialog** - `72723fd` (feat)
3. **Task 3: Bills view with spend summary hero card, grouped sections & 1-tap paid row actions** - `c9a6181` (feat)

## Files Created/Modified
- `apps/web/src/app/features/bills/services/bills.service.ts` - `BillsService` domain queries, computed groupings, integer-cent helpers, and payment/CRUD mutations.
- `apps/web/src/app/features/bills/services/bills.service.spec.ts` - 7 unit tests covering queries, groupings, Mark Paid + Undo, custom payment cents parsing, and CRUD.
- `apps/web/src/app/app.routes.ts` - Added lazy routes for `/bills` and `/bills/:id`.
- `apps/web/src/app/features/bills/bill-detail/bill-detail.component.ts` - Deep-linkable `/bills/:id` overview and chronological payment history.
- `apps/web/src/app/features/bills/bill-detail/bill-detail.component.spec.ts` - 4 unit tests for route hydration, overview, history sorting, and back navigation.
- `apps/web/src/app/features/bills/components/bill-form-dialog.component.ts` - Responsive Add/Edit Bill dialog with segmented toggle, recurrence preset, and autopay switch.
- `apps/web/src/app/features/bills/components/bill-form-dialog.component.spec.ts` - 4 unit tests for validation, integer-cent conversion, and bi-weekly mapping.
- `apps/web/src/app/features/bills/components/spend-summary-hero.component.ts` - Tonal spend summary hero card with indeterminate progress bar.
- `apps/web/src/app/features/bills/bills.component.ts` - Main `/bills` view with grouped sections, 1-tap Mark Paid, overflow menu, and `CustomPaymentDialogComponent`.
- `apps/web/src/app/features/bills/bills.component.spec.ts` - 4 unit tests for hero card, overdue visibility, Mark Paid, and empty state.

## Decisions Made
- Aligned `recordCustomPayment` with backend `payBillRequestSchema` (`amountPaidCents` and `paidDate`) rather than sending an unsupported `note` field.
- Used Signal-based form state instead of `@angular/forms` and `Unsubscribable` subscriptions instead of direct `rxjs` imports, matching `apps/web/package.json` dependencies.
- Used `@Input()` setters in `SpendSummaryHeroComponent` so property bindings compile cleanly under both AOT (`ng build`) and Vitest JIT tests.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Aligned custom payment request payload with backend `payBillRequestSchema`**
- **Found during:** Task 1 (`BillsService`)
- **Issue:** Plan referenced `{ amountCents, note }`, whereas `packages/shared/src/api/bills.ts` defines `payBillRequestSchema` with `{ amountPaidCents, paidDate }`.
- **Fix:** Implemented `recordCustomPayment(billId, amountDollars, paidDate?)` sending `{ amountPaidCents, paidDate }` validated against `payBillRequestSchema`.
- **Files modified:** `apps/web/src/app/features/bills/services/bills.service.ts`
- **Verification:** `bills.service.spec.ts` passes (7/7).
- **Committed in:** `66fd93b`

**2. [Rule 3 - Blocking] Used Signal-based form controls and `Unsubscribable` subscriptions**
- **Found during:** Task 2 (`BillFormDialogComponent`, `BillDetailComponent`)
- **Issue:** `@angular/forms` and `rxjs` are not direct dependencies in `apps/web/package.json`, causing Vite/TSC module resolution errors.
- **Fix:** Implemented Signal-based form state and `Unsubscribable` cleanup matching existing `apps/web` patterns.
- **Files modified:** `bill-form-dialog.component.ts`, `bill-detail.component.ts`, `bills.component.ts`
- **Verification:** All 19 unit tests, `pnpm --filter @hestia/web typecheck`, and `pnpm --filter @hestia/web build` pass.
- **Committed in:** `72723fd`, `c9a6181`

---

**Total deviations:** 2 auto-fixed (1 Rule 1 bug, 1 Rule 3 blocking)
**Impact on plan:** Necessary for backend schema alignment and workspace dependency compatibility. No scope creep.

## Issues Encountered
None beyond the two auto-fixed items above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `/bills` and `/bills/:id` are wired, tested (19 unit tests passing), typechecked, and built within bundle budget (`345.0 KB` gzipped vs `350 KB` budget).
- Ready for Plan 27-03 (Chores & Errands).

## Self-Check: PASSED
- Verified all 10 created/modified files exist on disk.
- Verified commits `66fd93b`, `72723fd`, and `c9a6181` exist in git history.
- Verified 19/19 Vitest unit tests, `pnpm --filter @hestia/web typecheck`, and `pnpm --filter @hestia/web build` passed.

---
*Phase: 27-meals-bills-chores-household-settings*
*Completed: 2026-12-03*
