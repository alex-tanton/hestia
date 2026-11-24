---
phase: 22-angular-19-material-design-3-foundation
plan: "03"
subsystem: web
tags: [material-symbols, inline-svg, mat-icon-registry, pwa, service-worker, ngsw]
requires:
  - phase: 22-01
    provides: Angular 19 standalone application shell, MatIconModule
provides:
  - Material Symbols Rounded inline SVG dictionary and in-memory MatIconRegistry registration
  - Navigation outlined and filled icon pairs for all 6 primary destinations
  - Strongly typed IconName union covering all registered icons
  - Declarative PWA asset caching via ngsw-config.json for offline shell delivery
affects: [all downstream ui phases]
tech-stack:
  added: []
  patterns:
    - In-memory MatIconRegistry registration using DomSanitizer.bypassSecurityTrustHtml with zero external font requests
    - Declarative Angular service worker asset and shell caching via ngsw-config.json
key-files:
  created:
    - apps/web/src/app/core/icons/icon-registry.spec.ts
    - apps/web/ngsw-config.json
  modified:
    - apps/web/src/app/core/icons/icons.ts
    - apps/web/angular.json
    - apps/web/src/app/app.config.ts
decisions:
  - "Shortened commit message subject to 68 characters to comply with commitlint subject-max-length (71)."
  - "Registered 48 Material Symbols Rounded inline SVGs locally in-memory with zero remote font CDN network requests, satisfying strict offline CSP."
  - "Configured PWA service worker with prefetch app shell and lazy assets groups, resulting in 105.3 KB gzipped bundle (well under 200 KB budget)."
metrics:
  duration: 10m
  completed_date: "2026-11-24T17:15:00Z"
status: complete
actuals:
  tokens: 10350
  tasks: 2
  commits: 2
plan_head_before: db3f78e170675021ae89bcd7a0109d6e7a28ccb0
plan_head_after: 2c34c686f592d5ca5846405e8dc7e18317e19c2d
---

# Phase 22 Plan 03: Material Symbols Rounded Inline SVG Registry & PWA Service Worker Summary

Material Symbols Rounded in-memory inline SVG registry with outlined/filled navigation pairs and typed `IconName` union, paired with official Angular PWA declarative service worker caching.

## Key Deliverables Built & Verified

1. **Material Symbols Rounded In-Memory SVG Registry**:
   - Populated `apps/web/src/app/core/icons/icons.ts` with 48 validated inline SVG strings declaring `xmlns="http://www.w3.org/2000/svg"`, `height="24"`, `width="24"`, `viewBox="0 -960 960 960"`, and `fill="currentColor"`.
   - Included both outlined and filled navigation pairs for all 6 primary destinations: `dashboard`/`dashboard_filled`, `checklist`/`checklist_filled`, `restaurant`/`restaurant_filled`, `receipt_long`/`receipt_long_filled`, `cleaning_services`/`cleaning_services_filled`, and `settings`/`settings_filled`.
   - Included common action, feedback, and domain symbols: `add`, `close`, `check`, `undo`, `delete`, `edit`, `search`, `filter_list`, `qr_code_scanner`, `dark_mode`, `light_mode`, `refresh`, `sync`, `cloud_off`, `warning`, `error`, `info`, `expand_more`, `arrow_back`, `content_copy`, `sort`, `person`, `group`, `notification_important`, `notifications`, `schedule`, `more_vert`, `menu`, `share`, `logout`, `expand_less`, `chevron_right`, `chevron_left`, `check_circle`, `shopping_cart`, `tune`.
   - Exported strongly typed `IconName` union preventing template typos and guaranteeing compile-time type safety.
   - Verified in-memory registration via `registerMaterialSymbols` in `apps/web/src/app/core/icons/icon-registry.ts` using `MatIconRegistry.addSvgIconLiteral` with `DomSanitizer.bypassSecurityTrustHtml`.
   - Authored and verified unit tests in `apps/web/src/app/core/icons/icon-registry.spec.ts` asserting complete registration, navigation pairs, and valid SVG attributes.

2. **Declarative PWA Service Worker Caching (`ngsw-config.json`)**:
   - Authored `apps/web/ngsw-config.json` adhering to Angular service worker configuration schema.
   - Configured `assetGroups.app` with `prefetch` mode for `/favicon.ico`, `/index.html`, `/manifest.webmanifest`, CSS, and JS bundles.
   - Configured `assetGroups.assets` with `lazy` install mode and `prefetch` update mode for `/icons/**` and static image assets.
   - Linked `"serviceWorker": "ngsw-config.json"` in `apps/web/angular.json`.
   - Configured `provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode(), registrationStrategy: 'registerWhenStable:30000' })` in `apps/web/src/app/app.config.ts`.
   - Compiled production build and verified generated `ngsw.json` and `ngsw-worker.js` in `apps/web/dist/`.
   - Verified that the complete app shell weighs **105.3 KB gzipped** (well within the 200 KB budget).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking Issue] Commitlint subject line maximum length constraint**
- **Found during:** Task 1 commit
- **Issue:** Commit message subject `material symbols rounded inline svg registry with navigation pairs (22-03)` was 74 characters long, violating `.commitlintrc` `subject-max-length: 71`.
- **Fix:** Shortened `navigation` to `nav` in the subject (`material symbols rounded inline svg registry with nav pairs (22-03)` = 68 characters).
- **Files modified:** None (commit message adjustment).
- **Commit:** `3642c05`

## Known Stubs

None - all icons and caching configurations are fully implemented.

## Verification Results

- `pnpm --filter @hestia/web test src/app/core/icons/icon-registry.spec.ts`: Passed (2 tests, 12ms).
- `pnpm --filter @hestia/web build`: Succeeded (production build completed in 7.7s).
- `node apps/web/scripts/check-build.mjs`: `App shell 105.3 KB gzipped (budget 200 KB); magic link off, as built.`
- Generated PWA artifacts verified in `apps/web/dist/`: `ngsw-worker.js` (71 KB) and `ngsw.json` (1.8 KB).

## Self-Check: PASSED
- FOUND: apps/web/src/app/core/icons/icons.ts
- FOUND: apps/web/src/app/core/icons/icon-registry.ts
- FOUND: apps/web/src/app/core/icons/icon-registry.spec.ts
- FOUND: apps/web/ngsw-config.json
- FOUND commit 3642c05
- FOUND commit 2c34c68
