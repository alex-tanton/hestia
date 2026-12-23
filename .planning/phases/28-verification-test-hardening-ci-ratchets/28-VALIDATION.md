---
phase: "28"
slug: "verification-test-hardening-ci-ratchets"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-08"
---

# Phase 28 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (unit/harness) + Playwright (E2E) + `@axe-core/playwright` (WCAG 2.1 AA) |
| **Config file** | `apps/web/vite.config.ts`, `e2e/playwright.config.ts` |
| **Quick run command** | `pnpm --filter @hestia/web test` |
| **Full suite command** | `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build && pnpm knip && pnpm jscpd && node scripts/check-repo-hygiene.mjs && node apps/web/scripts/check-build.mjs` |
| **Estimated runtime** | ~45 seconds (unit + lint/typecheck), ~5-10 minutes (E2E) |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @hestia/web test` (or targeted spec file)
- **After every plan wave:** Run `pnpm lint && pnpm typecheck && pnpm --filter @hestia/web test`
- **Before `/gsd-verify-work`:** Full suite + `pnpm test:e2e` must be green
- **Max feedback latency:** 45 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 28-01-01 | 01 | 1 | VERIFY-01 | — | N/A | unit | `pnpm --filter @hestia/web test` | ✅ | ⬜ pending |
| 28-02-01 | 02 | 2 | VERIFY-02 | — | N/A | e2e | `pnpm test:e2e` | ✅ | ⬜ pending |
| 28-03-01 | 03 | 2 | VERIFY-03 | — | N/A | e2e-a11y | `pnpm test:e2e` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure (`apps/web/vite.config.ts`, `e2e/playwright.config.ts`, `@axe-core/playwright`) covers all phase requirements; Phase 28 hardens thresholds, adds shared test helpers, and updates E2E/CI ratchets.

---

## Manual-Only Verifications

All phase behaviors have automated verification.

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 45s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
