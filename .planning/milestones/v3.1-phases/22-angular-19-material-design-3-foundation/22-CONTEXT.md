# Phase 22: Angular 19 & Material Design 3 Foundation - Context

**Gathered:** 2026-11-24  
**Status:** Ready for planning  

<domain>
## Phase Boundary

Initialize Angular 19+ standalone application architecture in `apps/web`, configure `@angular/material` with Hestia Warm Terracotta M3 theming and design tokens (zero bespoke CSS), register inline SVG Material Symbols via `MatIconRegistry`, and establish `@tanstack/angular-query-experimental` with IDB cache.
</domain>

<decisions>
## Implementation Decisions

### Visual Confirmation Gate
- **D-00:** Before committing to any visual elements, display them to the user for confirmation. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets.

### Build Tooling & Bundler Architecture
- **D-01:** Official Angular 19 CLI (`@angular/build:application`) with esbuild production bundling, built-in Vite development server, and `angular.json` in `apps/web`. — **Reversibility:** one-way — Anchors the web application build toolchain, TypeScript compilation, and Sass preprocessing.
- **D-02:** Vitest test runner paired with `@testing-library/angular` and `@angular/cdk/testing` component harnesses. — **Reversibility:** costly — Maintains unified `pnpm test` runner across all monorepo packages.
- **D-03:** Official `@angular/pwa` (`ngsw-config.json` and `@angular/service-worker`) for declarative asset and API caching. — **Reversibility:** costly — Integrates standard Angular service worker for offline shell caching.
- **D-04:** TypeScript path mappings directly targeting `packages/*/src/index.ts` in `tsconfig.json`. — **Reversibility:** reversible — Provides instant live types and eliminates pre-build dependencies across workspace packages.

### Warm Terracotta M3 Theming & Dark Mode
- **D-05:** Official `mat.define-theme` configured in `src/styles/theme.scss` using Angular Material 19 M3 Sass API to compile Warm Terracotta primary seed (`#8e4c32`) into canonical primary, secondary, and neutral tonal palettes. — **Reversibility:** costly — Foundational theming pipeline for all MD3 styling.
- **D-06:** Signal-driven Angular `ThemeService` managing `html.dark-theme` class, listening to `prefers-color-scheme`, supporting manual override, and persisting selection in `localStorage`. — **Reversibility:** reversible — Central theme state management.
- **D-07:** Strict M3 core palette mapping for semantic status indicators (error for danger/failure, tertiary for warning/alert, primary for success/actions) with zero bespoke semantic CSS classes. — **Reversibility:** costly — Eliminates bespoke CSS color rules in favor of canonical Material 3 roles.
- **D-08:** Visual confirmation presentation via a comprehensive visual palette & token preview artifact displaying M3 swatches, surface container tiers, typography scale, and light/dark contrast verification for user sign-off. — **Reversibility:** reversible — Pre-commit review protocol.
- **D-09:** System sans-serif font stack (`system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`) with zero network font downloads, native device performance, and full offline/CSP compliance. — **Reversibility:** reversible — Offline font strategy.
- **D-10:** Standard density (`density: 0`) across all viewports to guarantee accessible 48px touch targets on mobile and consistent MD3 ergonomics. — **Reversibility:** reversible — Material theme density setting.
- **D-11:** Centralized `src/styles/theme.scss` only — zero component stylesheet files; all component token overrides managed via `@include mat.*-overrides(...)` in `theme.scss`; structural layout handled exclusively via Angular Material and CDK containers. — **Reversibility:** costly — Enforces the zero bespoke CSS rule across the codebase.
- **D-12:** `provideAnimationsAsync()` with `prefers-reduced-motion` compliance for smooth, asynchronous MD3 ripple and dialog transitions. — **Reversibility:** reversible — Angular animations provider.
- **D-13:** Canonical M3 surface container hierarchy (pure tonal surface tints: `surfaceContainerLow` for cards, `surfaceContainerHigh` for dialogs/sheets) without legacy drop shadows. — **Reversibility:** costly — Visual container composition standard.
- **D-14:** Standard M3 shape system: full pill (9999px) for buttons, chips, FABs; 12-16px for cards; 28px for dialogs and bottom sheets. — **Reversibility:** reversible — M3 design token mapping.
- **D-15:** CDK `HighContrastModeDetector` and `@media (forced-colors: active)` border rules for automatic Windows high contrast accessibility compliance. — **Reversibility:** reversible — Accessibility theming support.

### Material Symbols SVG Registry
- **D-16:** Upfront static registration of all ~45 icons in `app.config.ts` via `MatIconRegistry.addSvgIconLiteral` with `DomSanitizer.bypassSecurityTrustHtml` for zero layout shifts and instant rendering. — **Reversibility:** costly — Central icon delivery architecture.
- **D-17:** Download raw SVGs via script or npm to fetch latest Material Symbols Rounded directly during build. — **Reversibility:** reversible — Icon generation workflow.
- **D-18:** Register both Outlined and Filled pairs for navigation items (filled icon for active destination, outlined for inactive) per MD3 navigation guidelines. — **Reversibility:** reversible — Navigation icon states.
- **D-19:** Strongly typed `IconName` union exported from icon registry module preventing typos and providing autocomplete in component templates. — **Reversibility:** reversible — TypeScript typing helper.

### TanStack Angular Query & IDB Persistence
- **D-20:** `provideTanStackQuery` with `QueryClient` defaults of 5-minute `staleTime` and 24-hour `gcTime` for offline PWA data caching. — **Reversibility:** reversible — QueryClient configuration.
- **D-21:** `persistQueryClient` with `createAsyncStoragePersister` wrapping `idb-keyval` for asynchronous IndexedDB cache hydration before rendering. — **Reversibility:** costly — Offline cache persistence engine.
- **D-22:** Dedicated domain query services (`core/queries/*`) encapsulating `injectQuery` and typed Signal accessors; components remain thin presentation. — **Reversibility:** costly — Architecture pattern for data layer.
- **D-23:** `OnlineManager` and window focus refetch enabled for automatic background synchronization when reconnecting. — **Reversibility:** reversible — TanStack Query event listeners.

### Claude's Discretion
- None explicitly chosen as "you decide" — all decisions directly selected by user.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture & Foundation
- `.planning/research/ARCHITECTURE.md` — Component structure, Signals data flow, and CDK BreakpointObserver strategy
- `.planning/research/SUMMARY.md` — Technical stack rationale, Angular 19 + Angular Material 3 shift
- `.planning/research/PITFALLS.md` — Critical anti-patterns (no ::ng-deep, no custom HTML wrappers, no Google font CDNs)

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — Foundation requirements FND-01 through FND-04
- `.planning/PROJECT.md` — Core values, tenant isolation, and milestone roadmap
- `.planning/ROADMAP.md` — Phase 22 scope, goals, and success criteria
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `packages/shared`, `packages/matching`, `packages/recurrence`: Shared domain logic, schemas, and recurrence engines.
- `apps/web/src/lib/config.ts`: Environment configuration helpers for Supabase and Fastify API.
- `apps/web/src/lib/money.ts`: Currency formatting utilities.
- `apps/web/src/lib/household-date.ts`: Deterministic household date utilities.

### Established Patterns
- Monorepo package management with `pnpm`.
- Fastify service running in Docker with RLS tenant boundary on Postgres.
- Offline-first caching via `idb-keyval`.

### Integration Points
- `apps/web/angular.json`: New Angular CLI configuration.
- `apps/web/src/app/app.config.ts`: Root Angular application configuration hosting providers.
- `apps/web/src/styles/theme.scss`: Global Angular Material M3 theme and design tokens.
</code_context>

<specifics>
## Specific Ideas

- **Visual Confirmation Rule:** The user explicitly instructed: *"Before committing to any visual elements, you must display them to me for confirmation."*
- A comprehensive visual palette & token preview artifact must be generated and presented for user verification and sign-off before committing visual elements.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed strictly within the Phase 22 foundation scope.
</deferred>

---

*Phase: 22-Angular 19 & Material Design 3 Foundation*  
*Context gathered: 2026-11-24*  
