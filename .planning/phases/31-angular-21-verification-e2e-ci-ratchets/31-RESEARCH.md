# Phase 31: Angular 21 Verification, E2E & CI Ratchets - Research

**Researched:** 2026-12-23
**Domain:** Angular 21 verification, Vitest v8 coverage, Playwright E2E (desktop + mobile), 4-way WCAG 2.1 AA axe-core matrix, monorepo CI hygiene ratchets
**Confidence:** HIGH (all primary configs, Phase 29/30 summaries, Shell/Settings/Theme source files, and CI scripts read directly)

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| VER-01 | All `@hestia/web` unit and component harness test suites pass on Angular 21 (including new tests for Settings theme toggle, live nav badge counts, and inactive query-key sentinels) while maintaining or exceeding coverage thresholds (85/80/80/85). | Vitest 5.0.1 + AnalogJS 3.2.1 + `@vitest/coverage-v8` config verified in `apps/web/vite.config.ts`; Phase 30 already added specs in `settings.component.spec.ts`, `shell.component.spec.ts`, `bills.service.spec.ts`, and `chores.service.spec.ts` passing at 93.59% / 80.77% / 91.14% / 94.88% (58 files, 380 tests). |
| VER-02 | Full Playwright E2E suite (desktop + mobile) and 4-way zero-exclusion WCAG 2.1 AA matrix pass on Angular 21 (including theme toggle persistence and live badge verification), alongside all monorepo CI gates (typecheck, lint, format:check, build, knip, audit, repo-hygiene). | Playwright config (`e2e/playwright.config.ts`), zero-exclusion axe helper (`e2e/support/axe.ts`), Settings/Shell/Theme DOM contracts, and all CI gates from `.github/workflows/ci.yml` + `package.json` verified verbatim. |

## Summary

Phase 31 is a verification, E2E coverage extension, and CI ratchet phase following Phase 29 (Angular 21.x ecosystem upgrade + audit allowlist cleanup) and Phase 30 (Settings Appearance toggle, live `ShellComponent` nav badges, `bills`/`chores` inactive query-key sentinels). No new application features are scoped.

Phase 30 already achieved green unit/harness coverage (`58/58` test files, `380/380` tests; Statements `93.59%`, Branches `80.77%`, Functions `91.14%`, Lines `94.88%`) as well as green `typecheck`, `build` (`311.3 KB` gzipped vs `350 KB` budget), `knip` + `check-knip-baseline.mjs` (67 rows), `lint`, and `format:check`. What Phase 31 must still prove and extend is: (1) Playwright E2E verification on Angular 21 including **new assertions for Settings Appearance theme toggle persistence** (`data-testid="card-appearance"`, `data-testid="appearance-toggle-group"`, `localStorage['hestia-theme']`, `html.dark-theme`) and **live navigation badge rendering/reset** (`lists` and `hub` `MatBadge` values in `nav.nav-rail` / `nav.bottom-nav-bar`), (2) full 4-way zero-exclusion WCAG 2.1 AA matrix across light/dark × desktop/mobile with zero violations, and (3) final full green execution of every CI gate including `audit-prod.mjs`, `check-repo-hygiene.mjs`, `jscpd`, and `check-migrations-append-only.mjs`.

**Primary recommendation:** Keep plans tight around (a) auditing/executing `@hestia/web` `test:coverage` and checking if any Phase 30 edge cases need additional unit/harness coverage, (b) extending Playwright E2E specs to assert Phase 30 theme toggle persistence & live nav badge counts and running the full desktop+mobile suite plus 4-way WCAG 2.1 AA matrix on the live Compose stack, and (c) running every monorepo CI gate verbatim matching `.github/workflows/ci.yml`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Unit & harness tests (`vitest` + v8 coverage) | Frontend Build / Test (`apps/web`) | — | Validates Angular 21 components, Material harnesses, signals, and query keys in jsdom |
| Theme toggle & `localStorage` persistence (`ThemeService`) | Browser / Client | — | Reads/writes `hestia-theme` and toggles `html.dark-theme` synchronously via Angular `effect()` |
| Live navigation badges (`ShellComponent`) | Browser / Client | API / Backend (`HOUSEHOLD_SCOPE` queries) | Derived via `computed()` from `ListsService`, `ChoresService`, and `BillsService` gated on `activeHouseholdId()` |
| Playwright E2E journeys & 4-way WCAG 2.1 AA matrix | Full Stack (`e2e/` + Docker Compose) | Frontend (`apps/web`) | Executes against built app behind Caddy with seeded Postgres/Supabase and `@axe-core/playwright` |
| Monorepo CI ratchets | CI / Repo Tooling (`scripts/`, `.github/workflows/ci.yml`) | — | Enforces typecheck, lint, format, build budgets/M3 ratchets, Knip baseline, jscpd, audit allowlist, repo hygiene, append-only migrations |

## Standard Stack (Already Installed — No New Packages Needed)

| Tool / Library | Version | Source | Purpose |
|----------------|---------|--------|---------|
| `@angular/core`, `common`, `compiler`, `forms`, `platform-browser`, `router`, `service-worker`, `animations` | `^21.2.28` | `[VERIFIED: apps/web/package.json:14-23]` | Angular 21 runtime |
| `@angular/material`, `@angular/cdk` | `^21.2.14` | `[VERIFIED: apps/web/package.json:15,19]` | M3 components & CDK harnesses |
| `@angular/build`, `@angular/cli` | `^21.2.34` | `[VERIFIED: apps/web/package.json:37-38]` | Application builder & CLI |
| `@analogjs/vite-plugin-angular`, `@analogjs/vitest-angular` | `3.2.1` | `[VERIFIED: apps/web/package.json:35-36]` | Angular Vitest integration |
| `vitest`, `@vitest/coverage-v8` | `5.0.1` | `[VERIFIED: apps/web/package.json:42,46]` | Unit/harness runner & v8 coverage |
| `jsdom` | `30.1.0` | `[VERIFIED: apps/web/package.json:43]` | DOM environment for Angular specs |
| `vite` | `8.3.0` | `[VERIFIED: apps/web/package.json:45]` | Vite bundler for Vitest |
| `typescript` (web) / `typescript` (root & e2e) | `~5.9.3` / `6.0.3` | `[VERIFIED: apps/web/package.json:44]`, `[VERIFIED: package.json:43]`, `[VERIFIED: e2e/package.json:18]` | Typechecking |
| `@playwright/test` | `1.63.0` | `[VERIFIED: e2e/package.json:16]` | E2E runner |
| `@axe-core/playwright` | `4.13.0` | `[VERIFIED: e2e/package.json:15]` | Zero-exclusion WCAG 2.1 AA auditing |
| `eslint` / `prettier` / `knip` / `jscpd` | `10.11.0` / `3.9.8` / `6.41.0` / `5.4.1` | `[VERIFIED: package.json:35-41]` | Monorepo CI ratchets |

**Known peer-dependency warning (from Phase 29):** `@angular/build@21.2.34` declares optional peer `vitest@^4.0.8` while the repo uses `vitest@5.0.1` `[VERIFIED: 29-02-SUMMARY.md:124]`. Tests and coverage run cleanly with zero errors. Do NOT downgrade Vitest unless an actual incompatibility surfaces.

**Node engine note:** Root `package.json` specifies `"engines": { "node": ">=24 <25" }` `[VERIFIED: package.json:7-9]`; Phase 29 noted a non-blocking local warning on Node `v26.13.1`.

## 1. `@hestia/web` Unit & Coverage Setup

**Config file:** `apps/web/vite.config.ts` `[VERIFIED: apps/web/vite.config.ts:1-39]` (no separate `vitest.config.ts`).

Verbatim test & coverage configuration `[VERIFIED: apps/web/vite.config.ts:24-38]`:
```ts
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    setupFiles: ['src/test-setup.ts', '../../test/clock-setup.mjs'],
    globalSetup: ['../../test/global-tz.mjs'],
    testTimeout: 30_000,
    coverage: {
      provider: 'v8',
      include: ['src/app/**/*.ts'],
      exclude: ['src/app/**/*.spec.ts', 'src/app/testing/**'],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: { statements: 85, branches: 80, functions: 80, lines: 85 },
    },
  },
```

**Test setup (`apps/web/src/test-setup.ts`):**
- Imports `@angular/compiler`, `@analogjs/vitest-angular/setup-zone`, calls `setupTestBed({ zoneless: false })` `[VERIFIED: apps/web/src/test-setup.ts:1-8]`.
- Fails any test that emits `console.error` or Angular `NG0*` `console.warn` `[VERIFIED: apps/web/src/test-setup.ts:31-65]`.
- Shims `window.matchMedia`, `ResizeObserver`, `IntersectionObserver`, `window.scrollTo`, `Element.prototype.scrollTo`, `Element.prototype.scrollIntoView` `[VERIFIED: apps/web/src/test-setup.ts:67-104]`.

**Commands** `[VERIFIED: apps/web/package.json:6-12]`:
- Quick run: `pnpm --filter @hestia/web test` (`vitest run --passWithNoTests`)
- Coverage gate: `pnpm --filter @hestia/web test:coverage` (`vitest run --coverage --passWithNoTests`)
- All non-web unit tests (CI `test-unit` job): `pnpm -r --filter '!@hestia/web' test` `[VERIFIED: .github/workflows/ci.yml:45-46]`

**Last recorded Phase 30 baseline** `[VERIFIED: 30-01-SUMMARY.md:83]`:
- 58/58 test files, 380/380 tests
- Statements `93.59%` (>= 85%), Branches `80.77%` (>= 80%), Functions `91.14%` (>= 80%), Lines `94.88%` (>= 85%)
- Note: Branches (`80.77%`) has only **0.77%** headroom above the `80%` threshold — keep branch coverage in mind if adding or touching code in `apps/web/src/app/`.

## 2. Playwright E2E Suite & Phase 30 Contracts for E2E Assertions

### Playwright Configuration (`e2e/playwright.config.ts`)
- Command: `pnpm test:e2e` -> `pnpm --filter @hestia/e2e test:e2e` -> `playwright test` `[VERIFIED: package.json:21]`, `[VERIFIED: e2e/package.json:9]`.
- `testDir: './tests'`, `globalSetup: './global-setup.ts'`, `globalTeardown: './global-teardown.ts'` `[VERIFIED: e2e/playwright.config.ts:17-19]`.
- Serial execution against a single Docker Compose stack behind Caddy: `fullyParallel: false`, `workers: 1`, `retries: 0`, `timeout: 90_000`, `expect: { timeout: 15_000 }` `[VERIFIED: e2e/playwright.config.ts:20-25]`.
- `timezoneId: 'America/New_York'`, `locale: 'en-US'` `[VERIFIED: e2e/playwright.config.ts:34-35]`.
- Projects `[VERIFIED: e2e/playwright.config.ts:39-55]`:
  - `chromium`: Desktop Chrome, viewport `{ width: 1280, height: 720 }` (runs all specs in `e2e/tests/`)
  - `mobile-chromium`: Desktop Chrome, viewport `{ width: 390, height: 844 }`, `hasTouch: true`, `testMatch: /0[2346]-.*\.spec\.ts/`
- **Important nuance:** Because `mobile-chromium` only matches `/0[2346]-.*\.spec\.ts/`, specs `01`, `05`, `07`, and `08` do NOT automatically run under `mobile-chromium` unless matched or unless `08` itself switches viewport sizes internally (`page.setViewportSize`) for its 4-way matrix.
- E2E support unit tests: `pnpm --filter @hestia/e2e test` runs `node --test support/run-identity.test.ts support/clock.test.ts` `[VERIFIED: e2e/package.json:8]`.
- Seeded households & users in `e2e/support/env.ts` `[VERIFIED: e2e/support/env.ts:103-114]`:
  - Users: `alex@example.com`, `sam@example.com`, `jordan@example.com`, `morgan@example.com`, `casey@example.com` (password: `TEST_CONFIG.SEED_PASSWORD`).
  - Households: `Oak Street` (`27514`), `Rivera Family` (`27601`), `Empty House` (`27705`).
  - Outstanding Oak Street invite code: `'K7M2Q9XA'`.

### Phase 30 Implementation Contracts (for E2E Selectors & Assertions)

#### A. Settings Appearance Theme Toggle (`POL-01`)
Source: `apps/web/src/app/features/settings/settings.component.ts` & `apps/web/src/app/core/theme/theme.service.ts`

- **Card container:** `<mat-card class="surface-card" appearance="outlined" data-testid="card-appearance">` — card index 1 of 6 (right after `card-household-profile`) `[VERIFIED: apps/web/src/app/features/settings/settings.component.ts:132]`.
- **Card order (6 cards total):**
  1. `Household Profile` (`data-testid="card-household-profile"`)
  2. `Appearance` (`data-testid="card-appearance"`)
  3. `Favorite Stores` (`data-testid="card-favorite-stores"`)
  4. `Push Notifications` (`data-testid="card-push-notifications"`)
  5. `Members & Invites` (`data-testid="card-members-invites"`)
  6. `Danger Zone` (`data-testid="card-danger-zone"`)
  `[VERIFIED: apps/web/src/app/features/settings/settings.component.ts:74-242]`
- **Control:** `mat-button-toggle-group` with `aria-label="Appearance theme"` and `data-testid="appearance-toggle-group"` `[VERIFIED: apps/web/src/app/features/settings/settings.component.ts:141-152]`:
  - Button 1: `value="auto"` text `System`
  - Button 2: `value="light"` text `Light`
  - Button 3: `value="dark"` text `Dark`
- **Persistence & DOM contract (`ThemeService`):**
  - `storageKey = 'hestia-theme'` `[VERIFIED: apps/web/src/app/core/theme/theme.service.ts:8]`
  - Values: `'light' | 'dark' | 'auto'` `[VERIFIED: apps/web/src/app/core/theme/theme.service.ts:3]`
  - Applies/removes CSS class `'dark-theme'` on `document.documentElement` (`html.dark-theme`) via Angular `effect()` `[VERIFIED: apps/web/src/app/core/theme/theme.service.ts:31-39]`
  - In `apps/web/src/styles/theme.scss`, `html` applies `color-scheme: light` + `@include mat.theme($light-theme)` + `@include mat.system-level-colors($light-theme)`, and `html.dark-theme` applies `color-scheme: dark` + `@include mat.system-level-colors($dark-theme)` `[VERIFIED: apps/web/src/styles/theme.scss:49-60]`.
- **E2E persistence test recipe:**
  1. Navigate to `/settings`.
  2. Assert `data-testid="card-appearance"` and `data-testid="appearance-toggle-group"` are visible.
  3. Click `Dark` toggle -> assert `document.documentElement.classList.contains('dark-theme') === true` and `localStorage.getItem('hestia-theme') === 'dark'` immediately (no reload).
  4. `await page.reload()` -> assert `html.dark-theme` is still present and `Dark` toggle remains checked (`aria-checked="true"` / `.mat-button-toggle-checked`).
  5. Click `Light` toggle -> assert `html.dark-theme` is removed immediately and `localStorage.getItem('hestia-theme') === 'light'`.
  6. Reload -> assert light theme persists.
  7. Optionally restore `System` (`auto`).

#### B. Live Navigation Badges (`POL-02`)
Source: `apps/web/src/app/shell/shell.component.ts` & `apps/web/src/app/shell/navigation/nav-destinations.ts`

- **Desktop rail:** `nav.nav-rail[aria-label="Desktop Navigation"]` with links `a.nav-rail-item[aria-label="${item.label}"]` `[VERIFIED: apps/web/src/app/shell/shell.component.ts:62-84]`.
- **Mobile bottom bar:** `nav.bottom-nav-bar[aria-label="Mobile Navigation"]` with links `a.bottom-nav-item[aria-label="${item.label}"]` `[VERIFIED: apps/web/src/app/shell/shell.component.ts:121-141]`.
- **Badge-enabled destinations** `[VERIFIED: apps/web/src/app/shell/navigation/nav-destinations.ts:11-44]`:
  - `Lists` (`/lists`, `badgeKey: 'lists'`)
  - `Hub` (`/hub`, `badgeKey: 'hub'`)
- **Badge markup:** `.active-indicator` carries `[matBadge]="getBadgeCount(item.badgeKey)"`, `[matBadgeHidden]="!getBadgeCount(item.badgeKey)"`, `matBadgeSize="small"` `[VERIFIED: apps/web/src/app/shell/shell.component.ts:73-77,131-135]`.
- **Badge derivation:**
  - Gated on `activeHousehold?.activeHouseholdId()` — returns `{ lists: 0, hub: 0 }` when null `[VERIFIED: apps/web/src/app/shell/shell.component.ts:346-349]`.
  - `lists`: sum of `list.outstandingCount` across `listsService.householdListsQuery.data()` `[VERIFIED: apps/web/src/app/shell/shell.component.ts:351-354]`.
  - `hub`: `overdueChores.length + todayChores.length + overdueBills.length + upcomingBills.filter(b => b.currentOccurrenceDate <= todayIso).length` `[VERIFIED: apps/web/src/app/shell/shell.component.ts:356-370]`.
  - Constructor eagerly invokes `this.choresService?.getChoresQuery()` and `this.billsService?.getBillsQuery()` so badges populate on every route `[VERIFIED: apps/web/src/app/shell/shell.component.ts:378-380]`.
  - When count is `0`, `getBadgeCount()` returns `null` and Angular Material sets `.mat-badge-hidden` on `.active-indicator`.
- **Household switcher selectors** (for badge reset check) `[VERIFIED: apps/web/src/app/shell/top-bar/top-bar.component.ts:79-118]`:
  - Desktop & mobile button: `button[aria-label="Switch active household"]`
  - Empty House (`27705`) is a natural seeded household to assert zero/hidden badges vs populated Oak Street (`27514`)!
- **Note on Angular Material badge DOM:** Angular Material renders `.mat-badge-content` inside `.active-indicator`. Assert visibility via absence/presence of `.mat-badge-hidden` on the host `.active-indicator` or checking `.mat-badge-content` visibility + numeric text.

#### C. Inactive Query-Key Sentinels (`POL-03`)
- Already verified via unit tests in `bills.service.spec.ts` and `chores.service.spec.ts` (no `['household', 'none']` keys; uses `['inactive-bills']`, `['inactive-bill', id ?? '']`, `['inactive-members']`, `['inactive-chores']`, `['inactive-errands']`) `[VERIFIED: 30-01-SUMMARY.md:70]`.

## 3. 4-Way Zero-Exclusion WCAG 2.1 AA Matrix

**Helper:** `e2e/support/axe.ts` `[VERIFIED: e2e/support/axe.ts:1-85]`.
- Tags: `['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']` `[VERIFIED: e2e/support/axe.ts:5]` — **zero rule exclusions**.
- Animation settling: `settleAnimations(page)` injects a global `0s` transition/animation `<style>` tag and waits for non-infinite running animations to finish across an animation frame `[VERIFIED: e2e/support/axe.ts:11-53]`.
- Overlay scoping: when a visible `.cdk-overlay-pane [role="dialog"]`, `.cdk-overlay-pane [role="alertdialog"]`, `mat-dialog-container`, or `mat-bottom-sheet-container` is open, `builder.include('.cdk-overlay-pane')` is applied `[VERIFIED: e2e/support/axe.ts:61-74]`.
- `STATE.md` confirms Phase 28 created 7 journey specs (`01`-`07`) plus the 4-way WCAG 2.1 AA matrix spec (`08`) running 29 tests total `[VERIFIED: .planning/STATE.md:196-197]`.
- **Important check for Phase 31:** Because Phase 30 added a new `Appearance` `MatButtonToggleGroup` card in `/settings` AND visible `MatBadge` counters in `ShellComponent`, verify contrast and accessible names in **all 4 matrix combinations** (light/dark × desktop/mobile) — especially:
  - `MatButtonToggleGroup` selected vs unselected contrast in dark theme (`html.dark-theme`)
  - `MatBadge` contrast over both inactive nav icons and `.active-indicator` (`secondary-container`) pill in both light and dark themes!

## 4. Monorepo CI Gates & Ratchets

Every CI job in `.github/workflows/ci.yml` `[VERIFIED: .github/workflows/ci.yml:22-193]`:

| CI Job / Gate | Exact Command | Script / Config Details |
|---------------|--------------|------------------------|
| `lint` | `pnpm lint` | `eslint --max-warnings=0 .` `[VERIFIED: package.json:12]` |
| `lint` (format) | `pnpm format:check` | `prettier --check .` `[VERIFIED: package.json:14]` |
| `typecheck` | `pnpm typecheck` | `pnpm -r --parallel typecheck` `[VERIFIED: package.json:15]` |
| `test-unit` | `pnpm -r --filter '!@hestia/web' test` | All non-web workspace tests `[VERIFIED: .github/workflows/ci.yml:45]` |
| `test-unit` (web coverage) | `pnpm --filter @hestia/web test:coverage` | Vitest v8 coverage `85/80/80/85` `[VERIFIED: apps/web/vite.config.ts:36]` |
| `test-integration` | `supabase start`, `pnpm db:types && git diff --exit-code -- apps/service/src/db/types.ts`, `pnpm --filter @hestia/service test:coverage` | Requires Supabase CLI `2.117.0` / Docker `[VERIFIED: .github/workflows/ci.yml:55-70]` |
| `test-e2e` | `pnpm test:e2e` | Playwright against Docker Compose stack; uploads `e2e/playwright-report/` on failure `[VERIFIED: .github/workflows/ci.yml:72-128]` |
| `build` | `pnpm build` | Runs `node scripts/build.mjs && node scripts/check-build.mjs` for `@hestia/web`: app-shell gzip budget `350 KB`, magic-link copy strictly in lazy chunk, Hestia manifest/title, zero forbidden external hosts, zero `.css` in `src/`, zero `.scss` outside `src/styles/`, zero `::ng-deep` `[VERIFIED: apps/web/scripts/check-build.mjs:18-137]` |
| `hygiene` (knip) | `pnpm knip` | `knip` `[VERIFIED: package.json:24]` |
| `hygiene` (knip baseline) | `node scripts/check-knip-baseline.mjs` | Compares `pnpm --silent knip:production --reporter json` against `scripts/knip-production-baseline.txt` (`total	67	-`) — fails on new OR stale rows `[VERIFIED: scripts/check-knip-baseline.mjs:1-178]`, `[VERIFIED: scripts/knip-production-baseline.txt:68]` |
| `hygiene` (jscpd) | `pnpm jscpd` | `jscpd --fail-on-empty`, max 2% duplication `[VERIFIED: package.json:23]`, `[VERIFIED: .github/workflows/ci.yml:162-164]` |
| `hygiene` (audit) | `node scripts/audit-prod.mjs` | Runs `pnpm audit --prod --json` against `scripts/audit-allowlist.json` (6 `domutils` / `cheerio@1.2.0` entries expiring `2027-03-31`, 0 Angular entries) `[VERIFIED: scripts/audit-prod.mjs:1-123]`, `[VERIFIED: scripts/audit-allowlist.json:1-40]` |
| `hygiene` (repo hygiene) | `node scripts/check-repo-hygiene.mjs` | Checks tracked-but-ignored files, executable script modes (`100755`), CRLF/mixed line endings, legacy product name, and retired ingress terms `[VERIFIED: scripts/check-repo-hygiene.mjs:1-250]` |
| `hygiene` (migrations) | `node scripts/check-migrations-append-only.mjs --base "$BASE_SHA"` | Ensures `supabase/migrations/` is append-only (`A` status only) vs base commit `[VERIFIED: scripts/check-migrations-append-only.mjs:1-90]` |

## 5. Prior Phase 30 Handoffs & Open Notes

From `30-01-SUMMARY.md` and `29-02-SUMMARY.md`:
- Phase 30 completed all 3 requirements (`POL-01`, `POL-02`, `POL-03`) with zero deviations and zero stubs `[VERIFIED: 30-01-SUMMARY.md:89-99]`.
- Phase 30 modified 8 files (`bills.service.ts/.spec.ts`, `chores.service.ts/.spec.ts`, `settings.component.ts/.spec.ts`, `shell.component.ts/.spec.ts`).
- **Pre-existing open note from Phase 29:** `@angular/animations` is still in `apps/web/package.json` with zero usages in `apps/web/src/` after removing `provideAnimationsAsync()` and `provideNoopAnimations()` (`29-02-SUMMARY.md:125`). Leave it out of scope unless asked, since app shell is `311.3 KB` gzipped (well under `350 KB`) and `knip` passes cleanly.
- **Settings card-count ripple check:** Because Phase 30 added card #2 (`Appearance`) in `SettingsComponent`, any existing E2E spec in `07-*.spec.ts` that asserts `5` cards or positional card indices on `/settings` may need updating to `6`!

## 6. Common Pitfalls

1. **Badge visibility false positives / negatives in Playwright:** `MatBadge` always renders its `.active-indicator` host element; when count is `0`, it applies `.mat-badge-hidden`. Assert `.mat-badge-hidden` absence/presence rather than just checking `.active-indicator` text.
2. **Dark-theme contrast on new Phase 30 controls:** `MatBadge` inside `.active-indicator` and the new `MatButtonToggleGroup` in Settings are new DOM elements since Phase 28's 4-way WCAG matrix run. If axe flags `color-contrast` in dark mode, fix the token/style in `theme.scss` or component styles using M3 system variables (`--mat-sys-*`) — never add `::ng-deep`, bespoke `.css`, or axe rule exclusions.
3. **Playwright `mobile-chromium` project filter:** `testMatch: /0[2346]-.*\.spec\.ts/` `[VERIFIED: e2e/playwright.config.ts:47]`. Confirm whether `07-*.spec.ts` and `08-*.spec.ts` test mobile via `page.setViewportSize` or need to be covered by the matrix spec.
4. **Branch coverage headroom:** `apps/web` branch coverage is `80.77%` vs `80%` threshold `[VERIFIED: 30-01-SUMMARY.md:83]`. Any new branches added to `apps/web/src/app/` without tests can push it below `80%`.
5. **Audit & Knip drift:** Do not add any new entries to `scripts/audit-allowlist.json` (must remain the 6 `domutils` entries only). If Knip baseline reports stale rows, update `scripts/knip-production-baseline.txt` and its `total` row cleanly.
6. **Repository hygiene (line endings & commitlint):** Files must use LF line endings (no CRLF) and commit messages must follow commitlint scopes `[web, service, shared, recurrence, matching, db, e2e, docker]` (or unscoped `chore:`), subject <= 71 chars `[VERIFIED: 29-02-SUMMARY.md:119]`, `[VERIFIED: 30-01-SUMMARY.md:93]`.

## 7. Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Accessibility assertions | Custom DOM/contrast scripts | `expectAccessible()` in `e2e/support/axe.ts` | Zero-exclusion WCAG 2.1 AA tags, animation settling, and `.cdk-overlay-pane` scoping already implemented |
| Build budget & M3 architecture checks | Ad-hoc grep checks | `pnpm --filter @hestia/web build` (`check-build.mjs`) | Authoritative enforcement of 350 KB shell budget, lazy magic-link copy, zero `.css`, zero `::ng-deep` |
| Audit / Knip / hygiene checks | Manual inspection | `scripts/audit-prod.mjs`, `scripts/check-knip-baseline.mjs`, `scripts/check-repo-hygiene.mjs` | Exact CI parity |

## 8. Open Questions (Planner / Executor Must Inspect on Disk)

1. **Exact E2E spec filenames under `e2e/tests/`:** Will be verified by the orchestrator immediately after writing this file.
2. **Local Docker / Compose availability:** `pnpm test:e2e` requires Docker Compose + Supabase CLI (`2.117.0`) + Playwright Chromium (`pnpm --filter @hestia/e2e exec playwright install --with-deps chromium`). Confirm environment availability before executing Wave 2.
3. **Node version:** Verify whether local Node is `24.x` (matching `engines`) or `26.x` (non-blocking warning observed in Phase 29).

## Validation Architecture

> `workflow.nyquist_validation` is `true` in `.planning/config.json`.

### Test Framework
| Property | Value |
|----------|-------|
| Unit / Harness Framework | Vitest `5.0.1` + `@analogjs/vitest-angular` `3.2.1` + `@vitest/coverage-v8` `5.0.1` |
| Unit Config File | `apps/web/vite.config.ts` (jsdom, thresholds `85/80/80/85`) |
| E2E / A11y Framework | `@playwright/test` `1.63.0` + `@axe-core/playwright` `4.13.0` |
| E2E Config File | `e2e/playwright.config.ts` (`chromium` 1280×720, `mobile-chromium` 390×844) |
| Quick Unit Run | `pnpm --filter @hestia/web test` |
| Full Coverage Run | `pnpm --filter @hestia/web test:coverage` |
| Full E2E Run | `pnpm test:e2e` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| VER-01 | All `@hestia/web` unit & harness specs pass on Angular 21 with >= 85/80/80/85 coverage (incl. Phase 30 Settings theme toggle, Shell live badges, Bills/Chores sentinels) | unit + coverage | `pnpm --filter @hestia/web test:coverage` | Yes (58 files, 380 tests per Phase 30) |
| VER-01 | Non-web workspace unit tests pass | unit | `pnpm -r --filter '!@hestia/web' test` | Yes |
| VER-02 | Full Playwright E2E suite (desktop + mobile) passes on Angular 21 including Settings Appearance toggle persistence & live nav badge rendering/reset | e2e | `pnpm test:e2e` | Partial — `01`–`07` exist from Phase 28; **add/extend assertions** for Phase 30 theme toggle persistence & live nav badges |
| VER-02 | 4-way zero-exclusion WCAG 2.1 AA matrix (light/dark × desktop/mobile) passes with 0 violations | e2e / a11y | `pnpm test:e2e` (spec `08-*.spec.ts`) | Yes (from Phase 28) — re-verify with new Phase 30 toggle & badges |
| VER-02 | Monorepo CI ratchets green (`typecheck`, `lint`, `format:check`, `build`, `knip`, `knip-baseline`, `jscpd`, `audit-prod`, `repo-hygiene`, `migrations-append-only`) | static / build / hygiene | `pnpm typecheck && pnpm lint && pnpm format:check && pnpm build && pnpm knip && node scripts/check-knip-baseline.mjs && pnpm jscpd && node scripts/audit-prod.mjs && node scripts/check-repo-hygiene.mjs && node scripts/check-migrations-append-only.mjs` | Yes |

### Sampling Rate
- **Per task commit:** Targeted Playwright spec / Vitest file + `pnpm lint` + `pnpm format:check` + pre-commit `typecheck`
- **Per wave merge:** `pnpm --filter @hestia/web test:coverage` + `pnpm build`
- **Phase gate:** Full Playwright E2E (`pnpm test:e2e`, including 4-way WCAG matrix) + full CI ratchet suite green before `/gsd-verify-work`

### Wave 0 Gaps
- Inspect `e2e/tests/` to identify the exact filenames of `07-*.spec.ts` and `08-*.spec.ts` before editing E2E assertions for Phase 30's theme toggle persistence and live nav badges.
- No new test framework installation is needed — Vitest, `@vitest/coverage-v8`, Playwright, and `@axe-core/playwright` are all already configured.

## Security Domain

`security_enforcement` is enabled (`security_asvs_level: 1`) in `.planning/config.json`.
- **Audit Gate (`scripts/audit-prod.mjs`):** Verifies zero new production dependency advisories beyond the 6 upstream `domutils` (`cheerio@1.2.0`) entries in `scripts/audit-allowlist.json` (zero Angular advisories).
- **CSP / Self-hosting (`apps/web/scripts/check-build.mjs`):** Verifies built assets contain zero references to `cdn.jsdelivr.net`, `fonts.googleapis.com`, or `fonts.gstatic.com`.
- **Tenant isolation (`POL-02`, `POL-03`):** E2E badge verification across households (e.g. Oak Street vs Empty House) additionally smoke-tests that `HOUSEHOLD_SCOPE` cache isolation prevents badge count bleed between households.
- **No new attack surface:** Verification phase only.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `07-*.spec.ts` covers Settings and `08-*.spec.ts` covers the 4-way WCAG 2.1 AA matrix (inferred from `STATE.md` and `playwright.config.ts`) | Open Questions / Validation Architecture | Low — verified by listing `e2e/tests/` immediately |
| A2 | Docker Compose & Playwright Chromium are installed locally for `pnpm test:e2e` | Open Questions | Medium — blocks live E2E execution until installed/started |

## Sources

### Primary (Verified in Session via `read_file`)
- `.planning/REQUIREMENTS.md`, `.planning/STATE.md`, `.planning/ROADMAP.md`, `.planning/config.json`
- `.planning/phases/29-angular-21-ecosystem-upgrade-advisory-elimination/29-02-SUMMARY.md`
- `.planning/phases/30-theme-toggle-live-nav-badges-query-key-cleanup/30-01-SUMMARY.md`
- `package.json`, `apps/web/package.json`, `e2e/package.json`, `knip.json`
- `apps/web/vite.config.ts`, `apps/web/angular.json`, `apps/web/tsconfig.json`, `apps/web/tsconfig.spec.json`, `apps/web/src/test-setup.ts`
- `apps/web/scripts/build.mjs`, `apps/web/scripts/check-build.mjs`
- `apps/web/src/styles/theme.scss`, `apps/web/src/app/app.config.ts`, `apps/web/src/app/app.component.ts`
- `apps/web/src/app/core/theme/theme.service.ts`, `apps/web/src/app/core/theme/theme.service.spec.ts`
- `apps/web/src/app/features/settings/settings.component.ts`, `apps/web/src/app/features/settings/settings.component.spec.ts`
- `apps/web/src/app/shell/shell.component.ts`, `apps/web/src/app/shell/shell.component.spec.ts`, `apps/web/src/app/shell/navigation/nav-destinations.ts`, `apps/web/src/app/shell/top-bar/top-bar.component.ts`
- `e2e/playwright.config.ts`, `e2e/global-setup.ts`, `e2e/support/env.ts`, `e2e/support/axe.ts`
- `.github/workflows/ci.yml`
- `scripts/audit-prod.mjs`, `scripts/audit-allowlist.json`, `scripts/check-knip-baseline.mjs`, `scripts/knip-production-baseline.txt`, `scripts/check-repo-hygiene.mjs`, `scripts/check-migrations-append-only.mjs`

## Metadata

**Confidence breakdown:**
- Unit/coverage setup & Phase 30 baseline: **HIGH**
- Theme toggle & live nav badge DOM contracts: **HIGH**
- CI ratchets & build checks: **HIGH**
- Exact E2E spec filenames inside `e2e/tests/`: **MEDIUM** (to be confirmed immediately on disk)

**Research date:** 2026-12-23
**Valid until:** 2027-01-22 (30 days)
