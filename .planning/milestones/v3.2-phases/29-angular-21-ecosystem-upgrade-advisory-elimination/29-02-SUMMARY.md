---
phase: 29-angular-21-ecosystem-upgrade-advisory-elimination
plan: 02
subsystem: frontend
tags: [angular-21, material-21, security-audit, knip, coverage, eslint, prettier]
requires:
  - 29-01
provides:
  - Verified Angular 21 production build with intact Warm Terracotta M3 Sass theming and 303.3 KB gzipped app shell (budget 350 KB)
  - Cleaned scripts/audit-allowlist.json with all 12 Angular 19 EOL GHSAs removed (6 domutils entries only)
  - Reconciled scripts/knip-production-baseline.txt (68 -> 67 rows)
  - Zero ESLint @typescript-eslint/no-deprecated errors across all 41 spec files
affects:
  - Phase 30 (POL-01 live dark/light theming polish)
  - Phase 31 (Vitest/tooling maintenance — aware of @angular/build@21.2.34 optional vitest@^4.0.8 vs 5.0.1 peer warning)
tech-stack:
  added: []
  patterns:
    - MATERIAL_ANIMATIONS ({ animationsDisabled: true }) from @angular/material/core replacing deprecated provideNoopAnimations() in overlay-timing specs
    - TestBed.tick() replacing deprecated TestBed.flushEffects() in dashboard.component.spec.ts
key-files:
  created: []
  modified:
    - scripts/audit-allowlist.json
    - scripts/knip-production-baseline.txt
    - apps/web/src/app/app.component.spec.ts
    - apps/web/src/app/core/feedback/snackbar.service.spec.ts
    - apps/web/src/app/core/offline/offline-queue.service.spec.ts
    - apps/web/src/app/features/dashboard/dashboard.component.spec.ts
    - apps/web/src/app/features/bills/bills.component.spec.ts
    - apps/web/src/app/features/meals/services/meal-modal.service.spec.ts
    - apps/web/src/app/shell/shell.component.spec.ts
    - apps/web/src/app/shell/top-bar/household-switcher-sheet.component.spec.ts
    - apps/web/src/app/shell/top-bar/top-bar.component.spec.ts
decisions:
  - Kept apps/web/src/styles/theme.scss unchanged because @angular/material@21.2.14 compiled it with zero errors or deprecation warnings and preserved html.dark-theme, pill buttons, and 16px cards.
  - Kept apps/web/package.json unchanged (@angular/animations and explicit @angular/forms) because the app shell is 303.3 KB gzipped (46.7 KB below the 350 KB budget) and knip reported zero unused dependency issues for them.
  - Removed 1 stale knip baseline row (dependencies apps/web/package.json @angular/compiler) since test-setup.ts now imports @angular/compiler directly under AnalogJS v3.
  - Removed deprecated provideNoopAnimations() from 41 spec files and replaced TestBed.flushEffects() with TestBed.tick() to satisfy eslint --max-warnings=0; added MATERIAL_ANIMATIONS ({ animationsDisabled: true }) to the 3 specs (snackbar.service, meal-modal.service, bills.component) whose overlay close assertions resolve at 0ms in jsdom.
metrics:
  duration: ~15 min
  completed: "2026-12-23"
status: complete
actuals:
  tasks: 3
  commits: 4
---

# Phase 29 Plan 02: Build, Audit Allowlist & CI Hygiene Verification Summary

Verified the Angular 21 production build and Warm Terracotta Material 3 Sass theming at **303.3 KB gzipped** (46.7 KB under the 350 KB budget) with all M3 ratchets green, removed all 12 Angular 19.x EOL GHSAs from `scripts/audit-allowlist.json` (`audit-prod: 6 advisories, 6 allowed, 0 problems`), reconciled the Knip production baseline (68 → 67 rows), eliminated all 45 `@typescript-eslint/no-deprecated` errors across 41 spec files, and passed `test:coverage` (93.53% / 80.75% / 91.1% / 94.86%), `lint`, and `format:check`.

## Tasks Completed

| Task | Name | Commit(s) | Result |
|------|------|-----------|--------|
| 1 | Verify Material 3 Sass theming and Angular 21 production build within 350 KB shell budget | *(no source changes needed)* | Complete (`App shell 303.3 KB gzipped`, budget `350 KB`, zero Sass errors/warnings) |
| 2 | Remove all 12 Angular 19.x EOL GHSAs from `scripts/audit-allowlist.json` and pass audit gate | `df11b81` | Complete (`audit-prod: 6 advisories, 6 allowed, 0 problems`) |
| 3 | Run unit coverage thresholds and full monorepo CI hygiene gates | `8c28d0a`, `fafcc7b`, `c70ea2f` | Complete (`test:coverage`, `knip`, `check-knip-baseline`, `lint`, `format:check` all exit 0) |

## Files Modified

- `scripts/audit-allowlist.json` (`df11b81`) — removed all 12 Angular 19.x EOL GHSA entries; retained only the 6 `domutils` (`cheerio@1.2.0`) entries untouched.
- `scripts/knip-production-baseline.txt` (`8c28d0a`) — removed stale row `dependencies	apps/web/package.json	@angular/compiler` and updated `total` from `68` to `67`.
- `apps/web/src/app/**/*.spec.ts` (`fafcc7b` — 38 files, `c70ea2f` — 3 shell files) — removed deprecated `provideNoopAnimations()` imports/calls from 41 spec files, replaced `TestBed.flushEffects()` with `TestBed.tick()` in `dashboard.component.spec.ts`, and provided `{ provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } }` from `@angular/material/core` in:
  - `apps/web/src/app/core/feedback/snackbar.service.spec.ts`
  - `apps/web/src/app/features/meals/services/meal-modal.service.spec.ts`
  - `apps/web/src/app/features/bills/bills.component.spec.ts`

## Verification Results

1. **`pnpm --filter @hestia/web build` (`node scripts/build.mjs && node scripts/check-build.mjs`)**: **Exit 0**
   - `ng build --define=...` accepted cleanly by `@angular/cli@21.2.34`.
   - `apps/web/src/styles/theme.scss` compiled cleanly with zero Sass errors or deprecation warnings; `html.dark-theme`, pill buttons (`9999px`), 16px cards, and `@media (forced-colors: active)` preserved.
   - Initial total: `1.26 MB` raw / `263.26 kB` estimated transfer.
   - `check-build.mjs`: **`App shell 303.3 KB gzipped (budget 350 KB); magic link off, as built.`** (46.7 KB headroom).
   - All M3 ratchets green (zero bespoke `.css`, zero non-theme `.scss` outside `src/styles/`, zero `::ng-deep`, zero forbidden external hosts, magic-link copy strictly in lazy chunk).
   - `SHELL_BUDGET_BYTES` remained `350 * 1024`.

2. **`node scripts/audit-prod.mjs`**: **Exit 0**
   - All 12 Angular 19.x EOL GHSAs removed (`GHSA-qxh6-94w6-9r5p`, `GHSA-48r7-hpm6-gfxm`, `GHSA-39pv-4j6c-2g6v`, `GHSA-58w9-8g37-x9v5`, `GHSA-rgjc-h3x7-9mwg`, `GHSA-jhpw-976m-542j`, `GHSA-jj27-h5hq-8x99`, `GHSA-p297-fm68-3q8c`, `GHSA-hh8m-fm6v-7cvg`, `GHSA-ff3f-86qr-9cv3`, `GHSA-62vg-58rm-qff7`, `GHSA-jfgx-762w-99vr`).
   - Only 6 `domutils` (`cheerio@1.2.0`) entries remain (`GHSA-42h4-gpjh-8xhf`, `GHSA-qx47-vpjg-465w`, `GHSA-f3vc-4w2g-4762`, `GHSA-5pwf-qwq7-cwxj`, `GHSA-pvqx-4ghw-x6gp`, `GHSA-67qx-9g9r-35qr`).
   - Zero new allowlist entries added.
   - Output: **`audit-prod: 6 advisories, 6 allowed, 0 problems`**.

3. **`pnpm --filter @hestia/web test:coverage`**: **Exit 0**
   - **58/58 test files passed, 377/377 tests passed** (36.48s).
   - Coverage (`All files`): **Statements 93.53%**, **Branches 80.75%**, **Functions 91.1%**, **Lines 94.86%** (all above `85 / 80 / 80 / 85` thresholds).

4. **`pnpm knip && node scripts/check-knip-baseline.mjs`**: **Exit 0**
   - `knip-baseline: 67 rows match`.
   - Confirmed explicit `"@angular/forms": "^21.2.28"` (added in 29-01) caused zero Knip drift.

5. **`pnpm lint && pnpm format:check`**: **Exit 0**
   - `eslint --max-warnings=0 .` — **0 errors, 0 warnings** (plus targeted re-verification on the 3 files updated for `MATERIAL_ANIMATIONS`).
   - `prettier --check .` — **All matched files use Prettier code style!**

6. **Workspace typecheck (via husky pre-commit hook on every commit)**: **Exit 0** across all 7 workspace projects.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Removed 1 stale Knip baseline row (`@angular/compiler`)**
- **Found during:** Task 3 (`node scripts/check-knip-baseline.mjs`)
- **Issue:** `check-knip-baseline.mjs` failed with `0 new, 1 stale` because `test-setup.ts` now imports `@angular/compiler` directly under AnalogJS v3.
- **Fix:** Removed `dependencies	apps/web/package.json	@angular/compiler` from `scripts/knip-production-baseline.txt` and updated `total` from `68` to `67`.
- **Commit:** `8c28d0a`

**2. [Rule 3 - Blocking] Eliminated 45 `@typescript-eslint/no-deprecated` errors across 41 spec files**
- **Found during:** Task 3 (`pnpm lint`)
- **Issue:** `eslint --max-warnings=0 .` flagged 44 deprecated `provideNoopAnimations()` usages (deprecated in Angular 20.2) and 1 deprecated `TestBed.flushEffects()` in `dashboard.component.spec.ts:336`.
- **Fix:** Removed `provideNoopAnimations()` imports/calls across all 41 spec files, replaced `TestBed.flushEffects()` with `TestBed.tick()`, and added `{ provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } }` from `@angular/material/core` to the 3 specs (`snackbar.service.spec.ts`, `meal-modal.service.spec.ts`, `bills.component.spec.ts`) whose assertions check overlay dismissal immediately after `setTimeout(0)` in jsdom.
- **Commits:** `fafcc7b`, `c70ea2f`

**3. [Rule 3 - Blocking] Commitlint scope enum constraint**
- **Found during:** Committing `scripts/audit-allowlist.json`
- **Issue:** Repo commitlint only allows scopes `[web, service, shared, recurrence, matching, db, e2e, docker]`.
- **Fix:** Used unscoped `chore:` messages for root `scripts/` commits.

## Open Notes for Future Phases

- **Peer dependency warning (for Phase 31 awareness):** `@angular/build@21.2.34` declares optional peer `vitest@^4.0.8` while the repo uses `vitest@5.0.1`; tests and coverage execute cleanly with zero errors.
- **Optional cleanup (`@angular/animations`):** Still present in `apps/web/package.json` with zero usages in `apps/web/src/` after removing `provideAnimationsAsync()` (29-01) and `provideNoopAnimations()` (29-02). Left untouched because app shell is 303.3 KB gzipped (46.7 KB below budget) and `knip` passed cleanly; can be pruned in a future housekeeping pass.
- **Pre-existing non-blocking warnings:** Node engine warning (`wanted >=24 <25`, current `v26.13.1`) and jsdom `Could not parse CSS stylesheet` lines during tests.

## Self-Check: PASSED

- Commits `df11b81`, `8c28d0a`, `fafcc7b`, `c70ea2f` exist on `main`.
- `scripts/audit-allowlist.json` verified with 0 `@angular/*` entries and exactly 6 `domutils` entries.
- `scripts/knip-production-baseline.txt` verified at 67 rows.
- `STATE.md`, `ROADMAP.md`, and `state.json` were not modified by this executor.
