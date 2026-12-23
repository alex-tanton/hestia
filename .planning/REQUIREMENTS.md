# Requirements: Hestia v3.2

**Defined:** 2026-12-22
**Core Value:** The application is securely reachable at `https://hestia.aberrance.app` with zero open router ports via Cloudflare Tunnel, features friction-free passwordless magic link authentication, delivers reliable mobile Web Push notifications, operates under the unified Hestia brand, provides intelligent grocery deal discovery with verified barcode scanning and flexible meal planning, and presents a calm, uncluttered Material Design 3 user experience across mobile and desktop.

## v3.2 Requirements

Requirements for **v3.2 Angular Upgrade & Live Polish** (9 requirements across 3 categories).

### Angular Upgrade & Security Advisories

- [x] **UPG-01**: Upgrade `apps/web` core Angular packages (`@angular/core`, `@angular/common`, `@angular/compiler`, `@angular/compiler-cli`, `@angular/router`, `@angular/animations`, `@angular/platform-browser`, `@angular/platform-browser-dynamic`, `@angular/service-worker`, `@angular/build`, `@angular/cli`) from 19.x to 21.x (stepping through 20.x if required by migration schematics) with clean `pnpm install` and `tsc --noEmit`.
- [x] **UPG-02**: Upgrade aligned ecosystem packages (`@angular/material`, `@angular/cdk`, `@tanstack/angular-query-experimental`, `@analogjs/vite-plugin-angular`, `@analogjs/vitest-angular`, `@testing-library/angular`, `typescript`, `zone.js`) to Angular 21-compatible versions and resolve any breaking API or Material 3 Sass theming changes while keeping zero bespoke `.css` files and zero `::ng-deep`.
- [x] **UPG-03**: Update Angular 21 runtime/test configuration (`angular.json`, `vite.config`/`vitest.config`, `app.config.ts`, `tsconfig*.json`, `scripts/check-build.mjs`) so `pnpm --filter @hestia/web build` succeeds within the app-shell gzipped budget (≤350 KB, or documented baseline update only if Angular 21 runtime delta requires explicit sign-off).
- [x] **UPG-04**: Remove all 12 Angular 19.x EOL GHSA entries from `scripts/audit-allowlist.json` so only the 6 upstream `domutils`/`cheerio` entries remain, and pass the repository audit gate cleanly with zero new allowlist additions.

### Live Wiring & Polish

- [x] **POL-01**: User can manually select Appearance (`System` / `Light` / `Dark`) in Settings via an accessible Material 3 control wired directly to `ThemeService.setPreference()`, persisting across reloads and immediately toggling `dark-theme` without page refresh.
- [x] **POL-02**: `ShellComponent` displays live navigation badge counts for `lists` (active unbought item count) and `hub` (due/overdue chores and bills count) derived from `HOUSEHOLD_SCOPE` queries, hiding badges when zero and resetting cleanly on household switch or sign-out.
- [x] **POL-03**: `bills.service.ts` and `chores.service.ts` replace `hhId ?? 'none'` query-key fallbacks with `['inactive-*']` sentinels matching the rest of `apps/web`'s household services, preventing accidental cross-household or unauthenticated cache key collisions.

### Verification & CI Ratchets

- [x] **VER-01**: All `@hestia/web` unit and component harness test suites pass on Angular 21 (including new tests for Settings theme toggle, live nav badge counts, and inactive query-key sentinels) while maintaining or exceeding coverage thresholds (85/80/80/85).
- [x] **VER-02**: Full Playwright E2E suite (desktop + mobile) and 4-way zero-exclusion WCAG 2.1 AA matrix pass on Angular 21 (including theme toggle persistence and live badge verification), alongside all monorepo CI gates (typecheck, lint, format:check, build, knip, audit, repo-hygiene).

## Future Requirements

Deferred beyond v3.2:

- **NYQ-01**: Backfill Nyquist `VALIDATION.md` (`status: validated`) for historical v3.1 Phases 22–28.
- **DEP-01**: Replace or upgrade `cheerio@1.2.0` once upstream releases a fix for the 6 allowlisted `domutils` advisories.
- **ANG-01**: Evaluate migrating from `zone.js` to zoneless change detection once all third-party libraries and test harnesses certify zoneless stability.

## Out of Scope

- Rewriting backend Fastify/Postgres stack or database migration history.
- Introducing bespoke `.css` files or `::ng-deep` overrides in `apps/web`.
- Changing Warm Terracotta Material Design 3 visual identity or navigation layout.
- Multi-tenant household architecture changes outside existing RLS schema.

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| UPG-01 | Phase 29 | Complete |
| UPG-02 | Phase 29 | Complete |
| UPG-03 | Phase 29 | Complete |
| UPG-04 | Phase 29 | Complete |
| POL-01 | Phase 30 | Complete |
| POL-02 | Phase 30 | Complete |
| POL-03 | Phase 30 | Complete |
| VER-01 | Phase 31 | Complete |
| VER-02 | Phase 31 | Complete |

**Coverage:**
- v3.2 requirements: 9 total
- Mapped to phases: 9
- Unmapped: 0 ✓

---
*Last updated: 2026-12-22 after defining v3.2 requirements*
