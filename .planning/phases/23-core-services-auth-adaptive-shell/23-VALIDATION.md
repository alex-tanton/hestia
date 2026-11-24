---
phase: "23"
slug: "core-services-auth-adaptive-shell"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-24"
---

# Phase 23 — Validation Strategy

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
| 23-01-01 | 01 | 1 | NAV-03 | T-23-01 | Single-slot FIFO toast queue with persistent Undo/error slots | unit | `pnpm --filter @hestia/web test src/app/core/feedback/snackbar.service.spec.ts` | ❌ W0 | ⬜ pending |
| 23-01-02 | 01 | 1 | NAV-04 | T-23-02 | Connectivity monitoring & 3-second gentle 'Synced' transition | unit | `pnpm --filter @hestia/web test src/app/core/offline/offline-queue.service.spec.ts` | ❌ W0 | ⬜ pending |
| 23-02-01 | 02 | 2 | AUTH | T-23-03 | Offline session trust (D-23) & multi-tier deep cache purge on sign-out (D-24) | unit | `pnpm --filter @hestia/web test src/app/core/auth/auth.service.spec.ts` | ❌ W0 | ⬜ pending |
| 23-02-02 | 02 | 2 | GUARD | T-23-04 | Functional canActivate authGuard cleanly redirecting unauthenticated visits to /auth (D-22) | unit | `pnpm --filter @hestia/web test src/app/core/auth/auth.guard.spec.ts` | ❌ W0 | ⬜ pending |
| 23-03-01 | 03 | 3 | NAV-02 | T-23-05 | Fixed/scroll-elevated TopBar single-`<h1>` heading and responsive household switcher | unit | `pnpm --filter @hestia/web test src/app/shell/top-bar/top-bar.component.spec.ts` | ❌ W0 | ⬜ pending |
| 23-03-02 | 03 | 3 | NAV-01 | T-23-06 | BreakpointObserver responsive layout: mobile bottom bar (<600px) vs desktop 80px rail (>=600px) | unit | `pnpm --filter @hestia/web test src/app/shell/shell.component.spec.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/web/src/app/core/feedback/snackbar.service.spec.ts` — stubs for NAV-03 single-slot FIFO queue
- [ ] `apps/web/src/app/core/offline/offline-queue.service.spec.ts` — stubs for NAV-04 offline status and sync transition
- [ ] `apps/web/src/app/core/auth/auth.service.spec.ts` — stubs for AuthService, offline trust (D-23), and deep purge (D-24)
- [ ] `apps/web/src/app/core/auth/auth.guard.spec.ts` — stubs for functional authGuard (D-22)
- [ ] `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts` — stubs for TopBarComponent single-`<h1>` and switcher (NAV-02)
- [ ] `apps/web/src/app/shell/shell.component.spec.ts` — stubs for BreakpointObserver adaptive shell (NAV-01)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual Confirmation Gate (D-00) | D-00 | Explicit user verification checkpoint prior to committing visual assets | Present rendered shell preview (mobile bottom bar & desktop rail) to user for confirmation |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
