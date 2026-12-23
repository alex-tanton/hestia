---
phase: "30"
slug: "theme-toggle-live-nav-badges-query-key-cleanup"
status: draft
nyquist_compliant: false
wave_0_complete: true
created: "2026-12-23"
---

# Phase 30 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest `5.0.1` + `@analogjs/vitest-angular` `3.2.1` (`jsdom` `30.1.0`) |
| **Config file** | `apps/web/vitest.config.ts` |
| **Quick run command** | `pnpm --filter @hestia/web test -- <spec-path>` |
| **Full suite command** | `pnpm --filter @hestia/web test:coverage` |
| **Estimated runtime** | ~25 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @hestia/web test -- <changed-spec>`
- **After every plan wave:** Run `pnpm --filter @hestia/web test:coverage && pnpm --filter @hestia/web typecheck`
- **Before `/gsd-verify-work`:** Full suite must be green with 85/80/80/85 coverage + `pnpm --filter @hestia/web build`
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 30-01-01 | 01 | 1 | POL-03 | T-30-01 | Inactive/unauthenticated queries use `['inactive-*']` sentinels outside `HOUSEHOLD_SCOPE` | unit | `pnpm --filter @hestia/web test -- src/app/features/bills/services/bills.service.spec.ts src/app/features/chores/services/chores.service.spec.ts` | ✅ | ⬜ pending |
| 30-01-02 | 01 | 1 | POL-01 | T-30-02 | `ThemeService.setPreference()` sanitizes unknown preference inputs to `'auto'` | component harness | `pnpm --filter @hestia/web test -- src/app/features/settings/settings.component.spec.ts src/app/core/theme/theme.service.spec.ts` | ✅ | ⬜ pending |
| 30-01-03 | 01 | 1 | POL-02 | T-30-03 | Live badge counts gate on `activeHouseholdId()` and reset immediately to `0` on household switch or sign-out | component harness | `pnpm --filter @hestia/web test -- src/app/shell/shell.component.spec.ts` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

All phase behaviors have automated verification.

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
