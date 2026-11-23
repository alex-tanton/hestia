---
id: "261123-m4q"
type: "quick"
slug: "reset-frontend-to-clean-slate-by-deletin"
title: "Reset frontend to clean slate by deleting all screens and UI components"
created: "2026-11-23"
status: complete
---

# Quick Task Summary: Reset Frontend to Clean Slate

Reset the entire frontend UI in `apps/web` to provide a clean slate for starting fresh, removing all legacy screens, pillar routes, and complex UI components while keeping the application compiling, tested, and ready for new frontend development.

## Changes Made

1. **Deleted Legacy Screens and UI Components**:
   - Removed `apps/web/src/screens/` completely (all pillar screens, onboarding, settings, deals, dashboard).
   - Removed `apps/web/src/pillars/` completely (all pillar sub-route wrappers).
   - Removed feature UI components in `apps/web/src/components/` (`bills`, `chores`, `dashboard`, `errands`, `lists`, `md`, `meals`, `shell`, `ui`).
   - Removed obsolete screen-specific stylesheets (`meals.css`, `bills.css`, `chores.css`, `deals.css`, `lists.css`, `settings.css`).
   - Removed untracked spike scripts and visual verification tests.

2. **Clean Starter Shell**:
   - Added minimal, clean starter screen at `apps/web/src/screens/StarterScreen.tsx`.
   - Replaced `apps/web/src/routes.tsx` with a clean router mounting the starter screen at all routes (`*`).
   - Added minimal headless `ToastProvider` and `useToast` in `apps/web/src/components/ui/Toast.tsx` for client services.
   - Added minimal `ErrorBoundary` and `ErrorState` fallbacks in `apps/web/src/components/states/`.
   - Updated `apps/web/src/App.tsx` and `apps/web/src/App.test.tsx` for the clean starter shell.

3. **Validation & Verification**:
   - `pnpm typecheck`: All 7 packages passed `tsc --noEmit` with zero errors.
   - `pnpm test`: All 103 test files (1,558 tests) passed across the monorepo (`@hestia/web` 302/302 passed).
   - `pnpm --filter @hestia/web build`: Successfully produced optimized client bundle within budget.
