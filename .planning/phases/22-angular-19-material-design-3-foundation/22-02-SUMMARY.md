---
phase: 22-angular-19-material-design-3-foundation
plan: "02"
subsystem: ui
tags: [material-design-3, theming, angular-19, signals, dark-mode, sass, wcag]

requires:
  - phase: 22-01
    provides: Angular 19 standalone application shell, MatIconModule, MatToolbarModule
provides:
  - Material Design 3 Warm Terracotta palette pipeline in Sass
  - Signal-driven ThemeService managing light/dark/auto and prefers-color-scheme
  - Centralized component shape overrides (9999px buttons, 16px cards)
  - Visual token preview artifact verified and approved
affects: [all downstream ui phases]

actuals:
  tokens: 45000
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns: [Signal-driven theme service, Angular effect() DOM class synchronization, M3 tonal palette overrides]

key-files:
  created:
    - apps/web/src/app/core/theme/theme.service.ts
    - apps/web/src/app/core/theme/theme.service.spec.ts
    - .planning/phases/22-angular-19-material-design-3-foundation/22-THEME-PREVIEW.md
  modified:
    - apps/web/src/styles/_theme-colors.scss
    - apps/web/src/styles/theme.scss

key-decisions:
  - "Compiled Warm Terracotta (#8E4C32) into canonical M3 tonal palettes (0 through 100) using mat.define-theme."
  - "Scoped dark theme strictly to html.dark-theme using mat.system-level-colors to eliminate stylesheet duplication."
  - "Enforced zero bespoke CSS classes across apps/web, centralizing all component styling in theme.scss."
  - "Integrated Signal-driven ThemeService with window.matchMedia('(prefers-color-scheme: dark)') and localStorage persistence."
  - "Executed and passed Visual Confirmation Gate with user approval for 22-THEME-PREVIEW.md."

patterns-established:
  - "Pattern 1: ThemeService exposes readonly preference and isDark signals, syncing with html.dark-theme class via effect()."
  - "Pattern 2: M3 typography and density: 0 are applied once on root html; dark-theme only applies color tokens."

requirements-completed:
  - FND-02

coverage:
  - id: D1
    description: "Warm Terracotta Material Design 3 Sass theming pipeline and centralized component shape overrides"
    requirement: FND-02
    verification:
      - kind: automated_ui
        ref: "pnpm --filter @hestia/web build"
        status: pass
    human_judgment: false
  - id: D2
    description: "Signal-driven ThemeService with light/dark/auto modes, prefers-color-scheme listening, and localStorage persistence"
    requirement: FND-02
    verification:
      - kind: unit
        ref: "apps/web/src/app/core/theme/theme.service.spec.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "Visual confirmation preview of Warm Terracotta design tokens and WCAG AA contrast compliance"
    requirement: FND-02
    verification: []
    human_judgment: true
    rationale: "Requires human aesthetic evaluation and contrast hierarchy sign-off per D-00 and D-08"

duration: 15 min
completed: 2026-11-24
status: complete
---

# Phase 22 Plan 02: Warm Terracotta M3 Theming & ThemeService Summary

**Official Google Material Design 3 theming pipeline using Warm Terracotta seed (#8E4C32) with Signal-driven ThemeService, zero bespoke CSS classes, and verified WCAG AA contrast ratios approved via Visual Confirmation Gate.**

## Performance

- **Duration:** 15 min
- **Started:** 2026-11-24T16:24:00Z
- **Completed:** 2026-11-24T17:02:00Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments
- Compiled canonical Material Design 3 tonal palettes from Warm Terracotta primary seed (`#8E4C32`) in `_theme-colors.scss`.
- Configured light and dark themes using `mat.define-theme()`, standard density scale `0` (48px touch targets), and system sans-serif typography.
- Established centralized component shape overrides (9999px button pills, 16px card radius) and Windows High Contrast support (`forced-colors: active`).
- Implemented `ThemeService` providing reactive `preference` and `isDark` Signals with `localStorage` persistence and `prefers-color-scheme` listener.
- Generated comprehensive `22-THEME-PREVIEW.md` token preview and secured explicit user approval at the Visual Confirmation Gate.

## Task Commits

1. **Task 1: Warm Terracotta M3 Sass Palette Pipeline and Centralized Overrides** - `ffa375d` (feat)
2. **Task 2: Signal-Driven ThemeService and Visual Confirmation Preview Generator** - `fed209c` (feat)
3. **Task 3: Visual Confirmation Gate for Warm Terracotta M3 Theming** - verified and approved by user

## Files Created/Modified
- `apps/web/src/styles/_theme-colors.scss` - Full M3 primary and tertiary tonal palettes (0-100)
- `apps/web/src/styles/theme.scss` - M3 theme configuration, component overrides, dark mode color styles
- `apps/web/src/app/core/theme/theme.service.ts` - Signal-driven theme service with media query and persistence
- `apps/web/src/app/core/theme/theme.service.spec.ts` - 7 unit tests covering theme preference and DOM class toggling
- `.planning/phases/22-angular-19-material-design-3-foundation/22-THEME-PREVIEW.md` - Visual confirmation preview artifact

## Decisions Made
- Scoped dark theme strictly to `html.dark-theme` via `mat.system-level-colors` to prevent stylesheet duplication and preserve the `< 200 KB` gzipped app shell budget.
- Selected system sans-serif font stack without external web font requests for instantaneous rendering.

## Deviations from Plan
None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Ready for Wave 3: Plan 22-03 (Material Symbols Rounded in-memory registry & PWA caching) and Plan 22-04 (TanStack Angular Query IndexedDB persistence).

---
## Self-Check: PASSED
