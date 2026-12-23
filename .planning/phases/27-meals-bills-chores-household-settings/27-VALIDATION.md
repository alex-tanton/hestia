---
phase: "27"
slug: "meals-bills-chores-household-settings"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-28"
---

# Phase 27 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.1 with `@analogjs/vite-plugin-angular` & jsdom |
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
| 27-01-01 | 01 | 1 | CORE-01 | T-27-01 | Meals service queries, week Sunday anchor assertion & 7-day grocery export | unit | `pnpm --filter @hestia/web test src/app/features/meals/services/meals.service.spec.ts` | ❌ W0 | ⬜ pending |
| 27-01-02 | 01 | 1 | CORE-01 | T-27-02 | Responsive 7-day meal planner board/agenda & Primary Tabs navigation | unit | `pnpm --filter @hestia/web test src/app/features/meals/meals.component.spec.ts` | ❌ W0 | ⬜ pending |
| 27-01-03 | 01 | 1 | CORE-01 | T-27-03 | Tabbed meal placement dialog/sheet & recipe readiness badges | unit | `pnpm --filter @hestia/web test src/app/features/meals/components/meal-placement-dialog.component.spec.ts` | ❌ W0 | ⬜ pending |
| 27-02-01 | 02 | 2 | CORE-02 | T-27-04 | Bills service queries, recurrence dates, 1-tap mark paid & instant undo | unit | `pnpm --filter @hestia/web test src/app/features/bills/services/bills.service.spec.ts` | ❌ W0 | ⬜ pending |
| 27-02-02 | 02 | 2 | CORE-02 | T-27-05 | Spend summary hero card, grouped overdue/upcoming lists & bill form dialog | unit | `pnpm --filter @hestia/web test src/app/features/bills/bills.component.spec.ts` | ❌ W0 | ⬜ pending |
| 27-02-03 | 02 | 2 | CORE-02 | T-27-06 | Deep-linkable `/bills/:id` payment history & bill actions | unit | `pnpm --filter @hestia/web test src/app/features/bills/bill-detail/bill-detail.component.spec.ts` | ❌ W0 | ⬜ pending |
| 27-03-01 | 03 | 3 | CORE-03 | T-27-07 | Chores service queries, complete mutation with next-assignee undo & errands | unit | `pnpm --filter @hestia/web test src/app/features/chores/services/chores.service.spec.ts` | ❌ W0 | ⬜ pending |
| 27-03-02 | 03 | 3 | CORE-03 | T-27-08 | Chores time-grouped sections, completion checkbox & collapsible completed panel | unit | `pnpm --filter @hestia/web test src/app/features/chores/chores.component.spec.ts` | ❌ W0 | ⬜ pending |
| 27-03-03 | 03 | 3 | CORE-03 | T-27-09 | CDK drag-and-drop rotation order editor with live turn chips & duplicate guard | unit | `pnpm --filter @hestia/web test src/app/features/chores/components/chore-form-dialog.component.spec.ts` | ❌ W0 | ⬜ pending |
| 27-04-01 | 04 | 4 | CORE-04 | T-27-10 | Settings service, VAPID push registration & scoped notification preference update | unit | `pnpm --filter @hestia/web test src/app/features/settings/services/web-push.service.spec.ts` | ❌ W0 | ⬜ pending |
| 27-04-02 | 04 | 4 | CORE-04 | T-27-11 | Household settings 5 surface cards, member roster, invite modal, danger zone & push toggles | unit | `pnpm --filter @hestia/web test src/app/features/settings/settings.component.spec.ts` | ❌ W0 | ⬜ pending |
| 27-05-01 | 05 | 5 | CORE-01, CORE-02, CORE-03, CORE-04 | T-27-14 | /hub 2x2 launcher navigation links, dashboard deep-links & D-00 visual confirmation gate | unit | `pnpm --filter @hestia/web test src/app/features/hub/hub.component.spec.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/web/src/app/core/icons/icons.ts` — verify required SVG icon definitions (`restaurant_menu`, `calendar_month`, `receipt_long`, `payments`, `cleaning_services`, `drag_indicator`, `notifications_active`, `group_add`, `content_copy`)
- [ ] `apps/web/src/app/features/meals/services/meals.service.spec.ts` — test stubs for meal planning queries and 7-day export
- [ ] `apps/web/src/app/features/meals/meals.component.spec.ts` — test stubs for planner tabs & responsive board
- [ ] `apps/web/src/app/features/bills/services/bills.service.spec.ts` — test stubs for bills queries & 1-tap mark paid
- [ ] `apps/web/src/app/features/bills/bills.component.spec.ts` — test stubs for bills list & spend summary hero
- [ ] `apps/web/src/app/features/chores/services/chores.service.spec.ts` — test stubs for chore queries & rotation complete
- [ ] `apps/web/src/app/features/chores/chores.component.spec.ts` — test stubs for chores grouping & rotation dialog
- [ ] `apps/web/src/app/features/settings/services/web-push.service.spec.ts` — test stubs for push subscriptions & notification toggles
- [ ] `apps/web/src/app/features/settings/settings.component.spec.ts` — test stubs for settings surface cards & member invites

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| D-00 Visual Confirmation Gate | CORE-01, CORE-02, CORE-03, CORE-04 | Visual fidelity, Material 3 theming & Warm Terracotta palette | Render meal planner agenda/grid, bills hero card, chore rotation editor, and settings surface cards to verify visual alignment with D-00 through D-16. |
| Responsive Breakpoint Layout | CORE-01, CORE-02, CORE-03 | Viewport resizing behavior (<600px mobile bottom sheet vs >=600px desktop dialog, <840px vertical agenda vs >=840px 7-column grid) | Resize browser window across 600px and 840px breakpoints to verify layout transitions. |
| Browser Web Push Notification Permission | CORE-04 | Native browser permission prompt & service worker push registration | Trigger "Send test notification" on settings page to verify browser push notification handling. |
| Clipboard 1-Tap Copy | CORE-04 | Navigator clipboard API & system clipboard interaction | Click "Copy Link" / "Copy Code" in Invite dialog and verify clipboard contains expected Crockford Base32 invite link. |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
