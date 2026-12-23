# Stack Research — Milestone v3.1 (Angular Material 3 UI)

**Domain:** Household Management PWA (Single Household)  
**Researched:** 2026-11-23  
**Confidence:** HIGH  

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Angular** | `^19.0.0` | Frontend Web Framework | Modern standalone components, zoneless/signals reactivity, modern control flow (`@if`, `@for`), and native integration with official Google Material Design 3. |
| **@angular/material** | `^19.0.0` | Material Design 3 Component Library | Official Google Material 3 implementation for the web. Built-in M3 theming, design tokens, responsive components, accessibility, and zero need for custom CSS. |
| **@angular/cdk** | `^19.0.0` | Component Development Kit | Headless layout primitives, `BreakpointObserver` for window size classes, drag-and-drop, overlays, portals, and a11y focus management. |
| **@tanstack/angular-query-experimental** | `^5.60.0` | Server State Management & Caching | Official TanStack Query adapter for Angular using native Signals (`injectQuery`, `injectMutation`). Replaces React Query while preserving query keys and caching architecture. |
| **Sass** | `^1.80.0` | Theming Engine | Required by `@angular/material` for `@use '@angular/material' as mat;` and `@include mat.theme(...)`. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **@supabase/supabase-js** | `^2.46.0` | Auth & Realtime Gateway | Authentication client (magic links, session management) and Postgres realtime subscriptions in Angular services. |
| **idb-keyval** | `^6.2.1` | IndexedDB Storage | Persisting TanStack Query offline cache and offline mutation queues across browser reloads. |
| **@undecaf/barcode-detector-polyfill** | `^0.9.23` | Barcode Scanner Engine | Standard `BarcodeDetector` API polyfill for grocery barcode scanning across mobile browsers. |
| **zod** | `^3.23.0` | Runtime Validation | Shared schema validation with `@hestia/shared` for API contracts, offline payloads, and form inputs. |
| **workbox-*** | `^7.3.0` | Service Worker PWA | Offline caching, runtime image CDN caching (Flipp, Open Food Facts), and Web Push notification handling. |

### Development & Build Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **@angular/build** (or `@analogjs/vite-plugin-angular`) | Build & Dev Tooling | Angular 19 provides fast esbuild bundling and Vite-powered dev server out-of-the-box. |
| **@angular/material:theme-color** | M3 Palette Generator | Generates official M3 color tokens for Hestia's Warm Terracotta palette. |
| **Playwright** | End-to-End Testing | Validates user journeys across mobile and desktop viewport sizes with automated WCAG 2.1 AA audits. |
| **Vitest / Jasmine** | Unit & Component Testing | Fast unit testing with Angular testing utilities (`TestBed`, `ComponentHarness`). |

---

## Installation Commands

```bash
# Core Angular & Material dependencies in apps/web
pnpm --filter @hestia/web add @angular/core@^19.0.0 @angular/common@^19.0.0 @angular/router@^19.0.0 @angular/platform-browser@^19.0.0 @angular/material@^19.0.0 @angular/cdk@^19.0.0 @angular/forms@^19.0.0 @tanstack/angular-query-experimental@^5.60.0

# Dev dependencies
pnpm --filter @hestia/web add -D @angular/compiler@^19.0.0 @angular/compiler-cli@^19.0.0 @angular/build@^19.0.0 sass@^1.80.0 typescript@~5.6.0
```

---

## Alternatives Considered

| Recommended | Alternative | Why Recommended Over Alternative |
|-------------|-------------|-----------------------------------|
| **@angular/material (M3)** | React + `@material/web` | `@material/web` lacks layout primitives (no official Scaffold, TopAppBar, NavigationSuite), forcing extensive custom CSS and HTML hacks that broke clean design in v3.0. |
| **@angular/material (M3)** | React Native Paper (`react-native-web`) | While React Native Paper has MD3 widgets, Angular Material is Google's official web M3 implementation with first-party support for browser DOM, CDK layout, and web accessibility. |
| **@angular/material (M3)** | Flutter Web | Flutter Web uses CanvasKit/Wasm rendering, which has heavy initial download sizes (>2MB), poor DOM accessibility, and breaks existing TypeScript package sharing. |

---

## What NOT to Use

- **DO NOT USE Tailwind CSS**: All Tailwind configuration, `@tailwindcss/vite`, and utility classes must be removed. Styling is driven 100% by Angular Material components and theme tokens.
- **DO NOT USE Bespoke CSS Files**: No `layout.css`, `gap-primitives.css`, `deals.css`, `lists.css`, etc.
- **DO NOT USE Ad-Hoc HTML Wrappers**: Avoid arbitrary `<div class="wrapper-foo">` elements for styling. Use standard Angular Material containers (`mat-card`, `mat-list`, `mat-sidenav-container`, etc.) and CDK layout directives.
- **DO NOT USE `::ng-deep`**: Violates encapsulation and leads to styling regressions; use Angular 19 component token override mixins (`mat.button-overrides`, etc.) in the global theme file instead.
- **DO NOT USE Google Fonts Remote CDN**: External font loading violates offline-first PWA CSP; use self-hosted fonts or inline SVG icons via `MatIconRegistry.addSvgIconLiteral()`.
