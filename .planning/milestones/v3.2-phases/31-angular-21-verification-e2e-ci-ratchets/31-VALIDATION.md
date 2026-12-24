---
phase: "31"
slug: "angular-21-verification-e2e-ci-ratchets"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-23"
---

# Phase 31 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.1 + `@analogjs/vitest-angular` 3.2.1 + `@vitest/coverage-v8` 5.0.1; Playwright 1.63.0 + `@axe-core/playwright` 4.13.0 |
| **Config file** | `apps/web/vite.config.ts` (unit/coverage), `e2e/playwright.config.ts` (E2E/a11y) |
| **Quick run command** | `pnpm --filter @hestia/web test` |
| **Full suite command** | `pnpm --filter @hestia/web test:coverage && pnpm test:e2e` |
| **Estimated runtime** | ~45s (unit + coverage), ~4-8 min (Playwright E2E + Compose) |

---

## Sampling Rate

- **After every task commit:** Targeted Vitest spec / Playwright spec + `pnpm lint` + `pnpm format:check`
- **After every plan wave:** `pnpm --filter @hestia/web test:coverage` + `pnpm build`
- **Before `/gsd-verify-work`:** Full Playwright E2E suite (desktop + mobile, incl. 4-way WCAG 2.1 AA matrix) + all monorepo CI ratchets green
- **Max feedback latency:** 60 seconds (unit) / 600 seconds (full E2E)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 31-01-01 | 01 | 1 | VER-01 | — | N/A | unit+coverage | `pnpm --filter @hestia/web test:coverage` | ✅ | ⬜ pending |
| 31-01-02 | 01 | 1 | VER-01 | — | N/A | unit | `pnpm -r --filter '!@hestia/web' test` | ✅ | ⬜ pending |
| 31-02-01 | 02 | 1 | VER-02 | T-31-01 | Theme & badge persistence / household scope isolation | e2e | `pnpm --filter @hestia/e2e exec playwright test tests/06-meals-bills-chores-settings.spec.ts` | ✅ (extend) | ⬜ pending |
| 31-02-02 | 02 | 2 | VER-02 | — | Zero-exclusion WCAG 2.1 AA across light/dark × desktop/mobile | e2e+a11y | `pnpm test:e2e` | ✅ | ⬜ pending |
| 31-03-01 | 03 | 2 | VER-02 | T-31-02 | No unallowlisted prod advisories, CSP self-hosting, repo hygiene | ci-ratchet | `pnpm typecheck && pnpm lint && pnpm format:check && pnpm build && pnpm knip && node scripts/check-knip-baseline.mjs && pnpm jscpd && node scripts/audit-prod.mjs && node scripts/check-repo-hygiene.mjs` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. `e2e/tests/06-meals-bills-chores-settings.spec.ts` and `e2e/tests/08-accessibility-4way-matrix.spec.ts` already exist from Phase 28.

---

## Manual-Only Verifications

All phase behaviors have automated verification.

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 600s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
