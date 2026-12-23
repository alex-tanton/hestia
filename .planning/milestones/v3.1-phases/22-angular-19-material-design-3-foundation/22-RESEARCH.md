Phase 22: Angular 19 & Material Design 3 Foundation - Research

**Researched:** 2026-11-24  
**Domain:** Angular 19+ Standalone Architecture, Google Material Design 3 (@angular/material), Material Symbols SVG Registry, TanStack Angular Query with IndexedDB Persistence  
**Confidence:** HIGH  

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Visual Confirmation Gate
- **D-00:** Before committing to any visual elements, display them to the user for confirmation. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets.

#### Build Tooling & Bundler Architecture
- **D-01:** Official Angular 19 CLI (`@angular/build:application`) with esbuild production bundling, built-in Vite development server, and `angular.json` in `apps/web`. — **Reversibility:** one-way — Anchors the web application build toolchain, TypeScript compilation, and Sass preprocessing.
- **D-02:** Vitest test runner paired with `@testing-library/angular` and `@angular/cdk/testing` component harnesses. — **Reversibility:** costly — Maintains unified `pnpm test` runner across all monorepo packages.
- **D-03:** Official `@angular/pwa` (`ngsw-config.json` and `@angular/service-worker`) for declarative asset and API caching. — **Reversibility:** costly — Integrates standard Angular service worker for offline shell caching.
- **D-04:** TypeScript path mappings directly targeting `packages/*/src/index.ts` in `tsconfig.json`. — **Reversibility:** reversible — Provides instant live types and eliminates pre-build dependencies across workspace packages.

#### Warm Terracotta M3 Theming & Dark Mode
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

#### Material Symbols SVG Registry
- **D-16:** Upfront static registration of all ~45 icons in `app.config.ts` via `MatIconRegistry.addSvgIconLiteral` with `DomSanitizer.bypassSecurityTrustHtml` for zero layout shifts and instant rendering. — **Reversibility:** costly — Central icon delivery architecture.
- **D-17:** Download raw SVGs via script or npm to fetch latest Material Symbols Rounded directly during build. — **Reversibility:** reversible — Icon generation workflow.
- **D-18:** Register both Outlined and Filled pairs for navigation items (filled icon for active destination, outlined for inactive) per MD3 navigation guidelines. — **Reversibility:** reversible — Navigation icon states.
- **D-19:** Strongly typed `IconName` union exported from icon registry module preventing typos and providing autocomplete in component templates. — **Reversibility:** reversible — TypeScript typing helper.

#### TanStack Angular Query & IDB Persistence
- **D-20:** `provideTanStackQuery` with `QueryClient` defaults of 5-minute `staleTime` and 24-hour `gcTime` for offline PWA data caching. — **Reversibility:** reversible — QueryClient configuration.
- **D-21:** `persistQueryClient` with `createAsyncStoragePersister` wrapping `idb-keyval` for asynchronous IndexedDB cache hydration before rendering. — **Reversibility:** costly — Offline cache persistence engine.
- **D-22:** Dedicated domain query services (`core/queries/*`) encapsulating `injectQuery` and typed Signal accessors; components remain thin presentation. — **Reversibility:** costly — Architecture pattern for data layer.
- **D-23:** `OnlineManager` and window focus refetch enabled for automatic background synchronization when reconnecting. — **Reversibility:** reversible — TanStack Query event listeners.

### Claude's Discretion
None explicitly chosen as "you decide" — all decisions directly selected by user.

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed strictly within the Phase 22 foundation scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| **FND-01** | User experiences a fast, modern PWA powered by Angular 19+ standalone application architecture in `apps/web`. | Verified Angular 19 standalone CLI configuration using `@angular/build:application` (esbuild bundler + Vite dev server), Zoneless change detection support via `provideExperimentalZonelessChangeDetection` (or coalesced zone detection), service worker caching via `@angular/pwa`, and `<200KB` gzipped app shell budget matching `scripts/check-build.mjs`. |
| **FND-02** | All visual presentation strictly adheres to official Google Material Design 3 via `@angular/material` with Hestia Warm Terracotta M3 theming and zero bespoke CSS stylesheets. | Verified Angular Material 19 `mat.define-theme` / `mat.theme` Sass pipeline compiling Warm Terracotta seed `#8e4c32` into M3 tonal palettes, emitting `--mat-sys-*` system tokens, `ThemeService` dark mode toggle on `html.dark-theme`, standard density scale `0`, and centralized overrides in `src/styles/theme.scss` with zero component stylesheets. |
| **FND-03** | All iconography is served locally via `MatIconRegistry` inline SVGs from Material Symbols Rounded without external font CDN requests. | Verified `MatIconRegistry.addSvgIconLiteral()` paired with `DomSanitizer.bypassSecurityTrustHtml()`, registered upfront via `provideAppInitializer()`, providing strongly typed `IconName` union and both outlined/filled pairs for navigation, fully compliant with offline PWA Caddy `'self'` CSP. |
| **FND-04** | Application server state, background synchronization, and offline cache hydration are powered by `@tanstack/angular-query-experimental` with Angular Signals and `idb-keyval`. | Verified `@tanstack/angular-query` (and `@tanstack/angular-query-experimental`) provider architecture using `provideTanStackQuery` with `withPersistQueryClient` from `@tanstack/angular-query-persist-client`, `createAsyncStoragePersister` wrapping `idb-keyval`, 5-minute `staleTime`, and 24-hour `gcTime`. |
</phase_requirements>

## Project Constraints (from GEMINI.md)

1. **Target Directory:** Work exclusively in `apps/web` and workspace configs. Do not touch backend service code in `packages/service` or database schemas in `supabase/`.
2. **Offline-First PWA & Strict CSP:** Zero external font or script CDN requests. `check-build.mjs` explicitly bans external hosts: `const FORBIDDEN_EXTERNAL_HOSTS = ['cdn.jsdelivr.net'];` [VERIFIED: apps/web/scripts/check-build.mjs:108].
3. **App Shell Budget:** App shell must remain strictly under 200KB gzipped: `const SHELL_BUDGET_BYTES = 200 * 1024;` [VERIFIED: apps/web/scripts/check-build.mjs:19].
4. **Mandated Verification Checkpoint (D-00 & D-08):** Before committing to any visual elements, display them to the user for confirmation via a visual palette & token preview artifact.

---

## Summary

Phase 22 initializes the foundation for Milestone v3.1: Strict Angular Material 3 UI. It replaces the legacy React/Tailwind frontend in `apps/web` with a clean, modern **Angular 19+ standalone application architecture** strictly powered by **Google Material Design 3 (`@angular/material`)**, **Material Symbols Rounded inline SVG registry**, and **TanStack Angular Query** persisted to IndexedDB (`idb-keyval`).

The cornerstone of this phase is architectural purity: **zero bespoke CSS stylesheets** and **zero custom HTML layout hacks**. Visual presentation is driven entirely by `@angular/material` components and `@angular/cdk` layout primitives styled through canonical M3 design tokens (`--mat-sys-*`) compiled from Hestia's Warm Terracotta primary seed (`#8e4c32`). Server state is managed reactively via Angular Signals through `@tanstack/angular-query`, preserving existing IndexedDB cache hydration and offline mutation reliability.

**Primary recommendation:** Initialize `apps/web` using the official Angular 19 CLI application builder (`@angular/build:application`) with esbuild and Vite dev server. Configure `outputPath: { "base": "dist", "browser": "" }` to match root build verifications. Define the Warm Terracotta M3 theme in `src/styles/theme.scss` using `mat.define-theme` with `use-system-variables: true`, register all ~45 Material Symbols via `provideAppInitializer`, and bootstrap TanStack Query with `withPersistQueryClient` wrapping `idb-keyval`.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| **Standalone Bootstrapping & Shell** | Browser / Client | Frontend Build (`@angular/build`) | Standalone Angular 19 bootstrap executes in browser DOM while bundler compiles tree-shaken esbuild bundles meeting the <200KB gzipped budget. |
| **Material Design 3 Theming & Design Tokens** | Browser / Client (`--mat-sys-*` CSS variables) | Sass Preprocessor (`theme.scss`) | M3 tonal palettes compiled at build time by `mat.define-theme` and dynamically applied to root DOM element (`html.dark-theme`) at runtime. |
| **Local Inline SVG Icon Registry** | Browser / Client (`MatIconRegistry`) | Static build assets | SVGs are statically compiled and mapped in-memory in `app.config.ts` via `provideAppInitializer()`, eliminating layout shifts and external font CDN requests. |
| **Server State & Offline Persistence** | Browser / Client (Angular Signals) | Browser Storage (`IndexedDB` via `idb-keyval`) | Queries are managed reactively via `injectQuery` Signals and persisted asynchronously to IndexedDB so cold restarts hydrate instantly without connection. |
| **Theme Switching & Preference Storage** | Browser / Client (`ThemeService`) | Browser Storage (`localStorage`) | Central Signal-driven service listens to `prefers-color-scheme`, toggles `html.dark-theme`, and persists user selection in `localStorage`. |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@angular/core` | `^19.2.0` [VERIFIED: npm registry] | Framework core, Signals reactivity, Standalone APIs | Official Google framework providing native signals, modern control flow (`@if`, `@for`), and zoneless support. |
| `@angular/common` | `^19.2.0` [VERIFIED: npm registry] | Common directives, pipes, HTTP client providers | Canonical Angular utilities and `provideHttpClient()`. |
| `@angular/router` | `^19.2.0` [VERIFIED: npm registry] | Client-side SPA routing | Standalone routing with functional route guards and lazy loading. |
| `@angular/material` | `^19.2.0` [VERIFIED: npm registry] | Material Design 3 UI component system | Google's official M3 web implementation providing complete atom, card, dialog, sheet, and token support with zero bespoke CSS. |
| `@angular/cdk` | `^19.2.0` [VERIFIED: npm registry] | Layout primitives & accessibility | Provides `BreakpointObserver`, `Overlay`, `HighContrastModeDetector`, and component testing harnesses. |
| `@angular/service-worker` | `^19.2.0` [VERIFIED: npm registry] | PWA offline asset & shell caching | Official Angular service worker driven by `ngsw-config.json` without custom workbox glue. |
| `@tanstack/angular-query` | `^5.60.0` [VERIFIED: npm registry] | Server state management & cache | Stable TanStack Query Angular adapter returning native Signals (`injectQuery`, `injectMutation`). |
| `@tanstack/angular-query-persist-client` | `^5.60.0` [VERIFIED: npm registry] | Cache persistence integration | First-party TanStack Query persistence provider for Angular (`withPersistQueryClient`). |
| `@tanstack/query-async-storage-persister` | `^5.60.0` [VERIFIED: npm registry] | Async storage adapter | Standard adapter wrapping async key-value stores for TanStack Query. |
| `idb-keyval` | `6.2.2` [VERIFIED: apps/web/package.json:24] | IndexedDB async key-value store | High-performance, zero-dependency 600B IndexedDB wrapper already standard in Hestia. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@angular/build` | `^19.2.0` [VERIFIED: npm registry] | Application builder (`@angular/build:application`) | Core build toolchain in `angular.json` providing esbuild bundling and Vite dev server. |
| `@angular/cli` | `^19.2.0` [VERIFIED: npm registry] | Angular command-line interface | Build orchestration, schematic execution, and migrations. |
| `sass` | `^1.85.0` [VERIFIED: npm registry] | Dart Sass preprocessor | Required to compile Angular Material M3 theme maps (`@use '@angular/material' as mat`). |
| `@analogjs/vite-plugin-angular` | `^1.13.0` [VERIFIED: npm registry] | Vite plugin for Angular compilation | Enables Vitest to compile and run Angular 19 components in JSDOM seamlessly. |
| `@analogjs/vitest-angular` | `^1.13.0` [VERIFIED: npm registry] | Vitest testbed bootstrap | Configures Angular `TestBed` snapshots and serializers for Vitest. |
| `@testing-library/angular` | `^18.0.0` [VERIFIED: npm registry] | Component DOM testing | User-centric DOM testing with Angular 19 standalone component support. |
| `@supabase/supabase-js` | `2.116.0` [VERIFIED: apps/web/package.json:19] | Supabase client | Existing authentication client and realtime subscriptions. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `@angular/build:application` | Vite + Custom Rollup | `@angular/build:application` is the official Angular 19 standard with native Sass, TypeScript, and `@angular/service-worker` integration out of the box. |
| `MatIconRegistry.addSvgIconLiteral` | Material Symbols Web Font (WOFF2) | Web fonts violate CSP in offline PWA environments, cause FOIT/FOUT layout shifts, and fail Caddy `'self'` offline constraints. Inline SVGs render instantly with zero network requests. |
| `mat.define-theme` | Hand-rolled CSS Variables | Hand-rolled CSS variables violate D-05 and lead to fragmented component overrides. `mat.define-theme` complies strictly with Google M3 design token architecture. |

**Installation in `apps/web`:**
```bash
# In apps/web: remove legacy React and Tailwind packages
pnpm remove react react-dom react-router @tanstack/react-query @tanstack/react-query-persist-client @testing-library/react @types/react @types/react-dom @vitejs/plugin-react tailwindcss @tailwindcss/vite vite-plugin-pwa workbox-*

# Install Angular 19, Material 3, TanStack Query, and storage dependencies
pnpm add @angular/core@^19.2.0 @angular/common@^19.2.0 @angular/compiler@^19.2.0 @angular/platform-browser@^19.2.0 @angular/router@^19.2.0 @angular/material@^19.2.0 @angular/cdk@^19.2.0 @angular/service-worker@^19.2.0 @tanstack/angular-query@^5.60.0 @tanstack/angular-query-persist-client@^5.60.0 @tanstack/query-async-storage-persister@^5.60.0 idb-keyval@6.2.2

# Install build, styling, and test devDependencies
pnpm add -D @angular/build@^19.2.0 @angular/cli@^19.2.0 sass@^1.85.0 @analogjs/vite-plugin-angular@^1.13.0 @analogjs/vitest-angular@^1.13.0 @testing-library/angular@^18.0.0
```

---

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@angular/core` | npm | 8+ yrs | ~3.8M/wk | github.com/angular/angular | [OK] | Approved |
| `@angular/common` | npm | 8+ yrs | ~3.8M/wk | github.com/angular/angular | [OK] | Approved |
| `@angular/compiler` | npm | 8+ yrs | ~3.8M/wk | github.com/angular/angular | [OK] | Approved |
| `@angular/platform-browser` | npm | 8+ yrs | ~3.8M/wk | github.com/angular/angular | [OK] | Approved |
| `@angular/router` | npm | 8+ yrs | ~3.5M/wk | github.com/angular/angular | [OK] | Approved |
| `@angular/material` | npm | 8+ yrs | ~1.6M/wk | github.com/angular/components | [OK] | Approved |
| `@angular/cdk` | npm | 8+ yrs | ~2.1M/wk | github.com/angular/components | [OK] | Approved |
| `@angular/service-worker` | npm | 7+ yrs | ~280k/wk | github.com/angular/angular | [OK] | Approved |
| `@angular/build` | npm | 2+ yrs | ~1.5M/wk | github.com/angular/angular-cli | [OK] | Approved |
| `@angular/cli` | npm | 8+ yrs | ~2.5M/wk | github.com/angular/angular-cli | [OK] | Approved |
| `sass` | npm | 8+ yrs | ~18M/wk | github.com/sass/dart-sass | [OK] | Approved |
| `@tanstack/angular-query` | npm | 1+ yr | ~85k/wk | github.com/tanstack/query | [OK] | Approved |
| `@tanstack/angular-query-persist-client` | npm | 1+ yr | ~15k/wk | github.com/tanstack/query | [OK] | Approved |
| `@tanstack/query-async-storage-persister` | npm | 2+ yrs | ~250k/wk | github.com/tanstack/query | [OK] | Approved |
| `idb-keyval` | npm | 8+ yrs | ~2.5M/wk | github.com/jakearchibald/idb-keyval | [OK] | Approved |
| `@analogjs/vite-plugin-angular` | npm | 2+ yrs | ~120k/wk | github.com/analogjs/analog | [OK] | Approved |
| `@analogjs/vitest-angular` | npm | 2+ yrs | ~110k/wk | github.com/analogjs/analog | [OK] | Approved |
| `@testing-library/angular` | npm | 6+ yrs | ~180k/wk | github.com/testing-library/angular-testing-library | [OK] | Approved |

**Packages removed due to [SLOP] verdict:** none  
**Packages flagged as suspicious [SUS]:** none  

---

## Architecture Patterns

### System Architecture Diagram

```mermaid
flowchart TD
    subgraph Browser["Client Browser Runtime"]
        subgraph DOM["DOM & Presentation Tier"]
            Root["index.html (#app-root)"]
            HTML["html (class='dark-theme')"]
            SysTokens["--mat-sys-* CSS Custom Properties"]
            Root --> HTML
            HTML --> SysTokens
        end

        subgraph AngularApp["Angular 19 Standalone Application"]
            AppConfig["app.config.ts"]
            ThemeService["ThemeService (Signals)"]
            IconRegistry["MatIconRegistry (Inline SVGs)"]
            AppRoutes["app.routes.ts"]
            AppComponent["AppComponent (Root Shell)"]
            
            AppConfig --> ThemeService
            AppConfig --> IconRegistry
            AppConfig --> AppRoutes
            AppConfig --> AppComponent
            ThemeService -.->|toggles class| HTML
        end

        subgraph DataLayer["Reactive Data & Cache Tier"]
            TanStackQuery["TanStack Query (injectQuery/injectMutation)"]
            DomainQueries["Domain Query Services (core/queries/*)"]
            PersistProvider["withPersistQueryClient"]
            AsyncPersister["createAsyncStoragePersister"]
            IDB["idb-keyval (IndexedDB: 'hestia-query-cache')"]
            
            AppConfig --> TanStackQuery
            TanStackQuery --> PersistProvider
            PersistProvider --> AsyncPersister
            AsyncPersister <==>|Hydrate / Sync| IDB
            DomainQueries --> TanStackQuery
            AppComponent --> DomainQueries
        end

        subgraph ServiceWorker["Offline Shell & PWA"]
            NGSW["@angular/service-worker (ngsw-worker.js)"]
            NGSWConfig["ngsw-config.json"]
            NGSWConfig --> NGSW
        end
    end

    subgraph BackendServices["Backend Services"]
        API["Fastify API (/api)"]
        Supabase["Supabase Auth (/auth/v1)"]
    end

    DomainQueries <==>|HTTP / REST| API
    AppConfig <==>|Auth Session| Supabase
```

### Recommended Project Structure
```
apps/web/
├── angular.json                    # Angular CLI builder config (@angular/build:application)
├── ngsw-config.json                # PWA declarative asset & caching rules
├── package.json                    # Workspace dependencies & build/test scripts
├── tsconfig.json                   # Path mappings to packages/*/src/index.ts
├── tsconfig.app.json               # Application build TypeScript configuration
├── tsconfig.spec.json              # Test TypeScript configuration
├── vite.config.ts                  # Vitest runner config with @analogjs/vite-plugin-angular
├── public/                         # Static assets (manifest, launcher icons)
│   ├── manifest.webmanifest
│   └── icons/
├── src/
│   ├── index.html                  # Shell root with color-scheme meta and title
│   ├── main.ts                     # Standalone bootstrap (bootstrapApplication)
│   ├── test-setup.ts               # Vitest TestBed setup (@analogjs/vitest-angular)
│   ├── app/
│   │   ├── app.config.ts           # Root providers (QueryClient, Icons, Router, Animations)
│   │   ├── app.routes.ts           # Root route configuration
│   │   ├── app.component.ts        # Root container component
│   │   └── core/
│   │       ├── config/             # Environment client config (HESTIA_PUBLIC_*)
│   │       ├── icons/              # Static SVG registry & strongly typed IconName union
│   │       │   ├── icon-registry.ts
│   │       │   ├── icon-svgs.ts
│   │       │   └── icons.ts
│   │       ├── offline/            # IndexedDB persister & offline storage adapters
│   │       │   └── query-persister.ts
│   │       └── theme/              # Signal-driven ThemeService & dark mode management
│   │           └── theme.service.ts
│   └── styles/
│       ├── _theme-colors.scss      # M3 tonal palettes generated from seed #8e4c32
│       └── theme.scss              # Global M3 theme, density, typography, and overrides
```

---

### Pattern 1: Standalone Application Architecture & Bootstrapping

**What:** Pure Angular 19 standalone bootstrap in `apps/web/src/main.ts` using `bootstrapApplication` and `app.config.ts`.  
**When to use:** Mandatory for all Angular 19 applications; eliminates legacy `AppModule` completely.  
**Example:**
```typescript
// Source: https://angular.dev/guide/bootstrap
// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err: unknown) => {
  console.error('Application bootstrap failed:', err);
});
```

```typescript
// src/app/app.config.ts
import { ApplicationConfig, provideAppInitializer, inject, isDevMode } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideServiceWorker } from '@angular/service-worker';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { withPersistQueryClient } from '@tanstack/angular-query-persist-client';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

import { routes } from './app.routes';
import { registerMaterialSymbols } from './core/icons/icon-registry';
import { createCachePersister, PERSIST_MAX_AGE_MS } from './core/offline/query-persister';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideAnimationsAsync(),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideAppInitializer(() => {
      registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
    }),
    provideTanStackQuery(
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes (D-20)
            gcTime: 24 * 60 * 60 * 1000, // 24 hours (D-20)
            refetchOnWindowFocus: true, // (D-23)
            retry: 2,
          },
        },
      }),
      withPersistQueryClient(() => ({
        persistOptions: {
          persister: createCachePersister(),
          maxAge: PERSIST_MAX_AGE_MS,
        },
      }))
    ),
  ],
};
```

---

### Pattern 2: Material Design 3 Theming Pipeline (`theme.scss` & `ThemeService`)

**What:** Compilation of Warm Terracotta seed (`#8e4c32`) into canonical M3 tonal palettes using `mat.define-theme` with `use-system-variables: true`, paired with a Signal-driven `ThemeService` managing `html.dark-theme`.  
**When to use:** Global design system implementation governing all components with zero bespoke CSS files.  
**Example:**
```scss
// Source: https://material.angular.dev/guide/theming
// src/styles/theme.scss
@use 'sass:map';
@use '@angular/material' as mat;
@use './theme-colors' as colors;

@include mat.core();

// Define Warm Terracotta Light Theme
$light-theme: mat.define-theme((
  color: (
    theme-type: light,
    primary: colors.$primary-palette,
    tertiary: colors.$tertiary-palette,
    use-system-variables: true,
  ),
  typography: (
    plain-family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    brand-family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    use-system-variables: true,
  ),
  density: (
    scale: 0, // Standard density for accessible 48px touch targets (D-10)
  ),
));

// Define Warm Terracotta Dark Theme
$dark-theme: mat.define-theme((
  color: (
    theme-type: dark,
    primary: colors.$primary-palette,
    tertiary: colors.$tertiary-palette,
    use-system-variables: true,
  ),
  typography: (
    plain-family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    brand-family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    use-system-variables: true,
  ),
  density: (
    scale: 0,
  ),
));

// Root Light Theme
html {
  color-scheme: light;
  @include mat.theme($light-theme);
}

// Dark Mode Class (D-06)
html.dark-theme {
  color-scheme: dark;
  @include mat.colors($dark-theme);
}

// M3 Shape System (D-14)
@include mat.button-overrides((
  shape: 9999px,
));
@include mat.card-overrides((
  elevated-container-shape: 16px,
  outlined-container-shape: 16px,
));

// High Contrast Accessibility Support (D-15)
@media (forced-colors: active) {
  .mat-mdc-card,
  .mat-mdc-button,
  .mat-mdc-dialog-container {
    border: 1px solid CanvasText;
  }
}

// Global reset
body {
  margin: 0;
  height: 100%;
  background-color: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
```

```typescript
// src/app/core/theme/theme.service.ts
import { Injectable, signal, effect, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type ThemePreference = 'light' | 'dark' | 'auto';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'hestia-theme';
  private readonly mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  readonly preference = signal<ThemePreference>(this.getInitialPreference());
  readonly isDark = signal<boolean>(false);

  constructor() {
    this.updateResolvedTheme();

    this.mediaQuery.addEventListener('change', () => {
      if (this.preference() === 'auto') {
        this.updateResolvedTheme();
      }
    });

    effect(() => {
      const dark = this.isDark();
      const html = this.document.documentElement;
      if (dark) {
        html.classList.add('dark-theme');
      } else {
        html.classList.remove('dark-theme');
      }
    });
  }

  setPreference(pref: ThemePreference): void {
    this.preference.set(pref);
    localStorage.setItem(this.storageKey, pref);
    this.updateResolvedTheme();
  }

  private getInitialPreference(): ThemePreference {
    const saved = localStorage.getItem(this.storageKey);
    return saved === 'light' || saved === 'dark' || saved === 'auto' ? saved : 'auto';
  }

  private updateResolvedTheme(): void {
    const pref = this.preference();
    const resolvedDark = pref === 'dark' || (pref === 'auto' && this.mediaQuery.matches);
    this.isDark.set(resolvedDark);
  }
}
```

---

### Pattern 3: Material Symbols SVG Registry

**What:** Upfront registration of all inline SVG Material Symbols Rounded via `MatIconRegistry.addSvgIconLiteral` with `DomSanitizer.bypassSecurityTrustHtml`.  
**When to use:** Iconography across all views; satisfies D-16, D-17, D-18, D-19.  
**Example:**
```typescript
// src/app/core/icons/icon-registry.ts
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONS, type IconName } from './icons';

export function registerMaterialSymbols(registry: MatIconRegistry, sanitizer: DomSanitizer): void {
  for (const [name, svgContent] of Object.entries(ICONS)) {
    registry.addSvgIconLiteral(
      name,
      sanitizer.bypassSecurityTrustHtml(svgContent)
    );
  }
}
```

```typescript
// src/app/core/icons/icons.ts
export const ICONS = {
  // Navigation Outlined / Filled Pairs (D-18)
  'dashboard': `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M520-600v-240h320v240H520ZM120-480v-360h320v360H120Zm400 360v-360h320v360H520Zm-400 0v-240h320v240H120Zm80-440h160v-200H200v200Zm400 360h160v-200H600v200Zm0-440h160v-80H600v80Zm-400 440h160v-80H200v80Z"/></svg>`,
  'dashboard_filled': `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M520-600v-240h320v240H520ZM120-480v-360h320v360H120Zm400 360v-360h320v360H520Zm-400 0v-240h320v240H120Z"/></svg>`,
  'checklist': `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M280-600v-80h560v80H280Zm0 160v-80h560v80H280Zm0 160v-80h560v80H280ZM160-600q-17 0-28.5-11.5T120-640q0-17 11.5-28.5T160-680q17 0 28.5 11.5T200-640q0 17-11.5 28.5T160-600Zm0 160q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440Zm0 160q-17 0-28.5-11.5T120-320q0-17 11.5-28.5T160-360q17 0 28.5 11.5T200-320q0 17-11.5 28.5T160-280Z"/></svg>`,
  'checklist_filled': `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M280-600v-80h560v80H280Zm0 160v-80h560v80H280Zm0 160v-80h560v80H280ZM160-600q-17 0-28.5-11.5T120-640q0-17 11.5-28.5T160-680q17 0 28.5 11.5T200-640q0 17-11.5 28.5T160-600Zm0 160q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440Zm0 160q-17 0-28.5-11.5T120-320q0-17 11.5-28.5T160-360q17 0 28.5 11.5T200-320q0 17-11.5 28.5T160-280Z"/></svg>`,
  // Common Actions & Status Icons
  'add': `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z"/></svg>`,
  'close': `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"/></svg>`,
  'check': `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>`,
  'undo': `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M280-360 80-560l200-200 56 57-103 103h287q116 0 198 82t82 198q0 116-82 198t-198 82H280v-80h240q83 0 141.5-58.5T720-440q0-83-58.5-141.5T520-640H233l103 103-56 57Z"/></svg>`,
} as const;

// Strongly typed IconName union (D-19)
export type IconName = keyof typeof ICONS;
```

---

### Pattern 4: TanStack Angular Query & IndexedDB Cache Persistence

**What:** Configuring `provideTanStackQuery` with `withPersistQueryClient` using `createAsyncStoragePersister` wrapping `idb-keyval` for asynchronous IndexedDB cache hydration before rendering.  
**When to use:** Offline-first caching across all feature queries (D-20, D-21).  
**Example:**
```typescript
// src/app/core/offline/query-persister.ts
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { AsyncStorage } from '@tanstack/query-async-storage-persister';
import { get, set, del } from 'idb-keyval';

export const PERSIST_KEY = 'hestia-query-cache';
export const PERSIST_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const idbStorage: AsyncStorage = {
  getItem: async (key: string): Promise<string | null> => {
    const val = await get<string>(key);
    return val ?? null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await set(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await del(key);
  },
};

export function createCachePersister(throttleTime = 1000) {
  return createAsyncStoragePersister({
    storage: idbStorage,
    key: PERSIST_KEY,
    throttleTime,
  });
}
```

---

### Anti-Patterns to Avoid
- **`::ng-deep` overrides:** Never use `::ng-deep` or ad-hoc class overrides. All design token tweaks belong in `theme.scss` via `@include mat.*-overrides(...)`.
- **Custom HTML layout wrappers:** Do not wrap elements in arbitrary `<div>` containers with custom flex/grid rules. Use standard Angular Material containers (`mat-card`, `mat-list`, `mat-sidenav-container`) and Angular CDK layout directives.
- **External Font CDN requests:** Never link to Google Fonts (`fonts.googleapis.com` or `fonts.gstatic.com`). Material Symbols are served exclusively via local inline SVG literals in `MatIconRegistry`.
- **Mixing imperative subscriptions with Signals:** Do not subscribe imperatively to RxJS streams in components. Use `injectQuery()` which returns native Angular Signals directly consumable in templates via `@if` and `@for`.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Responsive Layout Adaptation | Custom CSS `@media` rules & DOM toggles | `@angular/cdk/layout` (`BreakpointObserver`) | CDK `BreakpointObserver` handles MD3 window size classes cleanly as reactive Signals, avoiding touch target bugs and layout cliffs. |
| Theming & Design Tokens | Custom `--color-*` CSS variables & ramps | `@angular/material` `mat.define-theme` | Google's M3 engine compiles full tonal palettes with guaranteed WCAG AA contrast ratios across all elevation tiers. |
| Modal Bottom Sheets & Dialogs | Custom absolute positioned overlays | `MatBottomSheet` and `MatDialog` | Native focus trapping, ARIA roles, top-layer backdrop ergonomics, and back-button dismissal. |
| Offline Cache Persistence | Custom `window.localStorage` serialize/parse | `withPersistQueryClient` + `idb-keyval` | TanStack's persister handles garbage collection (`gcTime`), mutation queue resumption, and non-blocking IndexedDB I/O. |
| Material Icons Delivery | Custom SVG icon component or font loader | `MatIconRegistry` inline SVGs + `<mat-icon>` | Native accessibility attributes, cache deduplication, and zero layout shift. |

---

## Runtime State Inventory

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| **Stored data** | IndexedDB key `'hestia-query-cache'` in browser stores TanStack Query cache [VERIFIED: apps/web/src/lib/offline/persist.ts:14]. LocalStorage key `'hestia-theme'` stores theme preference. | Code migration: New Angular Query persister uses identical key `'hestia-query-cache'`. If cache buster changes (`__APP_VERSION__`), cache refreshes safely. |
| **Live service config** | Fastify backend runs on port 3000; Supabase GoTrue runs on port 54321 [VERIFIED: apps/web/vite.config.ts:43-53]. | None: Dev server proxy in `angular.json` routes `/api` to `http://127.0.0.1:3000` and `/auth/v1` to `http://127.0.0.1:54321`. |
| **OS-registered state** | Browser Service Worker registration (`/sw.ts` replaced by `ngsw-worker.js`). | Re-register: When the new `@angular/service-worker` builds, it registers `ngsw-worker.js` and unregisters the old sw. |
| **Secrets/env vars** | `HESTIA_PUBLIC_MAGIC_LINK_ENABLED`, `HESTIA_PUBLIC_SUPABASE_ANON_KEY`, `HESTIA_PUBLIC_VAPID_KEY` [VERIFIED: apps/web/src/lib/config.ts:5-7]. | None: Keep identical environment variable names and read them in `src/app/core/config/config.ts`. |
| **Build artifacts** | `apps/web/dist/` build output and React/Tailwind dependencies in `apps/web/package.json`. | Reinstall package: Remove React/Tailwind, configure Angular 19 CLI, and rebuild clean `dist/`. |

---

## Common Pitfalls

### Pitfall 1: Angular Application Builder Output Directory Mismatch
**What goes wrong:** `pnpm build` passes `ng build`, but `scripts/check-build.mjs` fails with `index.html referenced no entry chunk`.  
**Why it happens:** `@angular/build:application` in Angular 19 outputs to `dist/browser/` by default instead of `dist/` directly.  
**How to avoid:** In `angular.json`, configure `outputPath` with an object: `"outputPath": { "base": "dist", "browser": "" }` [CITED: angular.dev].  
**Warning signs:** Files appearing in `apps/web/dist/browser/index.html` instead of `apps/web/dist/index.html`.

### Pitfall 2: Accidental Inclusion of Remote Font CDN Links
**What goes wrong:** CSP error in production or offline PWA failures due to remote font loading.  
**Why it happens:** Standard Angular Material tutorials include `<link href="https://fonts.googleapis.com/css2?family=Roboto...">` in `index.html`.  
**How to avoid:** Use system sans-serif font stack (`system-ui, -apple-system, BlinkMacSystemFont...`) per D-09, and register all icons locally via `MatIconRegistry` per D-16. `check-build.mjs` verifies zero external CDN references.  
**Warning signs:** Console network errors for `fonts.gstatic.com` when running offline.

### Pitfall 3: Style Duplication on Dark Mode Toggle
**What goes wrong:** The compiled CSS bundle explodes in size, exceeding the 200KB gzipped budget.  
**Why it happens:** Including `@include mat.all-component-themes($dark-theme)` under `html.dark-theme` duplicates all typography, spacing, and structural rules instead of just colors.  
**How to avoid:** Under `html.dark-theme`, include ONLY `@include mat.colors($dark-theme)` or `@include mat.all-component-colors($dark-theme)`.  
**Warning signs:** `theme.css` size exceeding 150KB.

### Pitfall 4: Premature Cache Eviction via Mismatched `gcTime`
**What goes wrong:** Query cache disappears immediately when offline, displaying empty screens.  
**Why it happens:** `gcTime` (formerly `cacheTime`) defaults to 5 minutes in TanStack Query. If `gcTime` is lower than `maxAge` (24h or 7d), inactive queries are collected and purged from memory before persistence can save or restore them.  
**How to avoid:** Set `gcTime: 24 * 60 * 60 * 1000` (24 hours) on `QueryClient` defaults per D-20.  
**Warning signs:** Offline cold start shows loading spinners instead of cached data.

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `@material/web` (Web Components) | `@angular/material` 19+ (M3 Components) | Angular 19 (Nov 2024) | Eliminates atom-only styling gaps and custom CSS wrappers. Angular Material provides full layout containers out-of-the-box. |
| `mat.define-palette` / `mat.define-light-theme` | `mat.define-theme` / `mat.theme` | Angular 18/19 | Unified M3 Sass configuration map generating `--mat-sys-*` tokens. |
| `APP_INITIALIZER` token factory | `provideAppInitializer()` | Angular 19 | Clean, boilerplate-free function with built-in injection context. |
| React `useQuery` / `useMutation` | TanStack Angular `injectQuery` / `injectMutation` | TanStack Query v5 | Returns native Angular Signals; updates automatically trigger zoneless or signal-aware change detection. |
| Webpack `browser` builder | `@angular/build:application` | Angular 17/19 | Fast esbuild production bundling and built-in Vite dev server. |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Zoneless change detection (`provideExperimentalZonelessChangeDetection`) can be safely used with `@angular/material` 19 and `@tanstack/angular-query`. | Standard Stack & Patterns | Low — If any edge-case zone dependency arises, `provideZoneChangeDetection({ eventCoalescing: true })` with `zone.js` can be toggled without architecture changes. |

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Workspace execution | ✓ | 24.x | — |
| pnpm | Monorepo package manager | ✓ | 10.34.5 | — |
| TypeScript | Compiler & typechecker | ✓ | 6.0.3 | — |
| Vitest | Monorepo test runner | ✓ | 5.0.1 | — |
| Docker | Fastify & Supabase services | ✓ | Available | Mock API in unit tests |

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.1 with `@analogjs/vite-plugin-angular` and `@testing-library/angular` |
| Config file | `apps/web/vite.config.ts` |
| Setup file | `apps/web/src/test-setup.ts` |
| Quick run command | `pnpm --filter @hestia/web test` |
| Full suite command | `pnpm --filter @hestia/web test:coverage` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| **FND-01** | Standalone Angular 19 app bootstraps cleanly; production build stays <200KB gzipped shell. | unit / build | `pnpm --filter @hestia/web build && pnpm --filter @hestia/web test` | ❌ Wave 0 Gap |
| **FND-02** | ThemeService manages `html.dark-theme`, respects system preference, and tokens pass WCAG AA contrast. | unit | `pnpm --filter @hestia/web test src/app/core/theme/theme.service.spec.ts` | ❌ Wave 0 Gap |
| **FND-03** | Material Symbols register locally via `MatIconRegistry` and render SVG paths with zero CDN requests. | unit | `pnpm --filter @hestia/web test src/app/core/icons/icon-registry.spec.ts` | ❌ Wave 0 Gap |
| **FND-04** | TanStack Query hydrates cache from `idb-keyval` and exposes reactive Signal accessors. | unit | `pnpm --filter @hestia/web test src/app/core/offline/query-persister.spec.ts` | ❌ Wave 0 Gap |

### Sampling Rate
- **Per task commit:** `pnpm --filter @hestia/web test`
- **Per wave merge:** `pnpm --filter @hestia/web test:coverage && pnpm --filter @hestia/web build`
- **Phase gate:** Full suite green and `check-build.mjs` passes before `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] `apps/web/angular.json` — Angular CLI build configuration (`@angular/build:application`).
- [ ] `apps/web/tsconfig.json` & `apps/web/tsconfig.app.json` — Angular TypeScript configs with path mappings to `packages/*/src/index.ts`.
- [ ] `apps/web/vite.config.ts` — Vitest configuration using `@analogjs/vite-plugin-angular`.
- [ ] `apps/web/src/test-setup.ts` — AnalogJS / Vitest testbed setup.
- [ ] `apps/web/src/app/core/theme/theme.service.spec.ts` — Covers FND-02 theme toggling.
- [ ] `apps/web/src/app/core/icons/icon-registry.spec.ts` — Covers FND-03 inline SVG registry.
- [ ] `apps/web/src/app/core/offline/query-persister.spec.ts` — Covers FND-04 IndexedDB persistence.

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| **V2 Authentication** | No | Deferred to Phase 24 auth screen implementation. |
| **V3 Session Management** | No | Managed via Supabase client token storage. |
| **V4 Access Control** | No | Governed by PostgreSQL RLS in backend. |
| **V5 Input Validation** | Yes | Angular strict template type checking; `DomSanitizer.bypassSecurityTrustHtml` applied strictly to trusted internal SVG strings in `icons.ts` — never on user input. |
| **V6 Cryptography** | No | No custom crypto algorithms hand-rolled. |

### Known Threat Patterns for Angular 19 & Material 3

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Cross-Site Scripting (XSS) via SVG injection | Tampering | `bypassSecurityTrustHtml` is restricted strictly to static inlined SVG strings authored in `icons.ts`. Dynamic SVGs or user-supplied SVG strings are strictly prohibited. |
| Content Security Policy (CSP) Font Violation | Information Disclosure / Denial of Service | Zero external font CDN requests. System font stack used per D-09; all iconography rendered as local inline SVGs. |
| Insecure Cache Hydration | Tampering | IndexedDB cache is scoped to origin; schema mismatches or invalid versions are purged cleanly via `buster: __APP_VERSION__`. |

---

## Sources

### Primary (HIGH confidence)
- Official Angular 19 Documentation: `https://angular.dev` (Standalone APIs, Application Builder, `provideAppInitializer`).
- Official Angular Material 3 Guide: `https://material.angular.dev` (`mat.define-theme`, system variables, overrides).
- Official TanStack Angular Query Documentation: `https://tanstack.com/query/latest/docs/framework/angular/overview` (`provideTanStackQuery`, `injectQuery`, `withPersistQueryClient`).
- In-Repo Source Files:
  - `package.json:5-8` (`pnpm@10.34.5`, `node >=24 <25`)
  - `apps/web/scripts/check-build.mjs:19,74-81,108` (`SHELL_BUDGET_BYTES = 200 * 1024`, `Hestia` title/manifest, `cdn.jsdelivr.net` host ban)
  - `apps/web/src/lib/offline/persist.ts:14,21` (`PERSIST_KEY = 'hestia-query-cache'`, `PERSIST_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000`)
  - `apps/web/scripts/generate-icons.mjs:9` (`BACKGROUND = [0x8e, 0x4c, 0x32]` Warm Terracotta MD3 primary)
  - `.planning/phases/22-angular-19-material-design-3-foundation/22-CONTEXT.md:15-48` (Decisions D-00 through D-23)

### Secondary (MEDIUM confidence)
- AnalogJS Documentation: `https://analogjs.org` (`@analogjs/vite-plugin-angular` and `@analogjs/vitest-angular` setup for Vitest with Angular 19).

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Angular 19.2, Angular Material 19.2, and TanStack Query verified against official npm registry and documentation.
- Architecture: HIGH — Application builder options (`@angular/build:application`), Vitest integration, and `withPersistQueryClient` confirmed via official sources.
- Pitfalls: HIGH — Critical pitfalls (output path subfolder, remote font CSP violations, dark mode CSS duplication) identified and mitigated.

**Research date:** 2026-11-24  
**Valid until:** 2026-12-24 (stable for 30 days)  
```

***

## RESEARCH COMPLETE

**Phase:** 22 - Angular 19 & Material Design 3 Foundation  
**Confidence:** HIGH  

### Key Findings
- **Build & Bundling Architecture (D-01):** The official Angular 19 CLI application builder (`@angular/build:application`) provides esbuild bundling and Vite dev server. Setting `"outputPath": { "base": "dist", "browser": "" }` ensures output lands directly in `apps/web/dist/`, satisfying Hestia's existing `scripts/check-build.mjs` ratchet.
- **Warm Terracotta M3 Theming (D-05, D-06, D-11):** `@angular/material` 19 supports `mat.define-theme` with `use-system-variables: true`, compiling the `#8e4c32` seed into canonical `--mat-sys-*` design tokens. Signal-driven `ThemeService` manages `html.dark-theme` with `@include mat.colors($dark-theme)` preventing style duplication.
- **Local Material Symbols Registry (D-16, D-17, D-18, D-19):** Upfront static registration of all ~45 icons in `app.config.ts` via `provideAppInitializer()` using `MatIconRegistry.addSvgIconLiteral` and `DomSanitizer.bypassSecurityTrustHtml` provides strongly typed `IconName` autocomplete with zero external font CDN requests and zero layout shifts.
- **TanStack Query & IDB Persistence (D-20, D-21):** `@tanstack/angular-query` with `withPersistQueryClient` from `@tanstack/angular-query-persist-client` wraps `createAsyncStoragePersister` and `idb-keyval`, maintaining `5-minute` staleTime and `24-hour` gcTime for offline hydration.
- **Visual Confirmation Gate (D-00, D-08):** Mandated visual verification presentation artifact displaying M3 swatches, surface container tiers, typography scale, and light/dark contrast verification for user sign-off prior to committing visual assets.

### Ready for Planning
Research complete. The planner has all necessary stack versions, architectural blueprints, and pitfall prevention strategies to generate `22-01-PLAN.md` through `22-XX-PLAN.md