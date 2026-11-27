---
phase: 26-grocery-deals-flyers
plan: 01
subsystem: web-deals
tags:
  - angular
  - deals
  - flyers
  - tanstack-query
  - material3
requires: []
provides:
  - deals-service
  - deals-query-keys
  - deals-hub-route
affects:
  - apps/web/src/lib/api/keys.ts
  - apps/web/src/app/app.routes.ts
  - apps/web/src/app/features/deals/services/deals.service.ts
  - apps/web/src/app/features/deals/deals.component.ts
tech-stack.added: []
patterns:
  - tanstack-query-service
  - md3-primary-tabs
  - fifo-undo-snackbar
  - postal-code-guidance
key-files.created:
  - apps/web/src/app/features/deals/services/deals.service.ts
  - apps/web/src/app/features/deals/services/deals.service.spec.ts
  - apps/web/src/app/features/deals/deals.component.ts
  - apps/web/src/app/features/deals/deals.component.spec.ts
  - apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.ts
key-files.modified:
  - apps/web/src/lib/api/keys.ts
  - apps/web/src/app/app.routes.ts
requirements-completed:
  - DEAL-01
  - DEAL-02
  - DEAL-03
coverage:
  - deliverable: Deals query key registry under HOUSEHOLD_SCOPE
    verification:
      kind: test
      ref: apps/web/src/app/features/deals/services/deals.service.spec.ts#generates household-scoped query keys for deals domain
      status: pass
    human_judgment: false
  - deliverable: Lazy-loaded /deals and /deals/flyers/:id routes
    verification:
      kind: command
      ref: pnpm --filter @hestia/web build
      status: pass
    human_judgment: false
  - deliverable: DealsService TanStack Query hooks with runtime schema validation
    verification:
      kind: test
      ref: apps/web/src/app/features/deals/services/deals.service.spec.ts#queries
      status: pass
    human_judgment: false
  - deliverable: DealsService one-tap list add and toggle remove with Undo toast
    verification:
      kind: test
      ref: apps/web/src/app/features/deals/services/deals.service.spec.ts#toggleDealOnActiveList
      status: pass
    human_judgment: false
  - deliverable: DealsComponent MD3 Primary Tabs with query param sync and scroll reset
    verification:
      kind: test
      ref: apps/web/src/app/features/deals/deals.component.spec.ts#navigates with query parameter and resets window scroll on tab change (D-01)
      status: pass
    human_judgment: false
  - deliverable: DealsComponent freshness chip and postal code guidance card
    verification:
      kind: test
      ref: apps/web/src/app/features/deals/deals.component.spec.ts#renders postal code guidance card when household has no postal code (D-16)
      status: pass
    human_judgment: false
duration: 15 min
completed: "2026-11-27T18:43:00Z"
---

# Phase 26 Plan 01: Core Domain Layer & Navigation Hub Summary

Established the foundational Deals & Flyers reactive data infrastructure and primary `/deals` hub, featuring household-scoped TanStack Query keys, lazy route wiring for `/deals` and `/deals/flyers/:id`, `DealsService` with schema validation and one-tap shopping list addition/toggle removal with single-slot FIFO Undo toasts, and `DealsComponent` with MD3 Primary Tabs, bidirectional query parameter synchronization, animated freshness chip, and postal code configuration card.

## Accomplishments
- Registered `flyers`, `flyerItems`, `dealSearch`, and `merchants` query keys under `HOUSEHOLD_SCOPE` in `keys.ts` ensuring atomic multi-tenant cache invalidation upon active household swaps.
- Replaced temporary `/deals` placeholder route in `app.routes.ts` with lazy-loaded `DealsComponent` and added `/deals/flyers/:id` route for `FlyerDetailComponent`.
- Built `DealsService` singleton providing reactive queries for store flyers, flyer sales items, and deal keyword search with Zod runtime parsing, plus `toggleDealOnActiveList(deal)` implementing one-tap add and toggle remove with prioritized Undo snackbars.
- Implemented `DealsComponent` with MD3 Primary Tabs ("Flyers" default landing, "Search Deals" secondary), bidirectional query param synchronization (`?tab=flyers` / `?tab=search`), viewport scroll reset on tab change, freshness pill ("Updated 2h ago" / "Refreshing circulars..."), and postal code guidance card prompting navigation to `/settings` when postal code is unconfigured.
- Verified 100% unit test pass rate across 16 tests in `deals.service.spec.ts` and `deals.component.spec.ts`, and confirmed production bundle generation with `deals-component` chunk.

## Deviations from Plan
None - plan executed exactly as written.

## Self-Check: PASSED
- `keys.ts` updated and verified.
- `app.routes.ts` updated and verified.
- `DealsService` and `DealsComponent` created with comprehensive test coverage.
- All 16 unit tests passed in Vitest.
- Web app built successfully within shell budget.
