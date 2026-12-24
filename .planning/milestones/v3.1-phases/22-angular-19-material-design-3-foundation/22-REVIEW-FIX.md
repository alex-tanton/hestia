---
phase: 22
fixed_at: 2026-11-24T19:20:00Z
review_path: C:/Users/actanton/Development/Aberrance/hestia/.planning/phases/22-angular-19-material-design-3-foundation/22-REVIEW.md
iteration: 1
findings_in_scope: 9
fixed: 8
skipped: 1
status: partial
---

# Phase 22: Code Review Fix Report

**Fixed at:** 2026-11-24T19:20:00Z
**Source review:** C:/Users/actanton/Development/Aberrance/hestia/.planning/phases/22-angular-19-material-design-3-foundation/22-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 9
- Fixed: 8
- Skipped: 1

## Verification Environment
- Verification ran in: main repository checkout (`workflow.use_worktrees=false`)
- Tests executed: `pnpm --filter @hestia/web test` (6 test files, 30 tests passed)
- Build executed: `pnpm --filter @hestia/web build` (Angular production build + bundle size check passed)

## Fixed Issues

### CR-01: Light theme system color tokens omitted from CSS output

**Files modified:** `apps/web/src/styles/theme.scss`
**Commit:** 2badaaf
**Applied fix:** Included `@include mat.system-level-colors($light-theme);` inside the `html` root rule alongside `@include mat.core-theme($light-theme);` and `@include mat.all-component-themes($light-theme);`. This emits all `--mat-sys-*` CSS custom properties for the default light theme into the stylesheet.

### CR-02: Query client persistence not wired in app.config.ts

**Files modified:** `apps/web/src/app/core/offline/query-persister.ts`, `apps/web/src/app/app.config.ts`, `apps/web/package.json`, `pnpm-lock.yaml`
**Commit:** fe12d55
**Applied fix:** Installed `@tanstack/query-persist-client-core` and implemented `withPersistQueryClient` using `@tanstack/angular-query` native feature mechanism (`queryFeature`, `provideIsRestoring`, `provideEnvironmentInitializer`). Configured IndexedDB persistence via `createCachePersister()` and `PERSIST_MAX_AGE_MS` in `appConfig.providers`.

### CR-03: ThemeService not instantiated at application startup

**Files modified:** `apps/web/src/app/app.component.ts`
**Commit:** 3e448f2
**Applied fix:** Injected `ThemeService` into `AppComponent` (`private readonly themeService = inject(ThemeService);`) to ensure the theme manager initializes at root application load, restoring saved theme preferences and attaching system color-scheme change listeners.

### WR-01: readClientConfig crashes on runtime environments without import.meta.env

**Files modified:** `apps/web/src/app/core/config/config.ts`, `apps/web/src/app/core/config/config.spec.ts`
**Commit:** e9cb9f8
**Applied fix:** Added optional chaining to `(import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[key]` in `readClientConfig()` to guard against environments where `import.meta.env` is undefined. Added unit test verifying safe fallback when `env` is undefined.

### WR-03: configureOnlineSync runs as top-level module side-effect in base-query.ts

**Files modified:** `apps/web/src/app/core/queries/base-query.ts`, `apps/web/src/app/core/queries/base-query.spec.ts`, `apps/web/src/app/app.config.ts`
**Commit:** 97fa940
**Applied fix:** Removed the top-level `configureOnlineSync();` module evaluation side-effect from `base-query.ts`. Invoked `configureOnlineSync()` inside Angular's `provideAppInitializer` in `app.config.ts`. Added unit test verifying event listener registration on `window`.

### IN-01: Query client default options duplicated between app.config.ts and query-persister.ts

**Files modified:** `apps/web/src/app/app.config.ts`
**Commit:** fdd599a
**Applied fix:** Replaced the duplicated inline query defaults in `app.config.ts` with `DEFAULT_QUERY_OPTIONS` imported from `./core/offline/query-persister`.

### IN-02: ThemeService.preference writable signal exposed directly

**Files modified:** `apps/web/src/app/core/theme/theme.service.ts`, `apps/web/src/app/core/theme/theme.service.spec.ts`
**Commit:** f1da170
**Applied fix:** Converted `_preference` and `_isDark` to private writable signals and exposed `readonly preference = this._preference.asReadonly();` and `readonly isDark = this._isDark.asReadonly();`. Added unit tests verifying consumers cannot mutate the signals directly.

### IN-03: AppComponent template uses inline styles instead of M3 typography classes

**Files modified:** `apps/web/src/app/app.component.ts`
**Commit:** 1fab05f
**Applied fix:** Replaced inline styles on the title `<h1>` with the M3 `mat-title-medium` typography class and scoped `.app-title` class (`margin-left: 12px; display: inline;`).

## Skipped Issues

### WR-02: Filled icon SVGs have identical stroke paths to outlined versions

**File:** `apps/web/public/icons/checklist_filled.svg:1`, `apps/web/public/icons/restaurant_filled.svg:1`
**Reason:** In upstream Google Material Symbols (`google/material-design-icons` repository at pinned commit `10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7`), `checklist_fill1_24px.svg` and `restaurant_fill1_24px.svg` are bit-for-bit identical to their fill0 (stroke) counterparts. These symbols represent line-based geometry (checkmarks, lines, utensil outlines) and Material Symbols does not define filled interior volumes for them. Fabricating artificial fills would diverge from the official Google Material Symbols specification.
**Original issue:** Two icons (`checklist_filled.svg` and `restaurant_filled.svg`) have path data identical to their outlined equivalents (`checklist.svg` and `restaurant.svg`). They were copied from the outlined assets instead of the filled Material Symbols glyphs.

---

_Fixed: 2026-11-24T19:20:00Z_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
