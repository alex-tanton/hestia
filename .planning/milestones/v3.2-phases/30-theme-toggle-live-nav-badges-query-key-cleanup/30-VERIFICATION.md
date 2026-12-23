---
phase: 30-theme-toggle-live-nav-badges-query-key-cleanup
verified: 2026-12-23T17:09:15Z
status: passed
score: 4/4 must-haves verified
covered_files:
  - ".planning/phases/30-theme-toggle-live-nav-badges-query-key-cleanup/30-01-PLAN.md"
  - ".planning/phases/30-theme-toggle-live-nav-badges-query-key-cleanup/30-01-SUMMARY.md"
  - "apps/web/src/app/features/bills/services/bills.service.spec.ts"
  - "apps/web/src/app/features/bills/services/bills.service.ts"
  - "apps/web/src/app/features/chores/services/chores.service.spec.ts"
  - "apps/web/src/app/features/chores/services/chores.service.ts"
  - "apps/web/src/app/features/settings/settings.component.spec.ts"
  - "apps/web/src/app/features/settings/settings.component.ts"
  - "apps/web/src/app/shell/shell.component.spec.ts"
  - "apps/web/src/app/shell/shell.component.ts"
covered_digest: "v3:sha256:cd548e168644cc171bcf9cc076ca27ebfd5f594efc0a213adba546832aa76c87"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 30: Theme Toggle, Live Nav Badges & Query-Key Cleanup Verification Report

**Phase Goal:** Close all three remaining v3.1 live-wiring and consistency polish items in `apps/web` — Appearance theme toggle in Settings (`POL-01`), live `HOUSEHOLD_SCOPE`-derived navigation badges in `ShellComponent` (`POL-02`), and inactive query-key sentinel cleanup in `BillsService`/`ChoresService` (`POL-03`).
**Verified:** 2026-12-23T17:09:15Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Users can switch Appearance between System, Light, and Dark in `/settings`, immediately updating `html.dark-theme` and persisting the preference in `localStorage` under `'hestia-theme'` via `ThemeService.setPreference()`. | ✓ VERIFIED | `settings.component.ts` renders `data-testid="card-appearance"` with `mat-button-toggle-group` (`aria-label="Appearance theme"`, `data-testid="appearance-toggle-group"`) bound to `themeService.preference()` and `onThemePreferenceChange($event.value)` → `this.themeService.setPreference(preference)`. `ThemeService` validates input, persists `'hestia-theme'`, and toggles `document.documentElement.classList` (`'dark-theme'`) via `effect()`. Exercised by passing `MatButtonToggleGroupHarness` test in `settings.component.spec.ts` (9/9 passed). |
| 2 | `ShellComponent` displays live `lists` (sum of `outstandingCount`) and `hub` (overdue + today chores plus overdue + due-today bills) badge counts derived from `HOUSEHOLD_SCOPE` queries, hides badges when count is 0, and resets cleanly to 0 when switching households or signing out. | ✓ VERIFIED | `shell.component.ts` defines `badgeCounts = computed(...)` gated on `this.activeHousehold?.activeHouseholdId()`, sums `householdListsQuery.data()` `outstandingCount`, sums `overdueChores + todayChores + overdueBills + upcomingBills (currentOccurrenceDate <= todayIso)`, activates `getChoresQuery()` and `getBillsQuery()` in `constructor()`, and binds `[matBadge]`/`[matBadgeHidden]` on both desktop rail (lines 75–77) and mobile bottom bar (lines 133–135). Exercised by passing `MatBadgeHarness` tests in `shell.component.spec.ts` (7/7 passed) covering derivation, future-bill exclusion, zero-hiding, sign-out reset, and household switch. |
| 3 | `bills.service.ts` and `chores.service.ts` use `['inactive-*']` query-key sentinels instead of `hhId ?? 'none'` when `activeHouseholdId` is null (or `billId` is null), keeping inactive queries outside `HOUSEHOLD_SCOPE`. | ✓ VERIFIED | `Select-String` confirms 0 occurrences of `?? 'none'` remain in either service. `bills.service.ts` uses `['inactive-bills']` (line 141) and `['inactive-bill', id ?? '']` (line 159); `chores.service.ts` uses `['inactive-members']` (line 179), `['inactive-chores']` (line 200), and `['inactive-errands']` (line 220). Verified by passing cache-key assertions in `bills.service.spec.ts` (9/9 passed) and `chores.service.spec.ts` (8/8 passed). |
| 4 | Unit and component harness specs verify theme toggle behavior, live badge derivation/hiding/reset, and inactive sentinel query keys. | ✓ VERIFIED | Re-ran all 4 modified spec files directly: 4/4 test files passed, 33/33 tests passed in 11.46s. |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `apps/web/src/app/features/bills/services/bills.service.ts` | Inactive query-key sentinels `['inactive-bills']` and `['inactive-bill', id ?? '']` | ✓ VERIFIED | Exists, substantive, zero `?? 'none'`, `enabled` guards intact. |
| `apps/web/src/app/features/chores/services/chores.service.ts` | Inactive query-key sentinels `['inactive-members']`, `['inactive-chores']`, `['inactive-errands']` | ✓ VERIFIED | Exists, substantive, zero `?? 'none'`, `enabled` guards intact. |
| `apps/web/src/app/features/settings/settings.component.ts` | `Appearance` `mat-card` with accessible `mat-button-toggle-group` wired to `ThemeService.setPreference()` | ✓ VERIFIED | Exists, substantive, wired to `ThemeService`, card index 1 of 6, single `h2`, zero `::ng-deep` / `.css` files. |
| `apps/web/src/app/shell/shell.component.ts` | Live `computed()` `badgeCounts` signal derived from `ListsService`, `ChoresService`, and `BillsService` gated on `activeHouseholdId()` | ✓ VERIFIED | Exists, substantive, wired to both desktop rail and mobile bottom bar templates. |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `settings.component.ts` | `core/theme/theme.service.ts` | `inject(ThemeService)`, `[value]="themeService.preference()"`, `(change)="onThemePreferenceChange($event.value)"` | ✓ WIRED | Delegates directly to `this.themeService.setPreference(preference)`. |
| `shell.component.ts` | `features/lists/services/lists.service.ts` | `inject(ListsService, { optional: true })`, `householdListsQuery.data()` `outstandingCount` sum | ✓ WIRED | Computed reacts to `listsService?.householdListsQuery.data()`. |
| `shell.component.ts` | `features/chores/services/chores.service.ts` | `inject(ChoresService, { optional: true })`, constructor calls `getChoresQuery()`, computed sums `overdueChores + todayChores` | ✓ WIRED | Activated in `constructor()`, read reactively in `badgeCounts` computed. |
| `shell.component.ts` | `features/bills/services/bills.service.ts` | `inject(BillsService, { optional: true })`, constructor calls `getBillsQuery()`, computed sums `overdueBills + due-today upcomingBills` | ✓ WIRED | Activated in `constructor()`, filters `upcomingBills` by `bill.currentOccurrenceDate <= todayIso`. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| --- | --- | --- | --- | --- |
| `settings.component.ts` | `themeService.preference()` | `ThemeService._preference` initialized from `localStorage['hestia-theme']` | Yes | ✓ FLOWING |
| `shell.component.ts` | `badgeCounts().lists` | `ListsService.householdListsQuery.data()` (`HOUSEHOLD_SCOPE` query) | Yes | ✓ FLOWING |
| `shell.component.ts` | `badgeCounts().hub` | `ChoresService` (`overdueChores`, `todayChores`, `getTodayIso`) + `BillsService` (`overdueBills`, `upcomingBills`) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| Zero `?? 'none'` in `bills.service.ts` and `chores.service.ts` | `Select-String -Path bills.service.ts,chores.service.ts -Pattern "\?\? 'none'"` | 0 matches | ✓ PASS |
| Diff strictly scoped to Phase 30 plan files | `git diff 17c72b0..4e8f257 --stat` | 8 expected files, 248 insertions / 24 deletions (3 commits: `221b741`, `6c3bbad`, `4e8f257`) | ✓ PASS |
| Phase 30 unit & CDK harness specs | `pnpm --filter @hestia/web test -- src/app/features/bills/services/bills.service.spec.ts src/app/features/chores/services/chores.service.spec.ts src/app/features/settings/settings.component.spec.ts src/app/shell/shell.component.spec.ts` | 4/4 files passed, 33/33 tests passed (11.46s) | ✓ PASS |
| Shell badge template bindings | `Select-String -Path shell.component.ts -Pattern "matBadge|getBadgeCount"` | Bound on both desktop rail (lines 75–77) and mobile bottom bar (lines 133–135) | ✓ PASS |

*Note:* Full-suite `pnpm --filter @hestia/web test:coverage` (58/58 files, 380/380 tests; 93.59/80.77/91.14/94.88), `build` (311.3 KB gz vs 350 KB budget), `knip`, `lint`, and `format:check` were already executed and passed on commit `4e8f257` during `30-01` execution (not re-run per instructions; no discrepancy found).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| POL-01 | `30-01-PLAN.md` | Manual Appearance toggle (`System` / `Light` / `Dark`) in Settings wired to `ThemeService.setPreference()`, persisting across reloads and toggling `dark-theme` immediately | ✓ SATISFIED | `settings.component.ts`, `theme.service.ts`, `settings.component.spec.ts` (9/9 passed) |
| POL-02 | `30-01-PLAN.md` | Live `ShellComponent` navigation badges for `lists` and `hub` derived from `HOUSEHOLD_SCOPE`, hidden at 0, reset on household switch / sign-out | ✓ SATISFIED | `shell.component.ts`, `shell.component.spec.ts` (7/7 passed) |
| POL-03 | `30-01-PLAN.md` | `bills.service.ts` and `chores.service.ts` replace `hhId ?? 'none'` with `['inactive-*']` sentinels | ✓ SATISFIED | `bills.service.ts`, `chores.service.ts`, `bills.service.spec.ts` (9/9), `chores.service.spec.ts` (8/8) |

### Anti-Patterns Found

None. Zero `TBD`/`FIXME`/`XXX`/`TODO`/`HACK` markers, zero `::ng-deep`, zero `.css`/`.scss` files modified or created. Only unrelated matches were a docstring format string (`$X,XXX.XX` in `bills.service.ts:69`) and two HTML input `placeholder=` attributes in `settings.component.ts:90,100`.

### Human Verification Required

None. All phase behaviors have automated unit and CDK component harness coverage that passed in this verification run.

---

_Verified: 2026-12-23T17:09:15Z_
_Verifier: the agent (gsd-verifier)_
