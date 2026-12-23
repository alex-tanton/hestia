---
phase: "29"
slug: "angular-21-ecosystem-upgrade-advisory-elimination"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-23"
---

# Phase 29 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest `5.0.1` + `@analogjs/vitest-angular` `^3.2.1` + `@testing-library/angular` `^19.7.0` |
| **Config file** | `apps/web/vite.config.ts` |
| **Quick run command** | `pnpm --filter @hestia/web test` |
| **Full suite command** | `pnpm --filter @hestia/web build && pnpm --filter @hestia/web test:coverage && node scripts/audit-prod.mjs && pnpm knip && node scripts/check-knip-baseline.mjs && pnpm lint && pnpm format:check` |
| **Estimated runtime** | ~90 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @hestia/web typecheck && pnpm --filter @hestia/web test`
- **After every plan wave:** Run `pnpm --filter @hestia/web build && pnpm --filter @hestia/web test:coverage && node scripts/audit-prod.mjs`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 29-01-01 | 01 | 1 | UPG-01 | T-29-01 | Upgrade Angular core 19→20→21 with pinned `typescript ~5.9.x` and verified registry versions | build/typecheck | `pnpm install && pnpm --filter @hestia/web typecheck` | ✅ | ⬜ pending |
| 29-01-02 | 01 | 1 | UPG-02 | T-29-01 | Align Material/CDK 21, TanStack stable, AnalogJS v3, Testing Library v19 | unit | `pnpm --filter @hestia/web test` | ✅ | ⬜ pending |
| 29-02-01 | 02 | 2 | UPG-03 | T-29-03 | Build succeeds with zero `.css`, zero `::ng-deep`, intact M3 Sass theme, shell ≤350 KB gzipped | build | `pnpm --filter @hestia/web build` | ✅ | ⬜ pending |
| 29-02-02 | 02 | 2 | UPG-04 | T-29-02 | Remove 12 Angular 19 EOL GHSAs from `scripts/audit-allowlist.json`; only 6 `domutils` remain | audit | `node scripts/audit-prod.mjs` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Confirm exact latest patch versions of `@angular/*@21`, `@angular/material@21`, `@angular/build@21`, `typescript@5.9`, `zone.js` via `npm view`.
- Confirm whether `apps/web/src/app/core/theme/theme.service.ts:2` is the only `@angular/common` `DOCUMENT` import in `apps/web/src/`.

---

## Manual-Only Verifications

*All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
