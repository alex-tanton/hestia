---
phase: "24"
slug: "authentication-onboarding-dashboard"
status: draft
nyquist_compliant: true
wave_0_complete: false
created: "2026-11-26"
---

# Phase 24 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.1 (`@analogjs/vitest-angular` 1.13.0) |
| **Config file** | `apps/web/vite.config.ts` |
| **Quick run command** | `pnpm --filter @hestia/web test` |
| **Full suite command** | `pnpm --filter @hestia/web test:coverage` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @hestia/web test`
- **After every plan wave:** Run `pnpm --filter @hestia/web test:coverage`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 20 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 24-01-01 | 01 | 1 | AUTH-01 | T-24-01 | 440px M3 surface card email/password auth with inline error container (D-04) and signUp delegation | unit | `pnpm --filter @hestia/web test src/app/features/auth/auth.component.spec.ts` | ❌ W0 | ⬜ pending |
| 24-01-02 | 01 | 1 | AUTH-02 | T-24-02 | Fluid in-place card step transition to 6-digit monospace OTP verification, auto-submit & 60s timer | unit | `pnpm --filter @hestia/web test src/app/features/auth/auth.component.spec.ts` | ❌ W0 | ⬜ pending |
| 24-02-01 | 02 | 2 | AUTH-03 | T-24-03 | Isolated distraction-free route `/onboarding` without shell chrome (D-05) hosting 3-step `mat-stepper` | unit | `pnpm --filter @hestia/web test src/app/features/onboarding/onboarding.component.spec.ts` | ❌ W0 | ⬜ pending |
| 24-02-02 | 02 | 2 | AUTH-03 | T-24-04 | Step 1 Create/Join household cards (D-06), Step 2 store chips (D-07), Step 3 hydrate & launch (D-08) | unit | `pnpm --filter @hestia/web test src/app/features/onboarding/onboarding.component.spec.ts` | ❌ W0 | ⬜ pending |
| 24-03-01 | 03 | 3 | DASH-01 | T-24-05 | Responsive 2x2 grid (desktop) / 1-column (mobile) (D-09) with collapsed zero-state mini-banners (D-11) | unit | `pnpm --filter @hestia/web test src/app/features/dashboard/dashboard.component.spec.ts` | ❌ W0 | ⬜ pending |
| 24-03-02 | 03 | 3 | DASH-01, DASH-02 | T-24-06 | Inline chore/grocery mutations with Undo toast (D-12) & responsive FAB menu (sheet/menu, D-14) | unit | `pnpm --filter @hestia/web test src/app/features/dashboard/dashboard.component.spec.ts` | ❌ W0 | ⬜ pending |
| 24-03-03 | 03 | 3 | DASH-01, DASH-02 | T-24-05 | Visual confirmation gate for Auth, Onboarding, and Dashboard presentation (D-00) | manual | `pnpm --filter @hestia/web build` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/web/src/app/core/icons/icons.ts` — add `home` and `task_alt` inline SVGs
- [ ] `apps/web/src/app/core/auth/auth.service.ts` — add `signUp()` wrapper method delegating to `AuthClient`
- [ ] `apps/web/src/app/features/auth/auth.component.spec.ts` — stubs for AUTH-01 and AUTH-02
- [ ] `apps/web/src/app/features/onboarding/onboarding.component.spec.ts` — stubs for AUTH-03
- [ ] `apps/web/src/app/features/dashboard/dashboard.component.spec.ts` — stubs for DASH-01 and DASH-02

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual Confirmation Gate (D-00) | D-00 | Mandated user verification checkpoint prior to committing UI assets | Render Auth card, Onboarding stepper, and Dashboard 2x2 grid in browser and confirm layout |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
