---
phase: "26"
slug: "grocery-deals-flyers"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-27"
---

# Phase 26 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.1 with `@analogjs/vitest-angular` and `@testing-library/angular` |
| **Config file** | `apps/web/vite.config.ts` |
| **Quick run command** | `pnpm --filter @hestia/web test` |
| **Full suite command** | `pnpm -r test` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @hestia/web test`
- **After every plan wave:** Run `pnpm -r test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 20 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 26-01-01 | 01 | 1 | DEAL-01, DEAL-02, DEAL-03 | T-26-01 | Deals service queries, household isolation & active list bridge | unit | `pnpm --filter @hestia/web test src/app/features/deals/services/deals.service.spec.ts` | ❌ W0 | ⬜ pending |
| 26-01-02 | 01 | 1 | DEAL-01, DEAL-02 | T-26-02 | Primary tab navigation, query param sync & route guard | unit | `pnpm --filter @hestia/web test src/app/features/deals/deals.component.spec.ts` | ❌ W0 | ⬜ pending |
| 26-02-01 | 02 | 2 | DEAL-01 | T-26-03 | Weekly flyers catalog, store cards & date range format | unit | `pnpm --filter @hestia/web test src/app/features/deals/components/flyers-catalog.component.spec.ts` | ❌ W0 | ⬜ pending |
| 26-02-02 | 02 | 2 | DEAL-01 | T-26-03 | Dedicated flyer drill-down & category filtering | unit | `pnpm --filter @hestia/web test src/app/features/deals/flyer-detail/flyer-detail.component.spec.ts` | ❌ W0 | ⬜ pending |
| 26-03-01 | 03 | 3 | DEAL-02 | T-26-04 | Deals search, chip filtering & responsive filter dialog | unit | `pnpm --filter @hestia/web test src/app/features/deals/components/deal-search.component.spec.ts` | ❌ W0 | ⬜ pending |
| 26-03-02 | 03 | 3 | DEAL-03 | T-26-05 | Deal card pricing, discount badges, 1-tap add & toggle removal | unit | `pnpm --filter @hestia/web test src/app/features/deals/components/deal-card.component.spec.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/web/src/app/core/icons/icons.ts` — verify required SVG icon definitions (`tune`, `receipt_long`, `storefront`, `sell`, `check`)
- [ ] `apps/web/src/app/features/deals/services/deals.service.spec.ts` — test stub for deals service queries and list integration
- [ ] `apps/web/src/app/features/deals/deals.component.spec.ts` — test stub for primary tab hub and query param sync
- [ ] `apps/web/src/app/features/deals/components/flyers-catalog.component.spec.ts` — test stub for DEAL-01
- [ ] `apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.spec.ts` — test stub for DEAL-01 flyer drill-down
- [ ] `apps/web/src/app/features/deals/components/deal-search.component.spec.ts` — test stub for DEAL-02
- [ ] `apps/web/src/app/features/deals/components/deal-card.component.spec.ts` — test stub for DEAL-03

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| D-00 Visual Confirmation Gate | DEAL-01, DEAL-02, DEAL-03 | Visual fidelity, Material 3 theming & Warm Terracotta palette | Render flyer cards, search bar, filter chips, deal cards, and bottom sheet/dialog to verify visual alignment with D-00 through D-16. |
| Responsive Breakpoint Layout | DEAL-02, DEAL-03 | Viewport resizing behavior (<600px mobile list vs >=600px desktop grid) | Resize browser window across 600px breakpoint to verify compact horizontal card vs elevated grid layout and bottom sheet vs centered dialog. |
| Flipp External Link Hand-off | DEAL-01, DEAL-03 | Browser new tab opening & external origin navigation | Click "View on Flipp" action to verify link opens with `target="_blank"` and `rel="noopener noreferrer"`. |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
