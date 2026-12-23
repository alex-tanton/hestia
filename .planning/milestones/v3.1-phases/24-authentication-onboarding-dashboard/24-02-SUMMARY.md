---
phase: 24-authentication-onboarding-dashboard
plan: 24-02
subsystem: web
tags: [onboarding, stepper, angular-19, material-design-3, multi-tenant, chips]
dependency_graph:
  requires: [24-01]
  provides: [AUTH-03]
  affects: [apps/web]
tech_stack:
  added: []
  patterns:
    - Isolated standalone route /onboarding without shell chrome (D-05)
    - Linear 3-step MatStepper with custom Step1FormAdapter avoiding @angular/forms dependency
    - M3 selectable option cards with Warm Terracotta container styling for household create/join (D-06)
    - Multi-select M3 store filter chips (MatChipSet/MatChipOption) with user-input guard preventing change detection cycles (D-07)
    - All set! summary screen with 240px CSS ellipsis truncation and ActiveHouseholdService state hydration (D-08)
key_files:
  created:
    - apps/web/src/app/features/onboarding/onboarding.component.ts
    - apps/web/src/app/features/onboarding/onboarding.component.spec.ts
  modified:
    - apps/web/src/app/app.routes.ts
decisions:
  - "D-05: Isolated /onboarding standalone top-level route outside ShellComponent to hide navigation rail and bottom bar"
  - "D-06: Two selectable M3 option cards for Create vs Join household with dynamic form inputs and inline error banners"
  - "D-07: Multi-select store chips with search filter, empty state, non-blocking favorite store persistence, and skip option"
  - "D-08: 3-step summary screen with 240px text truncation, ActiveHouseholdService hydration, and /dashboard routing"
metrics:
  duration: "18m"
  completed_date: "2026-11-26"
status: complete
actuals:
  tokens: 11077
  tasks: 2
  commits: 2
  plan_head_before: 0cfd5b8417fc241ca05d7c9223cdd006fb495eee
  plan_head_after: 564bdcd784c466d43507bdb385ec349901915c06
---

# Phase 24 Plan 02: Onboarding Stepper & Favorite Stores Summary

Isolated distraction-free onboarding flow with 3-step linear Material Design 3 stepper guiding new users through household creation or joining and favorite grocery store selection.

## Overview

Plan 24-02 delivers the complete onboarding experience for new users (AUTH-03):
1. **Isolated Route & Stepper Skeleton (Task 1):**
   - Registered `/onboarding` as a standalone top-level lazy route with `canActivate: [authGuard]` in `apps/web/src/app/app.routes.ts`, completely isolated from `ShellComponent` navigation chrome (rail and bottom navigation bar hidden per D-05).
   - Created `OnboardingComponent` in `apps/web/src/app/features/onboarding/onboarding.component.ts` featuring a centered viewport layout, branded Hestia header ("Welcome to Hestia"), and 3-step linear `MatStepper` (`linear="true"`).
   - Enforced linear progression where Step 2 ("Favorite Stores") and Step 3 ("All Set") cannot be activated prior to completing Step 1.
2. **Household Creation/Join & Store Filter Chips (Task 2):**
   - Implemented Step 1 with two selectable M3 option cards: "Create a new household" (`home` icon) and "Join an existing household" (`group` icon) per D-06.
   - Built dynamic input forms for household name and 5-digit postal code (defaulting to '00000') on create, and invite code on join.
   - Derived browser IANA timezone via `Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'` and submitted requests to Fastify endpoints `/api/households` and `/api/households/join` validated against `householdSchema`.
   - Added persistent inline M3 error banners with exact copy per UI-SPEC copywriting contract for create and join failures.
   - Built Step 2 with multi-select M3 filter chips (`mat-chip-set` / `mat-chip-option`) for 6 popular banners (Walmart, Metro, Super C, Maxi, IGA, Costco), store search filtering, empty search state copy, and "Skip store selection for now" option per D-07.
   - Handled favorite store persistence via `POST /api/households/:id/favorite-stores`.
   - Built Step 3 ("All set!" summary) displaying household name (truncated at 240px CSS ellipsis per UI-SPEC long-text), selected store count, and primary CTA "Enter Dashboard" calling `ActiveHouseholdService.switchHousehold(id, name)` and routing to `/dashboard` per D-08.
   - Developed unit test suite in `onboarding.component.spec.ts` covering 13 comprehensive scenarios with zero regressions across the monorepo.

## Task Commits

1. **Task 1: Isolated /onboarding route & 3-step linear stepper skeleton**
   - `739fea8`: `feat(web): isolated onboarding route & linear stepper skeleton (24-02)`
2. **Task 2: Household creation/join option cards & favorite store filter chips**
   - `564bdcd`: `feat(web): household creation/join cards & store filter chips (24-02)`

## Key Files Created and Modified

- `apps/web/src/app/app.routes.ts`: Registered standalone `/onboarding` lazy route outside `ShellComponent`.
- `apps/web/src/app/features/onboarding/onboarding.component.ts`: Production 3-step linear onboarding component with M3 cards, store chips, search filter, and summary.
- `apps/web/src/app/features/onboarding/onboarding.component.spec.ts`: 13 unit tests covering route isolation, linearity, card selection, API mocks, error states, chip filtering, and dashboard routing.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Critical Functionality / Threat Model T-24-SC] Replaced @angular/forms dependency with custom Step1FormAdapter**
- **Found during:** Task 1 & Task 2
- **Issue:** `@angular/forms` is not an installed dependency in `apps/web/package.json` (per Threat Model T-24-SC restricting new dependencies). Binding dynamic getters to `[stepControl]` caused `NG0103` infinite change detection loops.
- **Fix:** Implemented stable `Step1FormAdapter` class with typed controls and signals that integrates cleanly with `MatStep` and AOT template compiler without change detection thrashing.
- **Files modified:** `apps/web/src/app/features/onboarding/onboarding.component.ts`
- **Commit:** `564bdcd`

**2. [Rule 1 - Bug] Guarded MatChipOption selectionChange against programmatic updates**
- **Found during:** Task 2 unit testing
- **Issue:** `MatChipOption` emits `selectionChange` when its `[selected]` input updates programmatically, causing circular signal mutation when updating `selectedStores`.
- **Fix:** Guarded `onStoreSelectionChange` with `if (!event.isUserInput) return;` to ignore non-user initiated selection events.
- **Files modified:** `apps/web/src/app/features/onboarding/onboarding.component.ts`
- **Commit:** `564bdcd`

## Verification Results

- Unit tests: `pnpm --filter @hestia/web test src/app/features/onboarding/onboarding.component.spec.ts` passes 13/13 tests cleanly.
- Full web test suite: `pnpm --filter @hestia/web test` passes 16/16 test files and 101/101 tests cleanly.
- Production build: `pnpm --filter @hestia/web build` completes with exit code 0 (`App shell 326.6 KB gzipped (budget 350 KB); magic link off, as built`).
- Typecheck: `pnpm --filter @hestia/web typecheck` passes with zero errors.
- Lint: `npx eslint apps/web/src/app/features/onboarding/` passes with zero errors and zero warnings.

## Self-Check: PASSED
- FOUND: `apps/web/src/app/features/onboarding/onboarding.component.ts`
- FOUND: `apps/web/src/app/features/onboarding/onboarding.component.spec.ts`
- FOUND: `apps/web/src/app/app.routes.ts`
- FOUND: `739fea8` (ancestor of HEAD)
- FOUND: `564bdcd` (ancestor of HEAD)
