---
phase: "22"
slug: "angular-19-material-design-3-foundation"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-24"
---

# Phase 22 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.1 with `@analogjs/vite-plugin-angular` and `@testing-library/angular` |
| **Config file** | `apps/web/vite.config.ts` |
| **Quick run command** | `pnpm --filter @hestia/web test` |
| **Full suite command** | `pnpm --filter @hestia/web test:coverage && pnpm --filter @hestia/web build` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @hestia/web test`
- **After every plan wave:** Run `pnpm --filter @hestia/web test:coverage && pnpm --filter @hestia/web build`
- **Before `/gsd-verify-work`:** Full suite must be green and `node scripts/check-build.mjs` must pass
- **Max feedback latency:** 20 seconds

---

## Per-Task Verification Map

| Requirement | Behavior | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|-------------|----------|------------|-----------------|-----------|-------------------|-------------|--------|
| **FND-01** | Standalone Angular 19 app bootstraps cleanly; production build stays <200KB gzipped shell. | — | Origin-safe offline shell | unit / build | `pnpm --filter @hestia/web build && pnpm --filter @hestia/web test` | ❌ W0 | ⬜ pending |
| **FND-02** | ThemeService manages `html.dark-theme`, respects system preference, and tokens pass WCAG AA contrast. | — | Accessible contrast across tiers | unit | `pnpm --filter @hestia/web test src/app/core/theme/theme.service.spec.ts` | ❌ W0 | ⬜ pending |
| **FND-03** | Material Symbols register locally via `MatIconRegistry` and render SVG paths with zero CDN requests. | T-22-01 | Trusted SVG sanitization, no external font CDNs | unit | `pnpm --filter @hestia/web test src/app/core/icons/icon-registry.spec.ts` | ❌ W0 | ⬜ pending |
| **FND-04** | TanStack Query hydrates cache from `idb-keyval` and exposes reactive Signal accessors. | T-22-02 | Scoped cache isolation with version busting | unit | `pnpm --filter @hestia/web test src/app/core/offline/query-persister.spec.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/web/angular.json` — Angular CLI build configuration (`@angular/build:application`).
- [ ] `apps/web/tsconfig.json` & `apps/web/tsconfig.app.json` — Angular TypeScript configs with path mappings to `packages/*/src/index.ts`.
- [ ] `apps/web/vite.config.ts` — Vitest configuration using `@analogjs/vite-plugin-angular`.
- [ ] `apps/web/src/test-setup.ts` — AnalogJS / Vitest testbed setup.
- [ ] `apps/web/src/app/core/theme/theme.service.spec.ts` — Covers FND-02 theme toggling.
- [ ] `apps/web/src/app/core/icons/icon-registry.spec.ts` — Covers FND-03 inline SVG registry.
- [ ] `apps/web/src/app/core/offline/query-persister.spec.ts` — Covers FND-04 IndexedDB persistence.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual confirmation of Warm Terracotta M3 swatches, surface tiers, typography scale, and light/dark contrast | FND-02 / D-00 / D-08 | Mandated visual confirmation gate before committing UI elements | Generate visual token preview artifact and inspect light/dark surfaces and contrast |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
