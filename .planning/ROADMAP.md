# Roadmap: Hestia

## Milestones

- ✅ **v1.0 Cleanup and Hardening** — Phases 1–6 (shipped 2026-10-25)
- ✅ **v2.0 Hestia Domain Migration and Rebrand** — Phases 7–11 (shipped 2026-11-02)
- ✅ **v2.1 Grocery & Deals Intelligence** — Phases 12–16 (shipped 2026-11-10)
- ✅ **v3.0 Material Design 3 Overhaul** — Phases 17–21 (shipped 2026-11-20)
- ✅ **v3.1 Strict Angular Material 3 UI** — Phases 22–28 (shipped 2026-12-23)
- 🚧 **v3.2 Angular Upgrade & Live Polish** — Phases 29–31 (in planning)

## Phases

<details>
<summary>✅ v1.0–v3.1 (Phases 1–28) — SHIPPED</summary>

See `.planning/MILESTONES.md` and `.planning/milestones/` for archived roadmaps, requirements, and audit reports.

</details>

### 🚧 v3.2 Angular Upgrade & Live Polish (In Planning)

**Milestone Goal:** Upgrade `apps/web` from Angular 19 to Angular 21 to eliminate all 12 allowlisted Angular 19 EOL advisories, wire `ThemeService.setPreference()` to a Settings appearance toggle, wire live navigation badge counts in `ShellComponent`, and normalize `bills`/`chores` query-key inactive sentinels.

- [x] **Phase 29: Angular 21 Ecosystem Upgrade & Advisory Elimination** - Upgrade Angular 19 → 21 plus Material/CDK, TanStack Angular Query, and Vitest/AnalogJS toolchain; remove all 12 Angular 19 EOL advisories from `scripts/audit-allowlist.json`. (completed 2026-12-23)
- [x] **Phase 30: Theme Toggle, Live Nav Badges & Query-Key Cleanup** - Add accessible Appearance toggle in Settings wired to `ThemeService.setPreference()`, drive `ShellComponent` `lists`/`hub` badges from live `HOUSEHOLD_SCOPE` queries, and normalize `bills`/`chores` inactive query-key sentinels. (completed 2026-12-23)
- [x] **Phase 31: Angular 21 Verification, E2E & CI Ratchets** - Verify and harden unit/harness tests, Playwright E2E journeys, 4-way WCAG 2.1 AA matrix, bundle budgets, Knip, and full CI gates on Angular 21. (completed 2026-12-23)

## Phase Details

### Phase 29: Angular 21 Ecosystem Upgrade & Advisory Elimination

**Goal**: Move `apps/web` cleanly onto Angular 21 and aligned ecosystem packages with zero Angular EOL advisories remaining in `scripts/audit-allowlist.json`.
**Depends on**: Milestone v3.1 (Phase 28)
**Requirements**: UPG-01, UPG-02, UPG-03, UPG-04
**Success Criteria** (what must be TRUE):
  1. `apps/web/package.json` runs Angular 21.x core, Material/CDK 21.x, and compatible `@tanstack/angular-query-experimental`, `@analogjs/*`, `@testing-library/angular`, `typescript`, and `zone.js` versions with clean `pnpm install` and `typecheck`.
  2. `pnpm --filter @hestia/web build` succeeds with zero bespoke `.css` files, zero `::ng-deep`, intact Warm Terracotta M3 Sass theming, and app-shell gzipped bundle within budget.
  3. All 12 Angular 19.x EOL GHSA entries are removed from `scripts/audit-allowlist.json` (only the 6 `domutils` entries remain), and the audit gate exits green with zero new allowlist entries.
  4. Existing unit tests boot and execute cleanly under the upgraded AnalogJS/Vitest runner.

**Plans**: 2/2 plans complete
Plans:
**Wave 1**
- [x] 29-01-PLAN.md — Upgrade `apps/web` to Angular 21 ecosystem, migrate runtime/TestBed/`DOCUMENT`/TanStack configs, stabilize `typecheck` & unit tests

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 29-02-PLAN.md — Verify M3 Sass theming & 350 KB build budget, remove 12 Angular 19 EOL GHSAs from `scripts/audit-allowlist.json`, pass coverage & CI hygiene gates

### Phase 30: Theme Toggle, Live Nav Badges & Query-Key Cleanup

**Goal**: Close the remaining v3.1 live-wiring and consistency polish items across Settings, Shell navigation, and household query keys.
**Depends on**: Phase 29
**Requirements**: POL-01, POL-02, POL-03
**Success Criteria** (what must be TRUE):
  1. Users can switch Appearance between `System`, `Light`, and `Dark` in `/settings`, immediately updating `document.documentElement.classList` (`dark-theme`) and persisting preference in `localStorage` across reloads via `ThemeService.setPreference()`.
  2. `ShellComponent` displays live `lists` and `hub` badge counts derived from `HOUSEHOLD_SCOPE` queries, hides badges when count is 0, and resets cleanly when switching households or signing out.
  3. `bills.service.ts` and `chores.service.ts` use `['inactive-*']` query-key sentinels instead of `hhId ?? 'none'`, matching all other household services.
  4. Unit and component harness specs verify theme toggle behavior, live badge derivation/reset, and inactive sentinel query keys.

**Plans**: 1/1 plans complete
Plans:
**Wave 1**
- [x] 30-01-PLAN.md — Normalize `bills`/`chores` inactive query-key sentinels (POL-03), add Settings Appearance toggle wired to `ThemeService.setPreference()` (POL-01), and wire live `ShellComponent` `lists`/`hub` nav badges (POL-02)

### Phase 31: Angular 21 Verification, E2E & CI Ratchets

**Goal**: Prove end-to-end stability, accessibility, coverage, and CI ratchet compliance on Angular 21 with the new theme toggle and live navigation badges.
**Depends on**: Phase 30
**Requirements**: VER-01, VER-02
**Success Criteria** (what must be TRUE):
  1. All `@hestia/web` unit and harness test files pass on Angular 21 at or above 85/80/80/85 coverage thresholds.
  2. Full Playwright E2E suite (desktop + mobile) passes on Angular 21, including verification of Settings theme toggle persistence and live navigation badge rendering.
  3. 4-way zero-exclusion WCAG 2.1 AA accessibility matrix passes with zero violations across light/dark and desktop/mobile.
  4. All monorepo CI gates (`typecheck`, `lint`, `format:check`, `build`, `knip`, `audit`, `repo-hygiene`) pass green.

**Plans**: 2/2 plans complete
Plans:
**Wave 1**
- [x] 31-01-PLAN.md — Verify `@hestia/web` unit/harness coverage (85/80/80/85), non-web tests, and full monorepo CI ratchets on Angular 21 (VER-01, VER-02)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 31-02-PLAN.md — Extend `06-meals-bills-chores-settings.spec.ts` for Appearance toggle persistence & live nav badges, then pass full Playwright E2E and 4-way zero-exclusion WCAG 2.1 AA matrix (VER-02)

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 29. Angular 21 Ecosystem Upgrade & Advisory Elimination | v3.2 | 2/2 | Complete    | 2026-12-23 |
| 30. Theme Toggle, Live Nav Badges & Query-Key Cleanup | v3.2 | 1/1 | Complete    | 2026-12-23 |
| 31. Angular 21 Verification, E2E & CI Ratchets | v3.2 | 2/2 | Complete    | 2026-12-23 |

---
*Roadmap updated: 2026-12-22 for v3.2 Angular Upgrade & Live Polish*
