# Hestia — Household Management PWA

## What This Is

Hestia is a self-hosted household-management PWA (grocery deals, shopping lists, meals/recipes, bills, chores, and notifications) for a single household, built as a React + Vite PWA and a Fastify service over Postgres/Supabase with RLS as the tenant isolation boundary.

## Current State

**Shipped Milestones:**
- **v1.0 — Cleanup and Hardening (2026-10-25):** 6 phases, 60 plans, 40 requirements. Test determinism, bare-clock ban, Knip baseline, bug fixes, CI ratchets.
- **v2.0 — Hestia Domain Migration and Rebrand (2026-11-02):** 5 phases, 23 plans, 21 requirements. Custom domain `hestia.aberrance.app` via Cloudflare Tunnel, full Hestia rebrand, GoTrue magic link authentication, RFC 8292 Web Push VAPID, edge caching & WAF rate limits, documentation modularization in `docs/`.
- **v2.1 — Grocery & Deals Intelligence (2026-11-10):** 5 phases, 13 plans, 16 requirements. Flipp & Open Food Facts CDN delivery, derived original prices & discount badges, fast background deal ingestion, camera/manual barcode scanning for grocery list adding and checkout check-off, flexible meal planning with standalone custom items, and comprehensive unit, integration, and Playwright E2E test hardening with WCAG 2.1 AA accessibility audits.
- **v3.0 — Material Design 3 Overhaul (2026-11-20):** 5 phases, 31 plans, 32 requirements. Completely overhauled frontend across all screens using Google Material Design 3 for Web (`@material/web@2.5.0`), static Warm Terracotta tonal CSS tokens, inline SVG Material Symbols Rounded registry, responsive window size classes (`NavigationBar` <600px, `NavigationRail` >=600px), single-h1 hierarchy in Top App Bar, persistent Undo snackbar queue, modal bottom sheets, pure semantic CSS replacing Tailwind CSS v4, Radix UI, and Lucide icons, with passing Vitest unit/DOM suites (881 tests), 24 Playwright E2E journeys (56 test cases), and light/dark WCAG 2.1 AA audits.
- **v3.1 — Strict Angular Material 3 UI (2026-12-23):** 7 phases (22–28), 29 plans, 27 requirements. Rebuilt `apps/web` on Angular 19+ standalone architecture and official `@angular/material` M3 with Warm Terracotta Sass theming, zero bespoke `.css` files, inline SVG `MatIconRegistry`, TanStack Angular Query + `idb-keyval`, live Dashboard queries/mutations, full E2E Playwright overhaul (29/29 desktop/mobile tests) with 4-way zero-exclusion WCAG 2.1 AA matrix, and 58/58 unit/harness test files (377/377 tests).
- **v3.2 — Angular Upgrade & Live Polish (2026-12-23):** 3 phases (29–31), 5 plans, 9 requirements. Upgraded `apps/web` from Angular 19.2.x → 21.2.28 (with Material/CDK 21.2.14, stable `@tanstack/angular-query` 5.108.9, `@analogjs/*` 3.2.1, `typescript` ~5.9.3), removed all 12 Angular 19 EOL GHSAs from `scripts/audit-allowlist.json` (6 `domutils` remain), added accessible Settings Appearance toggle (`System`/`Light`/`Dark`) wired to `ThemeService.setPreference()`, wired live `ShellComponent` `lists`/`hub` `MatBadge` counts from `HOUSEHOLD_SCOPE` queries, normalized `bills`/`chores` `['inactive-*']` query-key sentinels, and passed 58/58 unit/harness files (380/380 tests, 93.59%/80.77%/91.14%/94.88%), 33/33 Playwright E2E tests (desktop + mobile, 4-way zero-exclusion WCAG 2.1 AA), 311.3 KB gzipped shell budget, and all monorepo CI gates.

## Next Milestone

Run `/gsd-new-milestone` to define scope, requirements, and roadmap for the next milestone.

## Core Value

The application is securely reachable at `https://hestia.aberrance.app` with zero open router ports via Cloudflare Tunnel, features friction-free passwordless magic link authentication, delivers reliable mobile Web Push notifications, operates under the unified Hestia brand, provides intelligent grocery deal discovery with verified barcode scanning and flexible meal planning, and presents a calm, uncluttered Material Design 3 user experience across mobile and desktop.

## Requirements

### Validated (v1.0)

- ✓ Authenticated household app with RLS-enforced tenant isolation (service runs each request in a Postgres transaction as `authenticated`) — existing
- ✓ Feature pillars: shopping lists with realtime and offline write queue, chores with rotation, bills with recurrence and autopay, meals/recipes import and matching, Flipp-backed deals, push notifications — existing
- ✓ Installable offline-capable PWA with service worker and persisted query cache — existing
- ✓ Privileged `service_role` access fenced in `apps/service/src/privileged/` with an ESLint restriction — v1.0 (Phase 4)
- ✓ In-process cron jobs guarded by Postgres advisory locks — existing
- ✓ Docker Compose deployment with Caddy gateway, GoTrue, Realtime, Kong, backups, and a CI-gated deploy workflow — v1.0 (Phase 4/6)
- ✓ Unit, component, service integration, and Playwright E2E test suites with coverage thresholds — v1.0 (Phase 2/6)
- ✓ Date- and timezone-dependent unit, component, and E2E tests are deterministic with 36-cell weekday-and-zone sweep and bare-clock lint ban — v1.0 (Phase 2 & 6)
- ✓ Dead-code and duplication tooling calibrated and enforced (knip 6.41.0, jscpd 5.4.1) — v1.0 (Phase 2, 3, 6)
- ✓ Clean git history and branch policy published to origin — v1.0 (Phase 1)
- ✓ Offline replay duplication bug, RotationEditor keyboard accessibility, and PATCH default-injection fixed behind regression tests — v1.0 (Phase 4)
- ✓ Composite setup action, consolidated fixtures, and docs synchronized with code — v1.0 (Phase 5)
- ✓ Blocking CI ratchet (hygiene, Knip, JSCPD, audit, migration append-only, deploy gate) with zero flaky tests — v1.0 (Phase 6)

### Validated (v2.0)

- ✓ **CLEAN-01**: Archive v1.0 phases and cleanup ledgers to `.planning/milestones/v1.0/` — Phase 7
- ✓ **DOC-01**: Restructure `README.md` into clean overview — Phase 7
- ✓ **DOC-02**: Create `docs/development.md`, `docs/deployment.md`, and `docs/testing.md` — Phase 7
- ✓ **BRAND-01**: Rebrand user-facing PWA app name to "Hestia" — Phase 8
- ✓ **BRAND-02**: Update PWA manifest with `name: "Hestia"` and `short_name: "Hestia"` — Phase 8
- ✓ **BRAND-03**: Rename service CLI from `hearth-admin` to `hestia-admin` — Phase 8
- ✓ **BRAND-04**: Migrate workspace packages to `@hestia/*` namespace — Phase 8
- ✓ **BRAND-05**: Transition environment and Docker variables from `HEARTH_*` to `HESTIA_*` — Phase 8
- ✓ **BRAND-06**: Update test suites to pass under Hestia brand — Phase 8
- ✓ **NET-01**: Decommission Tailscale Funnel dependencies, CLI instructions, and host proxy — Phase 9
- ✓ **NET-02**: Cloudflare Tunnel (`cloudflared`) in Docker Compose with zero host ports — Phase 9
- ✓ **NET-03**: Caddy trusts Compose subnet and extracts IP from `CF-Connecting-IP` — Phase 9
- ✓ **NET-04**: CSP, CORS, and cookie security policies updated for `hestia.aberrance.app` — Phase 9
- ✓ **NET-05**: Set base origin and site URL configurations to `https://hestia.aberrance.app` — Phase 9
- ✓ **AUTH-01**: Enable `VITE_MAGIC_LINK_ENABLED=true` and `HESTIA_MAGIC_LINK_ENABLED=true` in build arguments and runtime environment — Phase 10
- ✓ **AUTH-02**: Activate and verify magic link routes (`/sign-in/link`, `/sign-in/code`) and screens in the web PWA — Phase 10
- ✓ **AUTH-03**: Configure GoTrue SMTP settings (`GOTRUE_SMTP_*`) supporting Resend/Postmark with custom sender name ("Hestia") and address (`auth@aberrance.app` or `hestia@aberrance.app`) — Phase 10
- ✓ **AUTH-04**: Update GoTrue site URL and URI allow-list to `https://hestia.aberrance.app` and `https://hestia.aberrance.app/**` — Phase 10
- ✓ **AUTH-05**: Replace `07-magic-link-disabled.spec.ts` with Playwright E2E tests validating active magic link request and code entry flows — Phase 10
- ✓ **PUSH-01**: Update Web Push VAPID configuration in `apps/service` to use `mailto:admin@aberrance.app` as RFC 8292 subject — Phase 11
- ✓ **PUSH-02**: Verify standalone PWA push subscription and notification dispatch over HTTPS for iOS and Android devices — Phase 11
- ✓ **EDGE-01**: Document Cloudflare Edge caching rules for immutable Vite assets (`/assets/*`) and WAF rate limiting for `/auth/v1/*` — Phase 11
- ✓ **VERIFY-01**: Full test suite sweep, build validation, Knip, and CI verification green across all packages — Phase 11

### Validated (v2.1)

- ✓ **IMG-01**: Caddy CSP allows Flipp and Open Food Facts CDNs without browser violations — Phase 12
- ✓ **IMG-02**: Service Worker caches modern Flipp and OFF image origins cache-first with quota management — Phase 12
- ✓ **IMG-03**: DealImage and store logos accept URLs from permitted origins with fallback — Phase 12
- ✓ **DEAL-01**: Deal cards display primary sale price, -% off badge, and secondary strikethrough original price — Phase 13
- ✓ **DEAL-02**: Pricing engine mathematically parses complex flyer sale stories and boundary conditions — Phase 13
- ✓ **DEAL-03**: Background deal ingestion and refresh completes under 2 minutes with worker queue — Phase 13
- ✓ **SCAN-01**: Camera barcode scanner modal (BarcodeDetector / polyfill) and manual keypad fallback in grocery lists — Phase 14
- ✓ **SCAN-02**: Service resolves scanned barcodes via Open Food Facts v3 proxy with caching in PostgreSQL — Phase 14
- ✓ **SCAN-03**: Scan-to-add pre-populates ItemSheet with resolved product name and brand — Phase 14
- ✓ **SCAN-04**: Scanning an item while shopping marks it bought with optimistic check-off and Undo toast — Phase 14
- ✓ **MEAL-01**: Database schema relaxes recipe constraint to allow standalone custom meal items (`custom_title`) — Phase 15
- ✓ **MEAL-02**: Meal planner provides MealPlacementSheet with Quick Item tab and 8 suggestion chips — Phase 15
- ✓ **MEAL-03**: Standalone custom food items can be added directly to shopping lists (single and week aggregation) — Phase 15
- ✓ **TEST-01**: Hardened unit tests validate pricing math, rounding, bounds, and accessible announcements — Phase 16
- ✓ **TEST-02**: Service integration tests validate Open Food Facts proxy caching, error resilience, and advisory locks — Phase 16
- ✓ **TEST-03**: Playwright E2E tests validate deals pricing, barcode scanner add/shop check-off, and flexible meals across themes with WCAG 2.1 AA audits — Phase 16

### Validated (v3.0)

- ✓ **MD3-FOUNDATION**: Replaced Tailwind CSS, Radix UI, and Lucide with `@material/web`, `@material/material-color-utilities` Warm Terracotta palette, Material Symbols Rounded, and MD3 gap primitives — Phases 17 & 21
- ✓ **MD3-NAV-SHELL**: Material Design 3 adaptive NavigationBar (<600px) and NavigationRail (>=600px), single-h1 hierarchy in Top App Bar, MD3 Primary Tabs in SubTabs, ModalBottomSheet household switcher, consolidated Meals routing, and readiness filter chips — Phase 18
- ✓ **MD3-ENTRY-DASH-GROCERY**: Material Design 3 Entry, Auth (440px tonal cards), responsive 1-2 column Dashboard, borderless Grocery Lists with subtle hierarchy, 2-4 column elevated circular Flyers, and camera/flashlight barcode scanner HUD — Phase 19
- ✓ **MD3-MEALS-BILLS-CHORES-SETTINGS**: Overhaul Meals & Recipes (MEAL-04..06), Bills & Subscriptions (BILL-01..02), Chores & Errands (CHOR-01..02), and Settings & Departure (SET-01..03) for minimal, clutter-free MD3 visual hierarchy — Phase 20
- ✓ **MD3-SCREENS**: Overhauled all application screens for minimal, clutter-free MD3 visual hierarchy and improved flow of control — Phases 18–20
- ✓ **MD3-VERIFY**: Updated frontend unit, component, and Playwright E2E suites plus WCAG 2.1 AA audits, Knip, JSCPD, and CI gates to pass on the overhauled MD3 frontend — Phase 21

### Validated (v3.1)

- ✓ **FND-01..04**: Angular 19+ standalone PWA (<350 KB gzipped), Warm Terracotta M3 Sass theming with zero `.css` files, inline SVG Material Symbols Rounded (`MatIconRegistry`), and TanStack Angular Query + `idb-keyval` — Phase 22
- ✓ **NAV-01..04**: Adaptive NavigationBar/NavigationRail via `BreakpointObserver`, single-`<h1>` Top App Bar + household switcher, FIFO `MatSnackBar` Undo queue, and offline status pill/sheet — Phase 23
- ✓ **AUTH-01..03**: Password sign-in/up, magic-link OTP verification, and isolated 3-step onboarding stepper — Phase 24
- ✓ **DASH-01..02**: Live responsive 2x2 Dashboard wired to household services + quick-action primary FAB — Phase 24 (wired live at v3.1 closeout)
- ✓ **LIST-01..04**: Store-grouped shopping lists, optimistic check-off + Undo, responsive Add/Edit modal, and full-screen Barcode Scanner HUD + Open Food Facts proxy — Phase 25
- ✓ **DEAL-01..03**: Weekly flyers catalog & drill-down, debounced deal search & filter chips, discount badges, and one-tap list addition — Phase 26
- ✓ **CORE-01..04**: 7-day meal planner & recipes, bills & recurrence, chores & rotation drag-drop, and household settings with Web Push & invites — Phase 27
- ✓ **VERIFY-01..03**: 58/58 unit/harness test files (377/377 tests), 8 Angular M3 Playwright E2E specs (29/29 tests), and 4-way WCAG 2.1 AA accessibility matrix — Phase 28

### Validated (v3.2)

- ✓ **UPG-01**: Upgraded `apps/web` core Angular packages from 19.2.x to 21.2.28 with explicit `@angular/forms: ^21.2.28` and isolated local `typescript ~5.9.3` — Phase 29
- ✓ **UPG-02**: Upgraded aligned ecosystem packages (`@angular/material`/`cdk` 21.2.14, stable `@tanstack/angular-query` 5.108.9, `@analogjs/*` 3.2.1, `@testing-library/angular` 19.7.0, `zone.js` ~0.16.4) with zero bespoke `.css` files and zero `::ng-deep` — Phase 29
- ✓ **UPG-03**: Migrated runtime/test configs (`app.config.ts`, `test-setup.ts`, `DOCUMENT` imports, `TestBed.tick()`, `MATERIAL_ANIMATIONS`) and verified 303.3–311.3 KB gzipped app shell within 350 KB budget — Phases 29 & 30
- ✓ **UPG-04**: Removed all 12 Angular 19.x EOL GHSA entries from `scripts/audit-allowlist.json` (only 6 upstream `domutils` entries remain) — Phase 29
- ✓ **POL-01**: Accessible Material 3 `Appearance` toggle (`System`/`Light`/`Dark`) in Settings wired to `ThemeService.setPreference()` with immediate `html.dark-theme` toggle and `localStorage` persistence — Phase 30
- ✓ **POL-02**: Live `ShellComponent` `lists` and `hub` `MatBadge` counts derived from `HOUSEHOLD_SCOPE` queries, hidden at zero, and reset cleanly on household switch or sign-out — Phase 30
- ✓ **POL-03**: Normalized `bills.service.ts` and `chores.service.ts` inactive query-key sentinels from `hhId ?? 'none'` to `['inactive-*']` — Phase 30
- ✓ **VER-01**: All 58 `@hestia/web` unit/harness test files (380/380 tests) pass above 85/80/80/85 coverage thresholds (93.59% / 80.77% / 91.14% / 94.88%) plus all non-web workspace test suites — Phase 31
- ✓ **VER-02**: Full 33-test Playwright E2E suite (21 desktop + 12 mobile) and 4-way zero-exclusion WCAG 2.1 AA matrix pass on Angular 21 alongside all monorepo CI gates — Phase 31

### Active

- (None yet — define in next milestone via `/gsd-new-milestone`)

### Out of Scope

- Multi-tenant household segregation outside existing RLS schema (remains single household or small family circle).
- Rewriting database migration history (migrations remain append-only).
- Replacing Fastify/Postgres core backend tech stack.
- Complex federated OAuth providers (retaining email/password + magic link auth).
- Custom bespoke CSS stylesheet authoring or proprietary non-MD3 HTML element layouts.

## Context

- Brownfield monorepo with 31 completed phases across v1.0, v2.0, v2.1, v3.0, v3.1, and v3.2.
- Custom domain `hestia.aberrance.app` active under Cloudflare Tunnel.
- pnpm workspace with Fastify backend service in `apps/service` and shared packages in `packages/*`.
- Web frontend (`apps/web`) runs on Angular 21.2.28 and `@angular/material` 21.2.14 for strict Material Design 3 with Warm Terracotta Sass theming, zero bespoke `.css` files, zero `::ng-deep`, and stable `@tanstack/angular-query` 5.108.9.

## Constraints

- **No open router ports**: Host server must not require opening ports 80/443 directly to the public internet; Cloudflare Tunnel handles ingress.
- **Zero test regressions**: All existing unit, integration, and E2E tests must remain green.
- **Documentation integrity**: Do not discard operational knowledge when simplifying `README.md`; preserve it in dedicated `docs/` files.
- **Append-only migrations**: Any schema or seed updates must be forward-only.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Rename app to Hestia without verbose philosophical justification | Goddess of the Hearth fits household management; keep documentation clean and direct | Validated — Phase 8 |
| Use Cloudflare Tunnel (`cloudflared`) instead of port forwarding or Tailscale Funnel | Zero exposed host ports, automatic edge SSL, and native Cloudflare DNS integration | Validated — Phase 9 |
| Enable GoTrue Magic Links via Resend / Postmark SMTP | Seamless passwordless sign-in with verified deliverability on custom domain | Validated — Phase 10 |
| Update VAPID subject to `mailto:admin@aberrance.app` | RFC 8292 compliance required by Apple and Mozilla push endpoints | Validated — Phase 11 |
| Full rebrand (PWA, CLI, package scopes `@hestia/*`, env vars `HESTIA_*`) | Complete architectural consistency across monorepo and operations | Validated — Phase 8 |
| Abstract `README.md` into dedicated `docs/` runbooks | Keeps main landing clean for new developers while preserving in-depth runbooks | Validated — Phase 7 |
| Archive v1.0 phases into `.planning/milestones/v1.0/` | Clears clutter from active planning directory while preserving audit trail | Validated — Phase 7 |
| Derive promotional unit & original prices mathematically | Half-up rounding with 1%-95% sanity bounds translates marketing stories into structured prices | Validated — Phase 13 |
| Bounded 4-worker pool with 150ms pacing & 2,000-item LRU cache for Flipp | Eliminates 15-minute ingestion serialization bottleneck while respecting upstream limits | Validated — Phase 13 |
| Anchor primary sale price with inline discount badge & single-price fallback | Highlights real savings cleanly without duplicate badges or zero/null discount confusion | Validated — Phase 13 |
| Standardize entire frontend on Google Material Design 3 (`@material/web`, Material Symbols, `@material/material-color-utilities`) and remove Tailwind/Radix/Lucide | Enforces visual consistency, clean configuration, and native MD3 interaction patterns across all pages | Validated — Phase 17 |
| Unified warm Hestia terracotta/amber MD3 tonal palette replacing per-pillar color ramps | Eliminates visual fragmentation across sections while preserving calm light/dark hierarchy | Validated — Phase 17 |
| Restructure top-level destinations and sub-views around MD3 navigation and minimal clutter | Improves flow of control and reduces nested tabs, card borders, and multi-step sheet friction | Validated — Phase 18 |
| Responsive layout transitions (<840px agenda pills vs >=840px 7-column board) and responsive dialogs (<600px full-screen vs >=600px centered modal) | Native responsive ergonomics tailored to mobile handhelds and desktop screens without duplicate views | Validated — Phase 20 |
| Modular CSS architecture with domain stylesheets and semantic CSS classes | Replaces Tailwind utility class churn with structured, scoped CSS | Validated — Phase 21 |
| Commit-pinned inline SVG Material Symbols Rounded registry (`Icon.tsx`) | Zero font network overhead, zero runtime CSS injection, strict CSP compliance | Validated — Phases 17 & 21 |
| Single-slot persistent FIFO snackbar queue with 4000ms duration and persistent error/Undo | Prevents toast notification stacking while guaranteeing user feedback for critical mutations | Validated — Phases 17 & 19 |
| Angular 19 standalone architecture with official Angular Material 3 Sass theming (`mat.theme`, `mat.system-level-colors`) | Eliminates bespoke CSS and enforces strict Material Design 3 token compliance across all components | Validated — Phase 22 |
| In-memory SVG registry via `MatIconRegistry` and `DomSanitizer` for Material Symbols Rounded | Zero external CDN requests, zero font FOIT/FOUT, typed icon name safety | Validated — Phase 22 |
| TanStack Angular Query with `idb-keyval` persister and Angular Signals integration | Seamless offline cache persistence and reactive state management in Angular 19 | Validated — Phase 22 |
| Explicit `@angular/forms: ^21.2.28` + local `typescript ~5.9.3` in `apps/web` | Prevented transitive `@angular/forms@20.x` peer mismatch and isolated Angular 21 compiler from root TS 6.0.3 | Validated — Phase 29 |
| Remove deprecated `provideAnimationsAsync()`/`provideNoopAnimations()` in favor of `MATERIAL_ANIMATIONS` | Satisfied ESLint `@typescript-eslint/no-deprecated` under `--max-warnings=0` while keeping jsdom overlay assertions instant | Validated — Phase 29 |
| `['inactive-*']` query-key sentinels & `activeHouseholdId()`-gated `computed()` badges | Kept unauthenticated queries outside `HOUSEHOLD_SCOPE` and guaranteed clean badge reset on switch/sign-out | Validated — Phase 30 |
| `animation-duration: 1ms` in `e2e/support/axe.ts` `disableAnimations()` | Ensured Chromium still emits `animationend` so Angular Material 21 `MatBottomSheetContainer.exit()` detaches reliably | Validated — Phase 31 |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-23 after v3.2 milestone*
