# Phase 30: Theme Toggle, Live Nav Badges & Query-Key Cleanup - Research

**Researched:** 2026-12-23
**Domain:** Angular 21 Signals, Material Design 3 theming, TanStack Angular Query cache keys & live shell badge derivation
**Confidence:** HIGH

## Summary

Phase 30 closes the three remaining live-wiring and consistency polish items from v3.1 on top of the freshly completed Angular 21 upgrade (Phase 29):

1. **POL-01 (Appearance toggle in Settings):** `ThemeService` already exists at `apps/web/src/app/core/theme/theme.service.ts` with `ThemePreference = 'light' | 'dark' | 'auto'`, readonly signals `preference()` and `isDark()`, `setPreference(pref)`, `localStorage` persistence under `'hestia-theme'`, `matchMedia('(prefers-color-scheme: dark)')` listener, and an `effect()` toggling `html.dark-theme`. It is currently **not injected or rendered anywhere in Settings** (only unit-tested in `theme.service.spec.ts`). Wiring an accessible Material 3 control (`mat-button-toggle-group` or `mat-radio-group`) with `System` / `Light` / `Dark` options mapped to `'auto'` / `'light'` / `'dark'` directly to `ThemeService.setPreference()` satisfies POL-01 cleanly.
2. **POL-02 (Live `lists` and `hub` nav badges in `ShellComponent`):** `ShellComponent` currently holds a static placeholder signal `readonly badgeCounts = signal<Record<'lists' | 'hub', number>>({ lists: 0, hub: 0 })` wired to `[matBadge]` on both the desktop rail and mobile bottom bar. All underlying `HOUSEHOLD_SCOPE` queries already exist in singleton services: `ListsService.householdListsQuery` (whose `ShoppingList` items carry `outstandingCount`), `ChoresService.getChoresQuery()` (exposing `overdueChores()` and `todayChores()`), and `BillsService.getBillsQuery()` (exposing `overdueBills()` and `upcomingBills()`). Replacing the static signal with a `computed()` gated on `activeHouseholdId()` ensures live updates, zero-hiding via existing `[matBadgeHidden]="!getBadgeCount(item.badgeKey)"`, and instant reset on household switch or sign-out.
3. **POL-03 (`['inactive-*']` query-key sentinels in `bills.service.ts` and `chores.service.ts`):** `lists.service.ts`, `meals.service.ts`, and `deals.service.ts` all use `['inactive-<resource>', ...]` sentinels when `activeHouseholdId()` is null, while `bills.service.ts` (2 sites) and `chores.service.ts` (3 sites) still call `queryKeys.*(hhId ?? 'none')`, which puts `'none'` under `HOUSEHOLD_SCOPE` (`['household', 'none', ...]`). (Note: `settings.service.ts` uses a third variant `['<resource>', 'inactive']`; out of scope for POL-03 unless explicitly desired, flagged as an open note.)

**Primary recommendation:** Wire `ThemeService` via `mat-button-toggle-group` in `SettingsComponent`, replace `ShellComponent.badgeCounts` with a `computed()` derived from `ListsService.householdListsQuery` + `ChoresService` + `BillsService` gated on `activeHouseholdId()`, and replace all 5 `hhId ?? 'none'` calls in `bills.service.ts` and `chores.service.ts` with `['inactive-*']` sentinels.

## Project Constraints (from GEMINI.md / Repo Ratchets)

- `GEMINI.md` contains no extra rules beyond its heading.
- **Architectural ratchets enforced by `apps/web/scripts/check-build.mjs`** `[VERIFIED: apps/web/scripts/check-build.mjs:113-126]`:
  - Zero `.css` files in `apps/web/src/`.
  - Zero `.scss` files outside `apps/web/src/styles/`.
  - Zero `::ng-deep` usage in `.ts`, `.scss`, or `.html`.
  - App-shell gzipped bundle budget: `350 * 1024` bytes (350 KB) `[VERIFIED: apps/web/scripts/check-build.mjs:21]`.
  - Zero external CDN/font hosts (`cdn.jsdelivr.net`, `fonts.googleapis.com`, `fonts.gstatic.com`).
- **Heading hierarchy:** `TopBarComponent` owns the single `<h1>`; feature views (including `SettingsComponent`) use `<h2>` `[VERIFIED: apps/web/src/app/features/settings/settings.component.ts:69, apps/web/src/app/shell/top-bar/top-bar.component.ts:36]`.
- **Coverage thresholds** `[VERIFIED: apps/web/vitest.config.ts:36]`:
  - `statements: 85, branches: 80, functions: 80, lines: 85`.
- **Component styles:** Use inline `styles` template strings with `--mat-sys-*` CSS variables and Warm Terracotta fallbacks matching existing components.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| POL-01 | User can manually select Appearance (`System` / `Light` / `Dark`) in Settings via an accessible Material 3 control wired directly to `ThemeService.setPreference()`, persisting across reloads and immediately toggling `dark-theme` without page refresh. | `ThemeService` already implements all persistence, `matchMedia`, and `html.dark-theme` class toggling. Only UI wiring in `SettingsComponent` + harness specs are missing. |
| POL-02 | `ShellComponent` displays live navigation badge counts for `lists` (active unbought item count) and `hub` (due/overdue chores and bills count) derived from `HOUSEHOLD_SCOPE` queries, hiding badges when zero and resetting cleanly on household switch or sign-out. | `ShoppingList.outstandingCount` on `ListsService.householdListsQuery`, `ChoresService.overdueChores()`/`todayChores()`, and `BillsService.overdueBills()`/`upcomingBills()` already exist. Gate on `ActiveHouseholdService.activeHouseholdId()`. |
| POL-03 | `bills.service.ts` and `chores.service.ts` replace `hhId ?? 'none'` query-key fallbacks with `['inactive-*']` sentinels matching the rest of `apps/web`'s household services, preventing accidental cross-household or unauthenticated cache key collisions. | Exact 5 sites identified: `bills.service.ts:138,156` and `chores.service.ts:183,203,222`. Match `lists`/`meals`/`deals` `['inactive-*']` pattern. |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Appearance preference state & DOM class (`dark-theme`) | Browser / Client (`ThemeService`) | `localStorage` (`'hestia-theme'`) | Pure client preference; persists locally and applies via `effect()` on `document.documentElement.classList`. |
| Appearance selector UI (`System` / `Light` / `Dark`) | Browser / Client (`SettingsComponent`) | — | Accessible Material 3 toggle group on `/settings` calling `ThemeService.setPreference()`. |
| Live nav badge counts (`lists`, `hub`) | Browser / Client (`ShellComponent`) | TanStack Query Cache (`HOUSEHOLD_SCOPE`) | Derived reactively via `computed()` from singleton feature services backed by household-scoped queries. |
| Household query-key isolation | Browser / Client (`BillsService`, `ChoresService`) | TanStack Query Cache | Prevents `'none'` from polluting `['household', ...]` namespace when unauthenticated or without an active household. |

## Standard Stack

All required packages are already installed in `apps/web/package.json` `[VERIFIED: apps/web/package.json:14-39]` — **no new external packages are needed for Phase 30**.

### Core (Already Installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@angular/core` | `^21.2.28` | Signals (`computed`, `effect`, `inject`) | Repo runtime |
| `@angular/material` | `^21.2.14` | `MatButtonToggleModule` (or `MatRadioModule`), `MatBadgeModule`, `MatCardModule`, `MatIconModule` | Strict M3 UI architecture |
| `@angular/cdk` | `^21.2.14` | `TestbedHarnessEnvironment`, `MatButtonToggleGroupHarness`, `MatBadgeHarness` | Existing test harness convention |
| `@tanstack/angular-query` | `^5.108.9` | `injectQuery`, `QueryClient`, `removeQueries` | Existing server-state layer |
| `vitest` | `5.0.1` | Unit & component harness test runner | Configured in `apps/web/vitest.config.ts` |

## Package Legitimacy Audit

No external packages are installed in Phase 30. All dependencies already exist in `apps/web/package.json`.

## Detailed Findings by Requirement

### POL-01: Theme Toggle in Settings

**Existing `ThemeService` (`apps/web/src/app/core/theme/theme.service.ts`)** `[VERIFIED: apps/web/src/app/core/theme/theme.service.ts:1-69]`:
- Type: `export type ThemePreference = 'light' | 'dark' | 'auto';` (line 3)
- Storage key: `private readonly storageKey = 'hestia-theme';` (line 8)
- `mediaQuery`: `window.matchMedia('(prefers-color-scheme: dark)')` with `'change'` listener that re-resolves only when `this.preference() === 'auto'` (lines 9-29).
- Readonly signals: `readonly preference = this._preference.asReadonly();` and `readonly isDark = this._isDark.asReadonly();` (lines 14-18).
- DOM sync: `effect()` adds/removes `'dark-theme'` on `this.document.documentElement.classList` (lines 31-39).
- Mutation API: `setPreference(pref: ThemePreference): void` sanitizes unknown strings to `'auto'`, writes to `localStorage` inside `try/catch`, and updates `_isDark` (lines 42-52).
- Initializer: `getInitialPreference()` reads `localStorage.getItem('hestia-theme')` and falls back to `'auto'` (lines 54-61).

**Material 3 Dark Theme CSS (`apps/web/src/styles/theme.scss`)** `[VERIFIED: apps/web/src/styles/theme.scss:50-63]`:
```scss
html {
  color-scheme: light;
  @include mat.theme($light-theme);
  @include mat.system-level-colors($light-theme);
}

html.dark-theme {
  color-scheme: dark;
  @include mat.system-level-colors($dark-theme);
}
```
Toggling `dark-theme` on `<html>` immediately switches `color-scheme` and all `--mat-sys-*` system-level color tokens without a page reload.

**Registered icons (`apps/web/src/app/core/icons/icons.ts`)** `[VERIFIED: apps/web/src/app/core/icons/icons.ts:5-103]`:
- `light_mode` and `dark_mode` **are** registered.
- No `brightness_auto`, `contrast`, or `devices` icon is registered. Either omit icons on the toggle buttons (clean text labels: `System`, `Light`, `Dark`) or only use registered icons. Text-only `mat-button-toggle` buttons keep the bundle clean and avoid adding unused SVGs.

**SettingsComponent (`apps/web/src/app/features/settings/settings.component.ts`)** `[VERIFIED: apps/web/src/app/features/settings/settings.component.ts:1-564]`:
- Currently renders 5 `mat-card.surface-card` cards:
  1. `data-testid="card-household-profile"` (`Household Profile`)
  2. `data-testid="card-favorite-stores"` (`Favorite Stores`)
  3. `data-testid="card-push-notifications"` (`Push Notifications`)
  4. `data-testid="card-members-invites"` (`Members & Invites`)
  5. `data-testid="card-danger-zone"` (`Danger Zone`)
- **Recommended control:** Add a dedicated `Appearance` card (`data-testid="card-appearance"`) containing an accessible `<mat-button-toggle-group>` with `aria-label="Appearance theme"` and three `<mat-button-toggle>` options:
  - `value="auto"` → label `System`
  - `value="light"` → label `Light`
  - `value="dark"` → label `Dark`
  - Bound to `[value]="themeService.preference()"` and `(change)="onThemePreferenceChange($event.value)"` calling `this.themeService.setPreference(pref)`.
- **Why `mat-button-toggle-group` over `mat-select`:** Matches M3 segmented button pattern for 3 mutually exclusive instant-apply options, provides built-in keyboard arrow navigation and `aria-checked`, and avoids extra save button ambiguity.
- **Test impact:** `apps/web/src/app/features/settings/settings.component.spec.ts:242-254` asserts `expect(cards.length).toBe(5)` and checks card indices `[0]`–`[4]` by title! Update that test to `6` and check the new `Appearance` card title.

---

### POL-02: Live Nav Badges in `ShellComponent`

**Current state (`apps/web/src/app/shell/shell.component.ts`)** `[VERIFIED: apps/web/src/app/shell/shell.component.ts:296-380]`:
- `NAV_DESTINATIONS` `[VERIFIED: apps/web/src/app/shell/navigation/nav-destinations.ts:11-45]` already defines `badgeKey: 'lists'` on `/lists` and `badgeKey: 'hub'` on `/hub`.
- Both the desktop rail (lines 68-74) and mobile bottom bar (lines 126-132) already bind:
  ```html
  [matBadge]="getBadgeCount(item.badgeKey)"
  [matBadgeHidden]="!getBadgeCount(item.badgeKey)"
  matBadgeSize="small"
  ```
- `badgeCounts` is currently a static writable signal:
  ```ts
  readonly badgeCounts = signal<Record<'lists' | 'hub', number>>({
    lists: 0,
    hub: 0,
  });
  ```
- `getBadgeCount(key?: 'lists' | 'hub'): number | null` returns `count > 0 ? count : null`.

**Live data sources (all already exist as singleton `HOUSEHOLD_SCOPE` services):**
1. **`lists` badge (active unbought item count):**
   - `ShoppingList` schema `[VERIFIED: packages/shared/src/api/lists.ts:69-81]` includes `outstandingCount: z.int().min(0)` ("Items not yet bought") directly on the index response `GET /api/households/:id/lists`.
   - `ListsService.householdListsQuery` `[VERIFIED: apps/web/src/app/features/lists/services/lists.service.ts:127-137]` fetches all non-archived lists using `queryKeys.lists(hhId, false)` (or `['inactive-lists', false]` when `!hhId`).
   - Count formula:
     ```ts
     const lists = this.listsService?.householdListsQuery.data() ?? [];
     const listsCount = lists.reduce((sum, list) => sum + list.outstandingCount, 0);
     ```
2. **`hub` badge (due/overdue chores and bills count):**
   - `ChoresService` `[VERIFIED: apps/web/src/app/features/chores/services/chores.service.ts:109-121, 195-214]`:
     - `getChoresQuery()` is a memoized singleton query (uses `_choresQuery` cache signal).
     - `overdueChores()` and `todayChores()` already filter out `!c.isCompleted`!
     - `choresCount = overdueChores().length + todayChores().length`.
   - `BillsService` `[VERIFIED: apps/web/src/app/features/bills/services/bills.service.ts:99-109, 131-149]`:
     - `getBillsQuery()` is a memoized singleton query (uses `_billsQuery` cache signal).
     - `overdueBills()` filters `b.archivedAt === null && b.isOverdue`.
     - `upcomingBills()` filters `b.archivedAt === null && !b.isOverdue` — note this includes **all** future bills (not just due today!).
     - To count **due/overdue** bills accurately without inflating the badge with far-future bills:
       ```ts
       const todayIso = this.choresService?.getTodayIso() ?? '';
       const dueTodayBills = upcomingBills.filter((b) => b.currentOccurrenceDate <= todayIso).length;
       const billsCount = overdueBills.length + dueTodayBills;
       ```
       (Reusing `choresService.getTodayIso()` keeps the date helper single-sourced and timezone-consistent with `ChoresService`.)
3. **Important initialization note:** `ShellComponent` must invoke `this.choresService?.getChoresQuery()` and `this.billsService?.getBillsQuery()` during construction/`ngOnInit` (when injected) so those lazy singleton queries actually activate even if the user lands on `/deals` or `/settings` without visiting `/dashboard`, `/chores`, or `/bills` first. `ListsService.householdListsQuery` is a field initializer so it activates automatically on inject.
4. **Reset on household switch or sign-out:**
   - `ActiveHouseholdService.switchHousehold()` `[VERIFIED: apps/web/src/app/core/household/active-household.service.ts:76-90]` calls `this.queryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE })` before setting the new `_activeHouseholdId`.
   - `ActiveHouseholdService.clearHousehold()` `[VERIFIED: apps/web/src/app/core/household/active-household.service.ts:102-114]` calls `this.queryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE })` and sets `_activeHouseholdId.set(null)`.
   - `AuthService.purgeAndSignOut()` `[VERIFIED: apps/web/src/app/core/auth/auth.service.ts:138-157]` calls `activeHousehold?.clearHousehold()` and `this.queryClient.clear()`.
   - Gating the `badgeCounts` `computed()` on `if (!this.activeHousehold?.activeHouseholdId()) return { lists: 0, hub: 0 };` guarantees immediate zeroing on sign-out even if any mock or cached signal still holds stale data.
   - Inject `ListsService`, `ChoresService`, and `BillsService` with `{ optional: true }` (matching the existing `ActiveHouseholdService` pattern on line 294 of `shell.component.ts`).

**Test impact:**
- `apps/web/src/app/shell/shell.component.spec.ts:198-235` currently calls `component.badgeCounts.set({ lists: 3, hub: 0 })` directly. Once `badgeCounts` is a `computed()`, update the spec to provide mock `ListsService`, `ChoresService`, and `BillsService` signals and test:
  - live derivation (`lists` summing `outstandingCount` across active lists; `hub` summing overdue+today chores and overdue+due-today bills),
  - hiding badges when count is `0`,
  - resetting badges to `0` when `activeHouseholdId` switches or becomes `null` (sign-out).

---

### POL-03: Query-Key Inactive Sentinels Cleanup

**Comparison across all household services in `apps/web/src/app/`:**

| Service | File | Current Fallback Pattern | Lines |
|---------|------|-------------------------|-------|
| `ListsService` | `apps/web/src/app/features/lists/services/lists.service.ts` | `['inactive-lists', archived]`, `['inactive-list', listId]`, `['inactive-lists', false]`, `['inactive-lists', true]`, `['inactive-list']` | 91, 109, 129, 141, 155 |
| `MealsService` | `apps/web/src/app/features/meals/services/meals.service.ts` | `['inactive-meal-plan', anchorWeek]`, `['inactive-recipes', currentPage]`, `['inactive-suggestions']` | 183, 323, 349 |
| `DealsService` | `apps/web/src/app/features/deals/services/deals.service.ts` | `['inactive-flyers', currentScope]`, `['inactive-flyer-items', id ?? '', cat ?? 'all', s, String(p)]`, `['inactive-deal-search', ...]`, `['inactive-merchants']`, `['inactive-household']` | 53, 84, 134, 179, 200 |
| `BillsService` | `apps/web/src/app/features/bills/services/bills.service.ts` | **`queryKeys.bills(hhId ?? 'none')`**, **`queryKeys.bill(hhId ?? 'none', id ?? 'none')`** | **138, 156** |
| `ChoresService` | `apps/web/src/app/features/chores/services/chores.service.ts` | **`queryKeys.members(hhId ?? 'none')`**, **`queryKeys.chores(hhId ?? 'none')`**, **`queryKeys.errands(hhId ?? 'none')`** | **183, 203, 222** |
| `SettingsService` | `apps/web/src/app/features/settings/services/settings.service.ts` | `['household', 'inactive']`, `['members', 'inactive']`, `['favorite-stores', 'inactive']`, `['merchants', 'inactive']` | 40, 79, 98, 117 |

**Exact replacements required for POL-03:**

In `apps/web/src/app/features/bills/services/bills.service.ts`:
- Line 138 (`getBillsQuery`):
  ```ts
  queryKey: hhId ? queryKeys.bills(hhId) : (['inactive-bills'] as const),
  ```
- Line 156 (`getBillDetailQuery`):
  ```ts
  queryKey: hhId && id ? queryKeys.bill(hhId, id) : (['inactive-bill', id ?? ''] as const),
  ```

In `apps/web/src/app/features/chores/services/chores.service.ts`:
- Line 183 (`getMembersQuery`):
  ```ts
  queryKey: hhId ? queryKeys.members(hhId) : (['inactive-members'] as const),
  ```
- Line 203 (`getChoresQuery`):
  ```ts
  queryKey: hhId ? queryKeys.chores(hhId) : (['inactive-chores'] as const),
  ```
- Line 222 (`getErrandsQuery`):
  ```ts
  queryKey: hhId ? queryKeys.errands(hhId) : (['inactive-errands'] as const),
  ```

Notice that **none** of the `['inactive-*']` keys start with `HOUSEHOLD_SCOPE` (`['household']`), so they can never collide with or be confused for real household cache entries! Also note that in `bills.service.ts:156` checking `hhId && id` (matching `lists.service.ts:155` and `deals.service.ts:84`) ensures a missing `billId` also falls back to `['inactive-bill', '']`.

**Existing spec coverage:**
- `apps/web/src/app/features/bills/services/bills.service.spec.ts` (338 lines) — has a null-household test on line 319, but does NOT yet assert that `getBillsQuery()` / `getBillDetailQuery()` use `['inactive-bills']` / `['inactive-bill', ...]` and do NOT put anything under `HOUSEHOLD_SCOPE` (`['household', 'none']`).
- `apps/web/src/app/features/chores/services/chores.service.spec.ts` (537 lines) — sets `activeHouseholdIdSignal.set(null)` on line 438 and calls `refetch()`, but does NOT yet assert the `['inactive-members']`, `['inactive-chores']`, `['inactive-errands']` query keys.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Dark mode state & `localStorage` persistence | Custom signal/storage logic in `SettingsComponent` | Existing `ThemeService.setPreference()` | Already handles `'hestia-theme'`, `matchMedia` listener, invalid value sanitization, `try/catch`, and `html.dark-theme` class toggling. |
| Accessible 3-way segmented theme toggle | Custom `<div role="radiogroup">` with manual keyboard handlers | `@angular/material/button-toggle` (`MatButtonToggleModule`) | Built-in M3 styling, `aria-checked`, keyboard navigation, and `MatButtonToggleGroupHarness`. |
| Unbought shopping item count | Fetching every list's detail (`GET /api/lists/:id`) | Sum `ShoppingList.outstandingCount` from `ListsService.householdListsQuery` | Server already computes `outstandingCount` on every index row. |
| Overdue/today chore filtering | Reimplementing date comparison in `ShellComponent` | `ChoresService.overdueChores()` + `ChoresService.todayChores()` | Single source of truth, already excludes `isCompleted`. |

## Common Pitfalls

### Pitfall 1: Breaking `settings.component.spec.ts` Card Count Assertion
**What goes wrong:** Adding a 6th `mat-card.surface-card` (`Appearance`) in `SettingsComponent` breaks `expect(cards.length).toBe(5)` and index-based title checks (`cards[0]`–`cards[4]`) in `settings.component.spec.ts:242-254`.
**How to avoid:** Update the card count and title assertions in `settings.component.spec.ts` when adding the `Appearance` card.

### Pitfall 2: Inflating `hub` Badge With Far-Future Bills
**What goes wrong:** `BillsService.upcomingBills()` returns **every** non-overdue active bill regardless of due date (even months away). Counting `upcomingBills().length` would show bills due next month as "due" on the Hub badge.
**How to avoid:** Count `overdueBills().length` plus `upcomingBills().filter(b => b.currentOccurrenceDate <= todayIso).length` so only overdue and due-today bills appear in the `hub` badge.

### Pitfall 3: Lazy Singleton Queries Never Firing in `ShellComponent`
**What goes wrong:** `ChoresService.getChoresQuery()` and `BillsService.getBillsQuery()` are lazily created when first called. If a user opens `/deals` directly without visiting `/dashboard`, `/chores`, or `/bills`, `overdueChores()` / `overdueBills()` stay empty forever and the `hub` badge shows 0.
**How to avoid:** Call `this.choresService?.getChoresQuery()` and `this.billsService?.getBillsQuery()` inside `ShellComponent`'s constructor (or `ngOnInit`). Because both services memoize the query result signal, this triggers zero duplicate requests.

### Pitfall 4: `ShellComponent` Spec Calling `.set()` on a `computed()` Signal
**What goes wrong:** `shell.component.spec.ts:212` currently executes `component.badgeCounts.set({ lists: 3, hub: 0 })`. Converting `badgeCounts` to `computed()` breaks compilation of that spec.
**How to avoid:** Update `shell.component.spec.ts` to provide signal-backed mocks for `ListsService`, `ChoresService`, and `BillsService` and mutate those source signals instead.

### Pitfall 5: Missing `TestBed.tick()` After `ThemeService.setPreference()` in Angular 21
**What goes wrong:** `ThemeService` updates `document.documentElement.classList` inside an `effect()`. Reading `classList` synchronously after calling `setPreference()` or clicking a toggle button in a unit test can fail before effects flush.
**How to avoid:** Follow the existing pattern in `theme.service.spec.ts:44` (`TestBed.tick()`) or `fixture.detectChanges()`.

### Pitfall 6: `SettingsService` Uses `['<resource>', 'inactive']` (Inconsistent With `['inactive-*']`)
**What goes wrong:** `settings.service.ts` lines 40, 79, 98, 117 use `['household', 'inactive']`, `['members', 'inactive']`, etc. Note that `['household', 'inactive']` **does** start with `HOUSEHOLD_SCOPE` (`['household']`), unlike `['inactive-household']` in `deals.service.ts`.
**How to avoid:** Keep Phase 30 strictly scoped to POL-03 (`bills.service.ts` and `chores.service.ts`), and note `settings.service.ts` as an optional follow-up if desired (not silently expanding scope).

## Open Questions (RESOLVED)

1. **Placement of `Appearance` in `/settings`:** `RESOLVED:` Dedicated 6th `mat-card` (`data-testid="card-appearance"`) placed after `Household Profile` in `SettingsComponent`. `settings.component.spec.ts` card count assertion updated from `5` to `6`.
2. **`hub` badge bills window:** `RESOLVED:` Count `overdue + due today` (`b.currentOccurrenceDate <= todayIso`, reusing `ChoresService.getTodayIso()`), matching `overdueChores + todayChores`.
3. **`settings.service.ts` inactive key format:** `RESOLVED:` Out of scope for POL-03 (which explicitly names `bills.service.ts` and `chores.service.ts`). Tracked as a note for future cleanup because `['household', 'inactive']` shares the `HOUSEHOLD_SCOPE` prefix.

## Validation Architecture

`workflow.nyquist_validation` is `true` in `.planning/config.json`.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest `5.0.1` + `@analogjs/vitest-angular` `3.2.1` (`jsdom` `30.1.0`) |
| Config file | `apps/web/vitest.config.ts` |
| Quick run command | `pnpm --filter @hestia/web test -- <spec-path>` |
| Full suite command | `pnpm --filter @hestia/web test:coverage` |
| Typecheck command | `pnpm --filter @hestia/web typecheck` |
| Build & M3 ratchet command | `pnpm --filter @hestia/web build` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| POL-01 | `SettingsComponent` renders `Appearance` card with `System`/`Light`/`Dark` `MatButtonToggleGroup`, calls `ThemeService.setPreference()`, toggles `html.dark-theme`, persists to `localStorage` | component harness | `pnpm --filter @hestia/web test -- src/app/features/settings/settings.component.spec.ts` | ✅ (extend) |
| POL-01 | `ThemeService` initializes from `localStorage`, toggles `html.dark-theme`, responds to `auto`/`light`/`dark` | unit | `pnpm --filter @hestia/web test -- src/app/core/theme/theme.service.spec.ts` | ✅ |
| POL-02 | `ShellComponent` derives live `lists` and `hub` badges from `ListsService`, `ChoresService`, `BillsService`, hides at 0, resets to 0 on household switch / sign-out | component harness | `pnpm --filter @hestia/web test -- src/app/shell/shell.component.spec.ts` | ✅ (update) |
| POL-03 | `BillsService` uses `['inactive-bills']` / `['inactive-bill', ...]` when `activeHouseholdId` is null (no `['household', 'none']` key) | unit | `pnpm --filter @hestia/web test -- src/app/features/bills/services/bills.service.spec.ts` | ✅ (extend) |
| POL-03 | `ChoresService` uses `['inactive-members']` / `['inactive-chores']` / `['inactive-errands']` when `activeHouseholdId` is null (no `['household', 'none']` key) | unit | `pnpm --filter @hestia/web test -- src/app/features/chores/services/chores.service.spec.ts` | ✅ (extend) |

### Sampling Rate
- **Per task commit:** `pnpm --filter @hestia/web test -- <changed-spec>`
- **Per wave merge:** `pnpm --filter @hestia/web test:coverage && pnpm --filter @hestia/web typecheck`
- **Phase gate:** Full suite green with 85/80/80/85 coverage + `pnpm --filter @hestia/web build` passing M3 ratchets.

### Wave 0 Gaps
None — existing Vitest + Angular CDK harness test infrastructure covers all Phase 30 requirements.

## Security Domain

`security_enforcement` is enabled (`security_asvs_level: 1`).

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V4 Access Control / Tenant Isolation | yes | POL-03 ensures unauthenticated/inactive queries never enter `HOUSEHOLD_SCOPE` (`['household', ...]`), preventing cross-household or `'none'` cache key collisions. POL-02 resets badge counts on household switch and sign-out. |
| V5 Input Validation | yes | `ThemeService.setPreference()` already sanitizes any non-`'light'`/`'dark'` input to `'auto'`. |
| V2 / V3 / V6 | no | No auth, session, or crypto changes in this phase. |

## Sources

### Primary (HIGH confidence — all read directly from repo this session)
- `apps/web/src/app/core/theme/theme.service.ts` (lines 1-69)
- `apps/web/src/app/core/theme/theme.service.spec.ts` (lines 1-92)
- `apps/web/src/styles/theme.scss` (lines 1-102)
- `apps/web/src/app/features/settings/settings.component.ts` (lines 1-564)
- `apps/web/src/app/features/settings/settings.component.spec.ts` (lines 1-477)
- `apps/web/src/app/shell/shell.component.ts` (lines 1-414)
- `apps/web/src/app/shell/shell.component.spec.ts` (lines 1-237)
- `apps/web/src/app/shell/navigation/nav-destinations.ts` (lines 1-51)
- `apps/web/src/app/core/household/active-household.service.ts` (lines 1-138)
- `apps/web/src/app/core/auth/auth.service.ts` (lines 1-159)
- `apps/web/src/app/core/icons/icons.ts` (lines 1-104)
- `apps/web/src/lib/api/keys.ts` (lines 1-85)
- `apps/web/src/app/features/bills/services/bills.service.ts` (lines 1-263)
- `apps/web/src/app/features/bills/services/bills.service.spec.ts` (lines 1-338)
- `apps/web/src/app/features/chores/services/chores.service.ts` (lines 1-347)
- `apps/web/src/app/features/chores/services/chores.service.spec.ts` (lines 1-537)
- `apps/web/src/app/features/lists/services/lists.service.ts` (lines 1-648)
- `apps/web/src/app/features/meals/services/meals.service.ts` (lines 1-415)
- `apps/web/src/app/features/deals/services/deals.service.ts` (lines 1-307)
- `apps/web/src/app/features/settings/services/settings.service.ts` (lines 1-202)
- `packages/shared/src/api/lists.ts` (lines 1-173)
- `apps/web/scripts/check-build.mjs` (lines 1-137)
- `apps/web/vitest.config.ts` (lines 1-39)
- `apps/web/package.json` (lines 1-54)
- `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, `.planning/config.json`

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified from `apps/web/package.json` (no new packages needed).
- Architecture: HIGH — every service, signal, query key, and spec file was read directly.
- Pitfalls: HIGH — card count assertion, `upcomingBills` scope, lazy singleton query activation, and `computed()` spec updates all confirmed in source.

**Research date:** 2026-12-23
**Valid until:** 2027-01-22 (30 days)
