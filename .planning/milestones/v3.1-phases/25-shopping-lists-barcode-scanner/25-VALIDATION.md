---
phase: "25"
slug: "25-shopping-lists-barcode-scanner"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-26"
---

# Phase 25 — Validation Strategy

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
| 25-01-01 | 01 | 1 | LIST-01, LIST-02 | T-25-01 | State isolation across households | unit | `pnpm --filter @hestia/web test src/app/features/lists/lists.component.spec.ts` | ❌ W0 | ⬜ pending |
| 25-01-02 | 01 | 1 | LIST-02 | T-25-02 | Optimistic check-off rollback on failure | unit | `pnpm --filter @hestia/web test src/app/features/lists/components/list-item-row.component.spec.ts` | ❌ W0 | ⬜ pending |
| 25-02-01 | 02 | 2 | LIST-03 | T-25-03 | Input validation on item name & price | unit | `pnpm --filter @hestia/web test src/app/features/lists/item-form/item-form.component.spec.ts` | ❌ W0 | ⬜ pending |
| 25-03-01 | 03 | 3 | LIST-04 | T-25-04 | Local frame decoding; clean stream disposal | unit | `pnpm --filter @hestia/web test src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/web/src/app/core/icons/icons.ts` — add `sell`, `flash_on`, `drag_indicator` SVG icon definitions
- [ ] `apps/web/src/app/features/lists/lists.component.spec.ts` — test stub for LIST-01 & LIST-02
- [ ] `apps/web/src/app/features/lists/item-form/item-form.component.spec.ts` — test stub for LIST-03
- [ ] `apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts` — test stub for LIST-04

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Camera Viewfinder & Barcode Capture | LIST-04 | Physical camera hardware & device video stream required | Open `/lists`, click barcode icon in TopBar, point physical camera at UPC/EAN barcode, verify chime sounds, vibration occurs, and product details populate. |
| Web Audio Bell Chime | LIST-04 | Hardware speaker output | Scan a barcode or trigger manual test; verify audible synthesized C6/E6 harmonic chime. |
| CDK Drag-and-Drop Touch Sorting | LIST-01 | Touch drag gestures across store group | Reorder items within store panel on mobile device; reload page to verify aisle order persisted in IDB. |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
