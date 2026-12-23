---
phase: 24-authentication-onboarding-dashboard
plan: 24-03
subsystem: web
tags: [dashboard, angular-19, material-design-3, fab, bottom-sheet, responsive-grid, undo-toast]
dependency_graph:
  requires: [24-02]
  provides: [DASH-01, DASH-02]
  affects: [apps/web]
tech_stack:
  added: []
  patterns:
    - Responsive 2x2 CSS Grid (>=600px) and single-column (<600px) layout within 1200px max canvas (D-09)
    - Outlined M3 category cards with category avatar badges, h2 titles, status chips, and aria-labelled links (D-10)
    - Collapsed single-line tonal mini-status banners for zero-item empty states (D-11)
    - Direct inline chore and grocery checkoffs via mat-checkbox with single-slot FIFO Undo toast (D-12)
    - Circular primary FAB fixed at bottom-right with 24px desktop and 96px mobile clearance (D-13, D-16)
    - Responsive FAB menu opening MatBottomSheet on mobile (<600px) and mat-menu on desktop (>=600px) (D-14, D-15)
key_files:
  created:
    - apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts
    - apps/web/src/app/features/dashboard/fab/fab-quick-actions-sheet.component.ts
    - apps/web/src/app/features/dashboard/dashboard.component.spec.ts
  modified:
    - apps/web/src/app/features/dashboard/dashboard.component.ts
    - apps/web/src/app/app.routes.ts
    - apps/web/src/app/shell/shell.component.ts
decisions:
  - "D-09: Responsive 2x2 dashboard grid on desktop (>=600px) and single column on mobile (<600px) within 1200px canvas"
  - "D-10: Outlined M3 category cards with category avatar badge, h2 title, status chip, and chevron navigation link"
  - "D-11: Collapsed single-line tonal mini-status banners with reassurance copy and quick links for zero-item states"
  - "D-12: Direct inline chore and grocery checkoffs via mat-checkbox with optimistic removal and persistent Undo toast"
  - "D-13: Circular primary FAB permanently fixed at bottom-right of viewport"
  - "D-14: Responsive FAB menu opening MatBottomSheet on mobile (<600px) and mat-menu on desktop (>=600px)"
  - "D-15: 4 primary household quick actions in FAB menu (Add Grocery Item, Log Chore, Plan Meal, Record Bill)"
  - "D-16: Fixed FAB clearance of 24px desktop and 96px mobile to clear bottom navigation rail/bar"
  - "D-00: Visual Confirmation Gate executed and approved before committing visual assets"
metrics:
  duration: "20m"
  completed_date: "2026-11-26"
status: complete
actuals:
  tokens: 11250
  tasks: 3
  commits: 3
  plan_head_before: b3f3b12b17297cd76c96aca8504eea6d565ab479
  plan_head_after: 7430a6a3f4060f424f30e50d619843bfa1319138
---

# Phase 24 Plan 03: Dashboard Summary Grid, Inline Checkoffs & Action FAB Summary

Responsive 2x2 Material Design 3 summary grid, collapsed zero-state mini-banners, direct inline chore and grocery checkoffs with single-slot FIFO Undo toast, and responsive bottom-sheet/menu primary action FAB.

## Overview

Plan 24-03 delivers the core household summary dashboard and high-frequency quick action workflows (DASH-01, DASH-02):
1. **Responsive 2x2 Summary Grid & Category Cards (Task 1, DASH-01):**
   - Implemented CDK `BreakpointObserver` responding dynamically across `COMPACT_BREAKPOINT` (<600px vs >=600px).
   - Rendered a centered 1200px max-width container canvas presenting a 2x2 CSS Grid on desktop and a single vertical column feed on mobile (D-09).
   - Arranged categories into 4 outlined M3 cards (`mat-card appearance="outlined"`): Today's Meals, Urgent Chores, Upcoming Bills, and Grocery Shortcuts, with avatar badges, `<h2>` card titles, dynamic status chips (e.g. "3 planned", "2 due"), and chevron navigation links with accessible `aria-label`s (D-10).
   - Collapsed zero-item category states into compact single-line tonal mini-status banners (`.mini-status-banner`) with category icons, calm reassurance copy (e.g. "All chores completed", "No meals scheduled today"), and quick links (D-11).
   - Capped rendered lists at 3 visible items per category while preserving total item counts in status chips.
2. **Inline Checkoffs & Responsive Primary FAB Menu (Task 2, DASH-02):**
   - Added interactive `mat-checkbox` inputs to chore and grocery items with min 48px touch targets (D-12).
   - Implemented optimistic item removal backed by `SnackbarService.showUndo()`, displaying "Chore completed. Tap 'Undo' to restore." and "Item checked off list. Tap 'Undo' to restore." with immediate restore on tap (D-12).
   - Positioned circular primary FAB (`mat-fab color="primary"`) permanently fixed at bottom-right with 24px desktop and 96px mobile clearance to clear the bottom navigation bar (D-13, D-16).
   - Responsive FAB menu triggers `MatBottomSheet` with `FabQuickActionsSheetComponent` on mobile (<600px) and anchored `mat-menu` on desktop (>=600px) (D-14).
   - Configured 4 high-frequency household actions via `FAB_QUICK_ACTIONS`: "Add Grocery Item" (`/lists`), "Log Chore" (`/hub`), "Plan a Meal" (`/meals`), and "Record Bill Payment" (`/hub`) (D-15).
3. **Visual Confirmation Gate (Task 3, D-00):**
   - User formally inspected the rendered presentation of `/auth`, `/onboarding`, and `/dashboard` across mobile and desktop breakpoints and confirmed approval ("approved").

## Task Commits

1. **Task 1: Responsive 2x2 dashboard grid & category cards with collapsed zero-state mini-banners**
   - `a3433e0`: `feat(web): responsive 2x2 dashboard grid & zero-state mini-banners (24-03)`
2. **Task 2: Inline chore/grocery interactive checkoffs with Undo toast & bottom-right action FAB menu**
   - `3ce01bf`: `feat(web): inline checkoffs with undo toast & primary action FAB (24-03)`
3. **Supporting Fixes: Lazy route loading & safe shell title resolution**
   - `7430a6a`: `fix(web): lazy load dashboard route & safe shell title resolution (24-03)`
4. **Task 3: Visual confirmation gate for Auth, Onboarding & Dashboard presentation (D-00)**
   - Gate status: Approved by user.

## Key Files Created and Modified

- `apps/web/src/app/features/dashboard/dashboard.component.ts`: Upgraded with responsive 2x2 grid, category cards, collapsed zero-state banners, inline checkoff handlers with Undo toast, and responsive FAB integration.
- `apps/web/src/app/features/dashboard/dashboard.component.spec.ts`: Comprehensive 16-test suite covering responsive grid breakpoints, card headers, zero-state collapsing, item capping, checkbox checkoffs, undo restoration, and FAB menu invocation.
- `apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts`: Exported `FabQuickAction` interface and `FAB_QUICK_ACTIONS` constant defining the 4 primary quick actions.
- `apps/web/src/app/features/dashboard/fab/fab-quick-actions-sheet.component.ts`: Standalone Angular 19 bottom sheet component for mobile FAB quick actions.
- `apps/web/src/app/app.routes.ts`: Lazy loaded `/dashboard` and `/hub` feature routes to preserve shell budget.
- `apps/web/src/app/shell/shell.component.ts`: Safe title extraction preventing null navigation issues during route changes.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Safe route title traversal in ShellComponent**
- **Found during:** Task 2 integration verification
- **Issue:** Navigation to `/dashboard` could throw when reading `snapshot.data['title']` if the activated route snapshot hierarchy was traversing without data.
- **Fix:** Added optional chaining and fallback on title resolution in `ShellComponent`.
- **Files modified:** `apps/web/src/app/shell/shell.component.ts`
- **Commit:** `7430a6a`

**2. [Rule 3 - Blocking Issue] Lazy-loaded dashboard and hub routes to maintain 350 KB shell budget**
- **Found during:** Task 2 production build verification
- **Issue:** Direct imports of `DashboardComponent` and related modules increased the initial application bundle size.
- **Fix:** Configured `loadComponent: () => import(...)` for `/dashboard` and `/hub` in `app.routes.ts`. Gzipped app shell is 331.5 KB, well within the 350 KB budget.
- **Files modified:** `apps/web/src/app/app.routes.ts`
- **Commit:** `7430a6a`

## Verification Results

- Unit tests: `pnpm --filter @hestia/web test src/app/features/dashboard/dashboard.component.spec.ts` passes 16/16 tests cleanly.
- Production build: `pnpm --filter @hestia/web build` completes with exit code 0 (`App shell 331.5 KB gzipped (budget 350 KB); magic link off, as built`).
- Visual Confirmation Gate: Formally approved by user per D-00.

## Self-Check: PASSED
- FOUND: `apps/web/src/app/features/dashboard/dashboard.component.ts`
- FOUND: `apps/web/src/app/features/dashboard/dashboard.component.spec.ts`
- FOUND: `apps/web/src/app/features/dashboard/fab/fab-quick-actions.ts`
- FOUND: `apps/web/src/app/features/dashboard/fab/fab-quick-actions-sheet.component.ts`
- FOUND: `a3433e0` (ancestor of HEAD)
- FOUND: `3ce01bf` (ancestor of HEAD)
- FOUND: `7430a6a` (ancestor of HEAD)
