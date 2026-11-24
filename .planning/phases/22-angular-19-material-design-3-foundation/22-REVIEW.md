---
phase: 22-angular-19-material-design-3-foundation
reviewed: 2026-11-24T17:45:00Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - apps/web/src/app/core/theme/theme.service.ts
  - apps/web/src/app/core/theme/theme.service.spec.ts
  - apps/web/src/styles/_theme-colors.scss
  - apps/web/src/styles/theme.scss
  - apps/web/src/app/core/icons/icons.ts
  - apps/web/src/app/core/icons/icon-registry.ts
  - apps/web/src/app/core/icons/icon-registry.spec.ts
  - apps/web/src/app/core/offline/query-persister.ts
  - apps/web/src/app/core/offline/query-persister.spec.ts
  - apps/web/src/app/core/queries/base-query.ts
  - apps/web/src/app/core/queries/base-query.spec.ts
  - apps/web/src/app/core/config/config.ts
  - apps/web/src/app/core/config/config.spec.ts
  - apps/web/src/app/app.component.ts
  - apps/web/src/app/app.component.spec.ts
  - apps/web/src/app/app.config.ts
  - apps/web/src/app/app.routes.ts
  - apps/web/src/main.ts
  - apps/web/ngsw-config.json
findings:
  critical: 3
  warning: 3
  info: 3
  total: 9
status: issues_found
---

# Phase 22: Code Review Report

**Reviewed:** 2026-11-24T17:45:00Z  
**Depth:** standard  
**Files Reviewed:** 19  
**Status:** issues_found  

## Summary

The Phase 22 implementation establishes the Angular 19 application foundation with Material Design 3 (Warm Terracotta palette), an in-memory Material Symbols SVG registry, TanStack Angular Query domain query abstractions, IndexedDB cache persistence utilities, and PWA service worker caching configuration.

While unit test suites and production build scripts pass, adversarial code inspection uncovered three **BLOCKER (Critical)** defects and several quality/maintainability warnings that prevent the foundation from functioning correctly at runtime:

1. **Light Theme System Color Variables Omitted from Stylesheet (CR-01):** In `theme.scss`, `html` includes `@include mat.theme($light-theme)` with `use-system-variables: true`, but omits `@include mat.system-level-colors($light-theme)`. As verified by Sass compilation inspection, no light theme `--mat-sys-*` variables (such as `--mat-sys-surface`, `--mat-sys-on-surface`, `--mat-sys-primary`) are emitted into the CSS output for `html`. They only exist under `html.dark-theme`. Consequently, default light mode displays without background, surface, or primary brand styling.
2. **IndexedDB Query Persister Disconnected from Application Root (CR-02):** Although `query-persister.ts` implements `createCachePersister()` and passes isolated unit tests, `app.config.ts` configures `provideTanStackQuery` with a vanilla in-memory `QueryClient` without `withPersistQueryClient`. Requirement FND-04 (offline cache persistence to IndexedDB) is therefore completely inactive in the running application shell.
3. **`ThemeService` Is Never Instantiated (CR-03):** `ThemeService` is decorated with `@Injectable({ providedIn: 'root' })`, but is neither injected into `AppComponent` nor registered via `provideAppInitializer` in `app.config.ts`. Because Angular services provided in root are lazily instantiated, `ThemeService`'s constructor and DOM mutation `effect()` never run at startup. Stored theme preferences and OS `prefers-color-scheme` listeners are completely inert at runtime.

Additionally, three **WARNING** defects were identified: a potential runtime crash in `readClientConfig` when `import.meta.env` is undefined in non-Vite browser environments (WR-01), identical outlined SVG paths used for `checklist_filled` and `restaurant_filled` violating D-18 navigation pair distinctness (WR-02), and top-level side-effect execution in `base-query.ts` mutating global singletons on module load (WR-03).

---

## Critical Issues

### CR-01: Light Theme `--mat-sys-*` Color Tokens Are Completely Missing from Compiled Stylesheet

**File:** `apps/web/src/styles/theme.scss:43-46`  
**Issue:**  
In `theme.scss`, the root `html` selector includes `@include mat.theme($light-theme);`. Because `$light-theme` is configured with `use-system-variables: true`, Angular Material 19 expects system-level CSS variables to be emitted via `@include mat.system-level-colors($light-theme);`.

Inspecting the compiled CSS bundle (`apps/web/dist/styles-*.css`) reveals that while `html.dark-theme` receives all `--mat-sys-*` variables (because line 51 explicitly calls `@include mat.system-level-colors($dark-theme);`), `html` receives only corner tokens and state-layer opacities. **Zero light theme `--mat-sys-*` color variables are generated.**

As a result:
- `body { background-color: var(--mat-sys-surface); color: var(--mat-sys-on-surface); }` falls back to transparent/browser default.
- Any Material component or custom element referencing `--mat-sys-primary`, `--mat-sys-surface`, or `--mat-sys-on-surface` in light mode resolves to an invalid/undefined variable.

**Fix:**  
Include `@include mat.system-level-colors($light-theme);` inside the `html` selector in `apps/web/src/styles/theme.scss`:

```scss
// Root light theme application
html {
  color-scheme: light;
  @include mat.theme($light-theme);
  @include mat.system-level-colors($light-theme);
}
```

---

### CR-02: IndexedDB Query Cache Persister Is Not Configured in Application Root

**File:** `apps/web/src/app/app.config.ts:23-34`  
**Issue:**  
`apps/web/src/app/core/offline/query-persister.ts` defines `createCachePersister`, `PERSIST_KEY`, `PERSIST_MAX_AGE_MS`, and `DEFAULT_QUERY_OPTIONS` to fulfill requirement FND-04 ("Application server state, background synchronization, and offline cache hydration are powered by `@tanstack/angular-query-experimental` with Angular Signals and `idb-keyval`").

However, in `apps/web/src/app/app.config.ts`, `provideTanStackQuery` is instantiated as follows:

```ts
provideTanStackQuery(
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: 24 * 60 * 60 * 1000,
        refetchOnWindowFocus: true,
        retry: 2,
      },
    },
  }),
),
```

`withPersistQueryClient` from `@tanstack/angular-query-persist-client` is never passed to `provideTanStackQuery`, and `createCachePersister` is never imported. The query cache is completely ephemeral and in-memory in production; no queries are restored from IndexedDB on page load or offline launch, and no query results are persisted.

**Fix:**  
Wire `withPersistQueryClient` and `createCachePersister` into `apps/web/src/app/app.config.ts`:

```ts
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { withPersistQueryClient } from '@tanstack/angular-query-persist-client';
import {
  createCachePersister,
  DEFAULT_QUERY_OPTIONS,
  PERSIST_MAX_AGE_MS,
} from './core/offline/query-persister';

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
          queries: DEFAULT_QUERY_OPTIONS,
        },
      }),
      withPersistQueryClient(() => ({
        persistOptions: {
          persister: createCachePersister(),
          maxAge: PERSIST_MAX_AGE_MS,
        },
      })),
    ),
  ],
};
```

---

### CR-03: `ThemeService` Is Never Injected in Application Shell, Disabling Dark Mode at Runtime

**File:** `apps/web/src/app/core/theme/theme.service.ts:7`, `apps/web/src/app/app.component.ts:1-25`, `apps/web/src/app/app.config.ts:12-36`  
**Issue:**  
`ThemeService` is decorated with `@Injectable({ providedIn: 'root' })`. It contains the logic for reading `localStorage.getItem('hestia-theme')`, listening to `(prefers-color-scheme: dark)`, and running an Angular `effect()` to add or remove `html.classList.contains('dark-theme')`.

However, neither `AppComponent`, nor `appConfig` initializers, nor any other module in `apps/web` injects `ThemeService`. In Angular, services provided in root are tree-shakable singletons instantiated lazily upon first injection.

Because `ThemeService` is never injected:
- Its constructor never executes during application bootstrap.
- The `effect()` toggling `dark-theme` on `document.documentElement` never runs.
- The `mediaQuery.addEventListener('change', ...)` listener is never attached.
- A user with a saved dark mode preference or system dark mode is stuck on light mode indefinitely.

**Fix:**  
Inject `ThemeService` in `AppComponent` (or in `provideAppInitializer` in `appConfig`):

```ts
// apps/web/src/app/app.component.ts
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ThemeService } from './core/theme/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MatToolbarModule, MatIconModule],
  template: `...`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly themeService = inject(ThemeService);
  readonly title = 'Hestia Foundation';
}
```

---

## Warnings

### WR-01: Potential `TypeError` Crash in Browser Runtime When `import.meta.env` Is Undefined

**File:** `apps/web/src/app/core/config/config.ts:4-9`  
**Issue:**  
Line 4 reads:
```ts
const env = import.meta.env as Record<string, string | undefined>;
```
In standard browser ES module execution under `@angular/build:application` (which uses esbuild without Vite's client runtime replacement), `import.meta.env` is not a standard browser property and evaluates to `undefined`.

In line 8:
```ts
return env[key] ?? proc?.env?.[key];
```
Evaluating `env[key]` throws an uncaught `TypeError: Cannot read properties of undefined (reading 'HESTIA_PUBLIC_MAGIC_LINK_ENABLED')`, whereas `proc?.env?.[key]` properly uses optional chaining.

This passed unit testing only because Vitest runs in a Node/Vite environment where `import.meta.env` is always defined.

**Fix:**  
Use optional chaining or default object fallback:

```ts
export function readClientConfig(): ClientConfig {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const proc = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } })
    .process;
  const getEnv = (key: string): string | undefined => {
    return env?.[key] ?? proc?.env?.[key];
  };
  ...
}
```

---

### WR-02: `checklist_filled` and `restaurant_filled` Are Identical Copies of Outlined Icons

**File:** `apps/web/src/app/core/icons/icons.ts:10-17`  
**Issue:**  
Requirement D-18 specifies that both outlined and filled icon pairs must exist for all 6 primary navigation destinations (`dashboard`, `checklist`, `restaurant`, `receipt_long`, `cleaning_services`, `settings`) to support M3 active/inactive navigation destination states.

Testing string equality shows:
- `ICONS.checklist === ICONS.checklist_filled` (`true`)
- `ICONS.restaurant === ICONS.restaurant_filled` (`true`)

The SVG path strings for `checklist_filled` and `restaurant_filled` are duplicate copies of their outlined counterparts, rather than the filled glyphs from Material Symbols Rounded. When an active navigation item is selected, no filled state transition will be visible for Checklist or Meals.

**Fix:**  
Replace the `checklist_filled` and `restaurant_filled` values in `apps/web/src/app/core/icons/icons.ts` with their official Material Symbols Rounded filled SVG path data.

---

### WR-03: Module-Level Side-Effect in `base-query.ts` Mutates Global Singletons on Import

**File:** `apps/web/src/app/core/queries/base-query.ts:136`  
**Issue:**  
At the bottom of `base-query.ts`:
```ts
// Automatically configure listeners upon module load
configureOnlineSync();
```
Calling `configureOnlineSync()` at top-level module load executes side-effects upon file import. It invokes `onlineManager.setEventListener` and `focusManager.setEventListener`, mutating the global singletons from `@tanstack/query-core` and attaching listeners to `window` and `document`.

Furthermore, TanStack Query's `OnlineManager` and `FocusManager` already provide this exact listener setup natively in browser environments. Overriding them eagerly on module evaluation creates test pollution and risks unexpected behavior during SSR/hydration.

**Fix:**  
Remove the top-level `configureOnlineSync();` call from `apps/web/src/app/core/queries/base-query.ts`. If custom synchronization logic is necessary, execute it explicitly within an Angular lifecycle hook or `provideAppInitializer`.

---

## Info

### IN-01: Duplicated QueryClient Default Options in `app.config.ts`

**File:** `apps/web/src/app/app.config.ts:27-30`  
**Issue:**  
`apps/web/src/app/core/offline/query-persister.ts` defines canonical `DEFAULT_QUERY_OPTIONS` (`staleTime: 5 * 60 * 1000`, `gcTime: 24 * 60 * 60 * 1000`, `refetchOnWindowFocus: true`, `retry: 2`). `apps/web/src/app/app.config.ts` duplicates these numbers inline rather than importing `DEFAULT_QUERY_OPTIONS`.  
**Fix:**  
Import `DEFAULT_QUERY_OPTIONS` from `./core/offline/query-persister` and pass it directly to `defaultOptions.queries`.

---

### IN-02: `ThemeService.preference` Writable Signal Exposed Publicly

**File:** `apps/web/src/app/core/theme/theme.service.ts:15`  
**Issue:**  
`readonly preference = signal<ThemePreference>(this.getInitialPreference());` exports a `WritableSignal`. Although the property is `readonly`, TypeScript permits `service.preference.set(...)`, which circumvents `setPreference` sanitization, localStorage persistence, and `updateResolvedTheme()`.  
**Fix:**  
Keep a private `_preference = signal<ThemePreference>(...)` and expose `readonly preference = this._preference.asReadonly()`.

---

### IN-03: Raw Inline Styles on `AppComponent` Heading Violate M3 Typography Centralization

**File:** `apps/web/src/app/app.component.ts:13-15`  
**Issue:**  
`<h1 style="margin-left: 12px; font-size: 1.25rem; font-weight: 500; display: inline;">` uses hardcoded inline styles. Decisions D-07 and D-14 mandate centralization and zero bespoke styling, utilizing Material Design 3 typography tokens (`.mat-title-medium` or `var(--mat-sys-title-medium)`).  
**Fix:**  
Apply `.mat-title-medium` or tokenized utility classes instead of inline style definitions.

---

_Reviewed: 2026-11-24T17:45:00Z_  
_Reviewer: the agent (gsd-code-reviewer)_  
_Depth: standard_
