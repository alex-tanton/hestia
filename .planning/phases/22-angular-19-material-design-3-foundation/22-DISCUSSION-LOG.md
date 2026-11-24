# Phase 22: Angular 19 & Material Design 3 Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-24  
**Phase:** 22-Angular 19 & Material Design 3 Foundation  
**Areas discussed:** Build Tooling & Bundler Architecture, Warm Terracotta M3 Theming & Dark Mode, Material Symbols SVG Registry, TanStack Angular Query & IDB Persistence  

---

## User Directive
- **Directive:** "Before committing to any visual elements, you must display them to me for confirmation."
- **Status:** Locked as mandatory gate D-00.

---

## Build Tooling & Bundler Architecture

| Option | Description | Selected |
|--------|-------------|----------|
| Official Angular 19 CLI (@angular/build:application) | Standard angular.json, esbuild production builds with built-in Vite dev server, full @angular/material Sass support, and first-party service worker integration | ✓ |
| Vite + @analogjs/vite-plugin-angular | Retain pure vite.config.ts setup using AnalogJS plugin for JIT/AOT Angular compilation | |
| You decide | Claude discretion based on pnpm workspace and CI stability | |

**User's choice:** Official Angular 19 CLI (@angular/build:application)  
**Notes:** Establishes first-party Angular CLI build setup for `apps/web`.

| Option | Description | Selected |
|--------|-------------|----------|
| Vitest with @testing-library/angular & CDK Harnesses | Maintains monorepo consistency with pnpm test/coverage and fast ESM test execution | ✓ |
| Angular CLI test builder (Karma / Web Test Runner) | Strict official Angular CLI browser-based test execution | |
| You decide | Claude discretion based on monorepo Vitest setup | |

**User's choice:** Vitest with @testing-library/angular & CDK Harnesses  
**Notes:** Retains Vitest for uniform test commands across monorepo packages.

| Option | Description | Selected |
|--------|-------------|----------|
| Custom TypeScript Service Worker (src/sw.ts) | Preserves Hestia's specialized Web Push VAPID handling, Flipp/OFF image caching quotas, and background sync logic | |
| Official @angular/pwa (ngsw-config.json) | Declarative asset and API caching using Angular's built-in service worker package | ✓ |
| You decide | Claude discretion to ensure Web Push and offline compatibility | |

**User's choice:** Official @angular/pwa (ngsw-config.json)  
**Notes:** Standardizes PWA service worker on `@angular/pwa` configuration.

| Option | Description | Selected |
|--------|-------------|----------|
| Direct TypeScript path mapping to packages/*/src/index.ts | Zero pre-build step needed across monorepo packages; instant live types during development | ✓ |
| Consume built package outputs (packages/*/dist) | Requires pre-building workspace packages before apps/web can build or typecheck | |
| You decide | Claude discretion to align with root tsconfig.json | |

**User's choice:** Direct TypeScript path mapping to packages/*/src/index.ts  
**Notes:** Instant monorepo TypeScript DX without intermediate builds.

---

## Warm Terracotta M3 Theming & Dark Mode

| Option | Description | Selected |
|--------|-------------|----------|
| Official mat.define-theme in theme.scss | Uses Angular Material 19 M3 Sass API to generate complete primary, secondary, and neutral tonal palettes for Warm Terracotta | ✓ |
| CSS Custom Property token bridge | Export raw tonal palettes from @material/material-color-utilities and inject via root CSS variables | |
| You decide | Claude discretion for cleanest M3 compliance | |

**User's choice:** Official mat.define-theme in theme.scss  
**Notes:** Leverages official Angular Material 19 M3 Sass APIs.

| Option | Description | Selected |
|--------|-------------|----------|
| Angular ThemeService with html.dark-theme class | Signal-driven theme service supporting system preference, manual override, localStorage persistence, and applying .dark-theme to documentElement | ✓ |
| Pure media query (@media prefers-color-scheme: dark) | Strictly follows OS/browser preference with zero JS switching or storage | |
| You decide | Claude discretion for responsive theme handling | |

**User's choice:** Angular ThemeService with html.dark-theme class  
**Notes:** Signal-driven theme service persisted in localStorage with system preference listener.

| Option | Description | Selected |
|--------|-------------|----------|
| Semantic status token variables in theme.scss | Carry forward Phase 17's verified status tokens (#15803D, #A16207, #0369A1) with on-status text pairs guaranteed >= 4.5:1 AA contrast | |
| Strict M3 core palette mapping | Map status messages to standard M3 roles (error for failure/danger, tertiary for warning, primary for success) | ✓ |
| You decide | Claude discretion based on WCAG 2.1 AA requirements | |

**User's choice:** Strict M3 core palette mapping  
**Notes:** Eliminates custom semantic CSS tokens completely in favor of official Material 3 role tokens.

| Option | Description | Selected |
|--------|-------------|----------|
| Comprehensive visual palette & token preview artifact | Present full M3 palette swatches, surface container tiers, typography scale, and light/dark contrast verification for sign-off | ✓ |
| Headless browser screenshot capture via Playwright | Render a test foundation harness page in headless browser and provide captured visual screenshots | |
| You decide | Claude discretion to best fulfill the visual confirmation directive | |

**User's choice:** Comprehensive visual palette & token preview artifact  
**Notes:** Meets user's confirmation directive prior to code commits.

| Option | Description | Selected |
|--------|-------------|----------|
| System sans-serif font stack (system-ui, -apple-system, Roboto, sans-serif) | Zero network font downloads; native device performance and full offline reliability | ✓ |
| Self-hosted WOFF2 font bundle in public/fonts | Bundles Roboto / Outfit locally in the PWA build with @font-face rules | |
| You decide | Claude discretion for offline PWA compliance | |

**User's choice:** System sans-serif font stack  
**Notes:** Zero font CDN downloads; satisfies offline PWA requirements.

| Option | Description | Selected |
|--------|-------------|----------|
| Retain exact Warm Terracotta seed (#8e4c32) | Unifies brand color across all milestones with canonical M3 tonal palette generation | ✓ |
| Pair #8e4c32 primary with customized tertiary/secondary seeds | Explicitly specify secondary/tertiary seed colors in mat.define-theme | |
| You decide | Claude discretion based on M3 palette balance | |

**User's choice:** Retain exact Warm Terracotta seed (#8e4c32)  
**Notes:** Retains brand color from previous milestones.

| Option | Description | Selected |
|--------|-------------|----------|
| Standard density (density: 0) | Guarantees accessible 48px touch targets on mobile and consistent MD3 ergonomics across devices | ✓ |
| Adaptive density (0 on mobile, -1 on desktop) | Tighter tables and lists on desktop screens with full-size targets on touch devices | |
| You decide | Claude discretion for responsive ergonomics | |

**User's choice:** Standard density (density: 0)  
**Notes:** Accessible touch targets on all viewports.

| Option | Description | Selected |
|--------|-------------|----------|
| Centralized theme.scss only | Zero component stylesheet files; all token overrides managed in theme.scss; structural layout via Angular Material & CDK containers | ✓ |
| Component-level styles permitted strictly for layout/flex/grid | Components may have .scss files, but zero color/font overrides allowed outside tokens | |
| You decide | Claude discretion to enforce zero bespoke CSS | |

**User's choice:** Centralized theme.scss only  
**Notes:** Strict zero bespoke CSS enforcement.

| Option | Description | Selected |
|--------|-------------|----------|
| provideAnimationsAsync() with prefers-reduced-motion | Smooth MD3 ripple and dialog animations loaded asynchronously, respecting accessibility preferences | ✓ |
| provideNoopAnimations() | Disables all Material animations for instant state changes and minimal runtime bundle | |
| You decide | Claude discretion for performance and accessibility | |

**User's choice:** provideAnimationsAsync() with prefers-reduced-motion  
**Notes:** Async animation loading with motion preference checks.

| Option | Description | Selected |
|--------|-------------|----------|
| Canonical M3 surface container hierarchy | Pure tonal surface tints (surfaceContainerLow for cards, surfaceContainerHigh for dialogs) without legacy drop shadows | ✓ |
| Hybrid elevation | M3 tonal surface tinting combined with subtle elevation shadows for desktop cards | |
| You decide | Claude discretion based on M3 design specs | |

**User's choice:** Canonical M3 surface container hierarchy  
**Notes:** Pure tonal surface containers across all components.

| Option | Description | Selected |
|--------|-------------|----------|
| Standard M3 shape system | Full pill shape for buttons, chips, search bars, and FABs; 12-16px for cards; 28px for dialogs and bottom sheets | ✓ |
| Subtle rounded shape scale | Reduced radii (max 8-12px) across all components for a squarer interface aesthetic | |
| You decide | Claude discretion based on official M3 specifications | |

**User's choice:** Standard M3 shape system  
**Notes:** Standard M3 pill and card rounded geometry.

| Option | Description | Selected |
|--------|-------------|----------|
| CDK HighContrastModeDetector & forced-colors media query | Automatic compliance for high contrast display modes and Windows accessibility settings | ✓ |
| Manual high-contrast theme variant in theme.scss | User-selectable third theme mode alongside light and dark | |
| You decide | Claude discretion for WCAG 2.1 AA compliance | |

**User's choice:** CDK HighContrastModeDetector & forced-colors media query  
**Notes:** Automatic high-contrast accessibility compliance.

---

## Material Symbols SVG Registry

| Option | Description | Selected |
|--------|-------------|----------|
| Upfront static registration in app.config.ts | Registers all ~45 icons at bootstrap via MatIconRegistry.addSvgIconLiteral; zero layout shift, instant rendering on every screen | ✓ |
| On-demand IconRegistryService | Registers SVG literals dynamically when components request them to shave a few bytes off initial bundle | |
| You decide | Claude discretion for icon rendering performance | |

**User's choice:** Upfront static registration in app.config.ts  
**Notes:** Zero layout shift, instant icons on every route.

| Option | Description | Selected |
|--------|-------------|----------|
| Port verified icon-paths.ts dictionary from Phase 17 | Reuses the vetted, zero-dependency SVG strings from google/material-design-icons with exact names matching Hestia features | |
| Re-download raw SVGs via script or npm | Fetch latest Material Symbols Rounded directly during build | ✓ |
| You decide | Claude discretion for supply-chain integrity | |

**User's choice:** Re-download raw SVGs via script or npm  
**Notes:** Automated script / npm tool fetches raw Material Symbols Rounded SVGs during build.

| Option | Description | Selected |
|--------|-------------|----------|
| Register both Outlined and Filled pairs for navigation items | Matches official MD3 specification (filled icon for active destination, outlined for inactive) | ✓ |
| Single icon variant with primary color tinting | Simplifies registry by using outlined icons everywhere with active color states | |
| You decide | Claude discretion for MD3 fidelity | |

**User's choice:** Register both Outlined and Filled pairs for navigation items  
**Notes:** Faithful adherence to MD3 navigation destination icons.

| Option | Description | Selected |
|--------|-------------|----------|
| Strongly typed IconName union | Exported TypeScript type union with strict autocomplete preventing typos in component templates | ✓ |
| Open string identifiers | Standard Angular Material mat-icon svgIcon="string" without compile-time check | |
| You decide | Claude discretion for DX and typing safety | |

**User's choice:** Strongly typed IconName union  
**Notes:** Compile-time type check on all icon names.

---

## TanStack Angular Query & IDB Persistence

| Option | Description | Selected |
|--------|-------------|----------|
| provideTanStackQuery with 5-min staleTime and 24-hr gcTime | Optimal balance between responsive cached offline views and automatic background freshness | ✓ |
| Aggressive caching (15-min staleTime) | Maximizes offline resilience and battery savings for mobile PWA usage | |
| You decide | Claude discretion for offline PWA data caching | |

**User's choice:** provideTanStackQuery with 5-min staleTime and 24-hr gcTime  
**Notes:** Default QueryClient caching parameters configured.

| Option | Description | Selected |
|--------|-------------|----------|
| persistQueryClient with createAsyncStoragePersister & idb-keyval | Asynchronously restores cache from IndexedDB before rendering; preserves offline instant boot | ✓ |
| Synchronous localStorage persister | Simpler storage model, but capped at 5MB quota and blocks main thread on large deal/grocery sets | |
| You decide | Claude discretion for offline PWA storage | |

**User's choice:** persistQueryClient with createAsyncStoragePersister & idb-keyval  
**Notes:** Preserves asynchronous IndexedDB offline persistence.

| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated Domain Query Services (core/queries/*) | Encapsulates injectQuery and query keys in singleton services; components remain pure presentation and easy to test with harnesses | ✓ |
| Direct injectQuery in component controllers | Inline query calls inside each component class | |
| You decide | Claude discretion for testability and code organization | |

**User's choice:** Dedicated Domain Query Services (core/queries/*)  
**Notes:** Components inject query services and read typed Signals.

| Option | Description | Selected |
|--------|-------------|----------|
| OnlineManager & window focus refetch enabled | Automatically syncs pending mutations and refetches stale lists when network recovers or user switches back to app | ✓ |
| Network-only refetch (focus refetch disabled) | Only refetches when connection state changes, avoiding unexpected refetches during active multi-tasking | |
| You decide | Claude discretion for mobile PWA behavior | |

**User's choice:** OnlineManager & window focus refetch enabled  
**Notes:** Automatic sync on network reconnect and app refocus.

---

## Claude's Discretion

None — all decisions were explicitly selected by the user.

## Deferred Ideas

None — all topics addressed remained within the Phase 22 foundation scope.
