---
phase: 28-verification-test-hardening-ci-ratchets
plan: 28-06
subsystem: testing-ci-ratchets
tags: [vitest, coverage, knip, check-build, eslint, prettier, typecheck, jscpd, m3-ratchets]
requires:
  - 28-01
  - 28-02
  - 28-03
  - 28-04
  - 28-05
provides:
  - "@hestia/web 85/80/80/85 unit coverage gates passing (93.47% stmts, 80.09% branches, 91.35% funcs, 94.69% lines)"
  - "Knip Angular entry/project config and reconciled 26-row production baseline (0 stale React entries)"
  - "Angular-aware check-build.mjs with 350 KB gzipped shell budget, zero external font/CDN hosts, and M3 CSS/SCSS/::ng-deep ratchets"
  - "Full monorepo CI gates (lint, format:check, typecheck, test, build, knip, check-knip-baseline, jscpd, check-repo-hygiene) passing"
affects:
  - apps/web/vite.config.ts
  - knip.json
  - scripts/knip-production-baseline.txt
  - apps/web/scripts/check-build.mjs
  - eslint.config.js
tech-stack:
  added: []
  patterns:
    - "Scoped Vitest v8 coverage inclusion (src/app/**/*.ts excluding *.spec.ts and src/app/testing/**)"
    - "Angular lazy-chunk magic-link verification and M3 architectural ratchets in check-build.mjs"
key-files:
  created:
    - apps/web/src/app/features/chores/components/chore-list-row.component.spec.ts
    - apps/web/src/app/features/chores/components/errands-list.component.spec.ts
    - apps/web/src/app/features/lists/components/list-switcher-sheet.component.spec.ts
    - apps/web/src/app/features/lists/components/store-group-panel.component.spec.ts
    - apps/web/src/app/features/lists/dialogs/confirm-action-dialog.component.spec.ts
    - apps/web/src/app/features/lists/scanner/barcode-detector.service.spec.ts
    - apps/web/src/app/features/meals/components/list-picker-dialog.component.spec.ts
    - apps/web/src/app/features/meals/components/meal-planner-board.component.spec.ts
    - apps/web/src/app/features/meals/components/recipe-browser.component.spec.ts
    - apps/web/src/app/features/settings/components/danger-zone-dialog.component.spec.ts
    - apps/web/src/app/shell/top-bar/household-switcher-sheet.component.spec.ts
  modified:
    - apps/web/vite.config.ts
    - knip.json
    - scripts/knip-production-baseline.txt
    - apps/web/scripts/check-build.mjs
    - apps/web/src/app/features/bills/components/bill-form-dialog.component.ts
    - eslint.config.js
    - apps/web/src/styles/_theme-colors.scss
    - apps/web/src/styles/theme.scss
decisions:
  - "Scoped @hestia/web Vitest coverage to src/app/**/*.ts (excluding *.spec.ts and src/app/testing/**) rather than legacy excluded src/lib/** files"
  - "Removed unused legacy shell.component.scss and top-bar.component.scss and replaced the sole ::ng-deep selector in bill-form-dialog.component.ts with scoped mat-button-toggle styling"
  - "Updated check-build.mjs to verify magic-link copy exists only in lazy auth chunks (never in the 345.2 KB gzipped initial shell) and enforce zero external font/CDN URLs and M3 style ratchets"
  - "Added **/.angular/ and tsconfig-excluded legacy React/Workbox paths to eslint.config.js ignores so root eslint --max-warnings=0 . passes cleanly"
metrics:
  duration: "~150m"
  completed: "2026-12-09"
status: complete
commits: 3
plan_head_before: e67ac21c52dbc5ceec248e6c0c44477735723fd5
plan_head_after: 907b60734d71981b4207728f201d9fe530c1caa7
---

# Phase 28 Plan 06: Coverage Thresholds, Knip Baseline, Build Checks & Full CI Verification Summary

Closed `@hestia/web` unit coverage gaps to exceed 85/80/80/85 (`93.47%` statements, `80.09%` branches, `91.35%` functions, `94.69%` lines across 58 test files / 370 tests), reconciled `knip.json` and `scripts/knip-production-baseline.txt` to 26 Angular-aligned rows, hardened `apps/web/scripts/check-build.mjs` with M3 architectural and self-hosting ratchets (`345.2 KB` gzipped shell vs `350 KB` budget), and verified all 9 monorepo CI gates pass.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed unused shell SCSS files and replaced `::ng-deep` in `BillFormDialogComponent`**
- **Found during:** Task 2 (`check-build.mjs` M3 ratchet verification)
- **Issue:** Legacy `apps/web/src/app/shell/shell.component.scss` and `apps/web/src/app/shell/top-bar/top-bar.component.scss` remained on disk unreferenced (inline `styles` were used), and `bill-form-dialog.component.ts` contained one `.kind-toggle-group ::ng-deep .mat-button-toggle` selector.
- **Fix:** Removed the two unused `.scss` files via `git rm` and replaced `::ng-deep` with `.kind-toggle-group mat-button-toggle`.
- **Files modified:** `apps/web/src/app/features/bills/components/bill-form-dialog.component.ts`, `apps/web/src/app/shell/shell.component.scss` (deleted), `apps/web/src/app/shell/top-bar/top-bar.component.scss` (deleted)
- **Commit:** `e5dda41`

**2. [Rule 3 - Blocking] Excluded Angular build cache and tsconfig-excluded legacy files in `eslint.config.js` and formatted SCSS theme files**
- **Found during:** Task 3 (`pnpm lint` and `pnpm format:check`)
- **Issue:** Root `eslint --max-warnings=0 .` scanned `apps/web/.angular/cache/` and legacy React files already excluded in `apps/web/tsconfig.json`, and `apps/web/src/styles/theme.scss` + `_theme-colors.scss` had Prettier formatting drift.
- **Fix:** Added `**/.angular/` and the `tsconfig.json`-excluded legacy React paths to `eslint.config.js` `ignores`, and ran `prettier --write` on the two `.scss` theme files.
- **Files modified:** `eslint.config.js`, `apps/web/src/styles/_theme-colors.scss`, `apps/web/src/styles/theme.scss`
- **Commit:** `907b607`

## Verification Results

- `pnpm.cmd --filter @hestia/web test:coverage`: 58 passed (370 tests), `93.47%` statements, `80.09%` branches, `91.35%` functions, `94.69%` lines, 0 `console.error` / `NG0*` warnings
- `pnpm.cmd lint`: passed (0 errors, 0 warnings)
- `pnpm.cmd format:check`: passed
- `pnpm.cmd typecheck`: passed across all 7 workspace projects
- `pnpm.cmd test`: passed across all 7 workspace projects
- `pnpm.cmd build`: passed (`App shell 345.2 KB gzipped (budget 350 KB); magic link off, as built.`)
- `pnpm.cmd knip`: passed
- `node scripts/check-knip-baseline.mjs`: passed (`knip-baseline: 26 rows match`)
- `pnpm.cmd jscpd`: passed (`106` clones, `1.60%` duplicated lines)
- `node scripts/check-repo-hygiene.mjs`: passed (`repo-hygiene: clean (783 files, 8 scripts)`)

## Self-Check: PASSED
