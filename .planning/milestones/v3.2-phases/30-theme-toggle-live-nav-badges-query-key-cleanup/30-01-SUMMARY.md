---
phase: 30-theme-toggle-live-nav-badges-query-key-cleanup
plan: 01
subsystem: ui
tags: [angular-21, signals, material-3, theming, tanstack-query, badges, vitest]
requires:
  - phase: 29-angular-21-upgrade-advisory-elimination
    provides: Angular 21 runtime, Material 3 components, Vitest harness suite
provides:
  - Inactive query-key sentinels ['inactive-*'] in BillsService and ChoresService outside HOUSEHOLD_SCOPE
  - Accessible M3 Appearance toggle (System/Light/Dark) in SettingsComponent wired to ThemeService.setPreference()
  - Live computed() lists and hub navigation badges in ShellComponent gated on activeHouseholdId()
affects:
  - settings
  - shell-navigation
  - bills-service
  - chores-service
tech-stack:
  added: []
  patterns:
    - "['inactive-*'] query-key sentinel pattern matching ListsService/MealsService/DealsService"
    - "MatButtonToggleGroup instant-apply preference control backed by ThemeService effect()"
    - "Shell-level computed() badge derivation gated on activeHouseholdId() with lazy singleton query activation"
key-files:
  created: []
  modified:
    - apps/web/src/app/features/bills/services/bills.service.ts
    - apps/web/src/app/features/bills/services/bills.service.spec.ts
    - apps/web/src/app/features/chores/services/chores.service.ts
    - apps/web/src/app/features/chores/services/chores.service.spec.ts
    - apps/web/src/app/features/settings/settings.component.ts
    - apps/web/src/app/features/settings/settings.component.spec.ts
    - apps/web/src/app/shell/shell.component.ts
    - apps/web/src/app/shell/shell.component.spec.ts
key-decisions:
  - "Placed Appearance card right after Household Profile in SettingsComponent (card index 1 of 6) for immediate discoverability."
  - "Counted overdue bills plus upcomingBills filtered by currentOccurrenceDate <= ChoresService.getTodayIso() in the hub badge so far-future bills do not inflate the badge."
  - "Activated ChoresService.getChoresQuery() and BillsService.getBillsQuery() in ShellComponent constructor so lazy singleton queries populate badges on every route."
  - "Kept settings.service.ts untouched per POL-03 scope boundary."
patterns-established:
  - "All BillsService and ChoresService inactive queries use ['inactive-*'] sentinels outside HOUSEHOLD_SCOPE."
requirements-completed:
  - POL-01
  - POL-02
  - POL-03
status: complete
actuals:
  tokens: 6090
  tasks: 3
  commits: 3
plan_head_before: 17c72b0de99c6ca3776efabe11f7a9a754f4d9f8
plan_head_after: 4e8f257ae6c56b15a28e0508ae14e49b95187ae6
duration: ~8m
completed: 2026-12-23
---

# Phase 30 Plan 01: Theme Toggle, Live Nav Badges & Query-Key Cleanup Summary

**Normalized inactive query-key sentinels in BillsService/ChoresService, added a persistent M3 Appearance toggle in Settings, and replaced ShellComponent's static badge signal with live HOUSEHOLD_SCOPE-derived counts.**

## Performance

- **Duration:** ~8m
- **Completed:** 2026-12-23
- **Tasks:** 3 / 3
- **Files modified:** 8
- **Commits:** 3

## Accomplishments

1. **POL-03 — Inactive query-key sentinels (`221b741`):** Replaced all 5 `hhId ?? 'none'` fallbacks in `BillsService` (`['inactive-bills']`, `['inactive-bill', id ?? '']`) and `ChoresService` (`['inactive-members']`, `['inactive-chores']`, `['inactive-errands']`) so unauthenticated/inactive queries stay strictly outside `HOUSEHOLD_SCOPE`. Added TDD unit specs verifying zero `['household', 'none']` cache keys (confirmed RED before fix, GREEN after).
2. **POL-01 — Appearance theme toggle in Settings (`6c3bbad`):** Added a dedicated `Appearance` `mat-card` (`data-testid="card-appearance"`) right after `Household Profile` with a text-only `MatButtonToggleGroup` (`aria-label="Appearance theme"`, `System`/`Light`/`Dark` mapped to `'auto'`/`'light'`/`'dark'`) wired directly to `ThemeService.setPreference()`. Updated `settings.component.spec.ts` card count assertion from 5 to 6 and added a `MatButtonToggleGroupHarness` spec verifying `html.dark-theme` class toggling and `localStorage` persistence under `'hestia-theme'`.
3. **POL-02 — Live nav badges in ShellComponent (`4e8f257`):** Replaced the static writable `badgeCounts` signal with a `computed()` derived from `ListsService.householdListsQuery` (`outstandingCount` sum), `ChoresService` (`overdueChores + todayChores`), and `BillsService` (`overdueBills + due-today upcomingBills` using `ChoresService.getTodayIso()`), gated on `ActiveHouseholdService.activeHouseholdId()`. Constructor invokes `getChoresQuery()` and `getBillsQuery()` so badges populate on every route. Updated `shell.component.spec.ts` with signal-backed mocks covering live derivation, future-bill exclusion, zero-hiding, household switching, and immediate sign-out reset.

## Task Commits

| Task | Description | Commit | Files |
| ---- | ----------- | ------ | ----- |
| 1 | Normalize inactive query-key sentinels in BillsService and ChoresService (POL-03) | `221b741` | `bills.service.ts`, `bills.service.spec.ts`, `chores.service.ts`, `chores.service.spec.ts` |
| 2 | Add accessible M3 Appearance toggle in SettingsComponent wired to ThemeService (POL-01) | `6c3bbad` | `settings.component.ts`, `settings.component.spec.ts` |
| 3 | Drive ShellComponent lists and hub badges from live HOUSEHOLD_SCOPE queries (POL-02) | `4e8f257` | `shell.component.ts`, `shell.component.spec.ts` |

## Verification Results

- `pnpm --filter @hestia/web test -- src/app/features/bills/services/bills.service.spec.ts src/app/features/chores/services/chores.service.spec.ts`: **PASS** (2 files, 17 tests; verified RED prior to fix)
- `pnpm --filter @hestia/web test -- src/app/features/settings/settings.component.spec.ts src/app/core/theme/theme.service.spec.ts`: **PASS** (2 files, 17 tests)
- `pnpm --filter @hestia/web test -- src/app/shell/shell.component.spec.ts`: **PASS** (1 file, 7 tests)
- `pnpm --filter @hestia/web typecheck` (via workspace pre-commit hook on all 3 commits): **PASS**
- `pnpm --filter @hestia/web test:coverage`: **PASS** (58/58 test files, 380/380 tests; Statements `93.59%`, Branches `80.77%`, Functions `91.14%`, Lines `94.88%`)
- `pnpm --filter @hestia/web build`: **PASS** (App shell `311.3 KB` gzipped vs `350 KB` budget; M3 ratchets clean)
- `pnpm knip && node scripts/check-knip-baseline.mjs`: **PASS** (`knip-baseline: 67 rows match`)
- `pnpm lint`: **PASS** (`eslint --max-warnings=0 .`)
- `pnpm format:check`: **PASS** (`All matched files use Prettier code style!`)

## Deviations from Plan

None — plan executed as written. During Task 1 commit, ESLint flagged an unnecessary `async` keyword on the new `bills.service.spec.ts` test callback (removed inline), and commit messages were formatted to satisfy repository `commitlint` rules (`web` scope, subject <= 71 chars, body lines <= 100 chars).

## Threat Surface & Stub Scan

- No stubs, TODOs, or placeholders introduced.
- Threat mitigations `T-30-01` (inactive sentinel keys outside `HOUSEHOLD_SCOPE`), `T-30-02` (`ThemeService.setPreference()` input sanitization), and `T-30-03` (`badgeCounts` gated on `activeHouseholdId()`) are implemented and covered by passing unit/harness tests.
- No new security surface introduced outside the plan's `<threat_model>`.

## Self-Check: PASSED

- All 8 modified source/spec files exist and are committed in `221b741`, `6c3bbad`, `4e8f257`.
- `git rev-list --count 17c72b0de99c6ca3776efabe11f7a9a754f4d9f8..HEAD` = `3`.
- `STATE.md`, `ROADMAP.md`, and `state.json` were intentionally not modified by this executor.
