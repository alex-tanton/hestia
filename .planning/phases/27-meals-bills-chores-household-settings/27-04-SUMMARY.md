---
phase: 27-meals-bills-chores-household-settings
plan: 04
subsystem: ui
tags: [angular, material-3, web-push, settings, tanstack-query]

requires:
  - phase: 27-03
    provides: Chores domain and hub/shell navigation patterns
provides:
  - WebPushService with PushManager VAPID subscription negotiation, test push dispatch, and 7 preference toggles
  - SettingsService for household profile, favorite stores, member roster, invite generation, and leave/delete actions
  - SettingsComponent with 5 categorized MD3 surface cards on /settings
  - PushPreferencesComponent, MemberRosterComponent, MemberInviteDialogComponent, and DangerZoneDialogComponent
affects: [27-05, 28-verification]

actuals:
  tokens: 21762
  tasks: 2
  commits: 2
plan_head_before: 84ae91afe1c23364d4e0a1f2a7993c344c4681ca
plan_head_after: 63a45b497fadb582dfd598db598bce7086b0278c

tech-stack:
  added: []
  patterns:
    - "Selective householdId scoping in WebPushService for weekly_meal_nudge vs global notification types"
    - "Responsive MatBottomSheet (<600px) / MatDialog (>=600px) modal pattern for MemberInviteDialogComponent"

key-files:
  created:
    - apps/web/src/app/features/settings/services/web-push.service.ts
    - apps/web/src/app/features/settings/services/web-push.service.spec.ts
    - apps/web/src/app/features/settings/services/settings.service.ts
    - apps/web/src/app/features/settings/services/settings.service.spec.ts
    - apps/web/src/app/features/settings/settings.component.ts
    - apps/web/src/app/features/settings/settings.component.spec.ts
    - apps/web/src/app/features/settings/components/push-preferences.component.ts
    - apps/web/src/app/features/settings/components/member-roster.component.ts
    - apps/web/src/app/features/settings/components/member-invite-dialog.component.ts
    - apps/web/src/app/features/settings/components/danger-zone-dialog.component.ts
  modified:
    - apps/web/src/app/app.routes.ts

key-decisions:
  - "WebPushService strictly scopes householdId to weekly_meal_nudge and omits it for the 6 global notification types per updateNotificationPreferenceRequestSchema"
  - "SettingsService routes both leaveHousehold and deleteHousehold through POST /api/households/:id/leave with confirmName for last-member deletion per shared contract"

patterns-established:
  - "5 categorized MD3 surface cards on 1200px centered canvas for /settings"

requirements-completed: [CORE-04]

coverage:
  - id: D1
    description: "Device Web Push status banner with Send Test Notification button and 7 categorized mat-slide-toggle switches"
    requirement: "CORE-04"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/settings/settings.component.spec.ts#renders push status banner and all 7 notification preference toggles"
        status: pass
    human_judgment: false
  - id: D2
    description: "Notification preference updates include householdId strictly for weekly_meal_nudge and omit it for global types"
    requirement: "CORE-04"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/settings/services/web-push.service.spec.ts#includes householdId strictly for weekly_meal_nudge and invalidates cache"
        status: pass
      - kind: unit
        ref: "apps/web/src/app/features/settings/services/web-push.service.spec.ts#omits householdId for global notification preference types (Pitfall 2)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Household member roster with Admin/Member role chips and responsive invite modal with 1-tap clipboard copy"
    requirement: "CORE-04"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/settings/settings.component.spec.ts#displays member roster with role chips and opens invite modal on Invite Member click"
        status: pass
      - kind: unit
        ref: "apps/web/src/app/features/settings/settings.component.spec.ts#copies invite credentials to clipboard and shows confirmation toast in MemberInviteDialogComponent"
        status: pass
    human_judgment: false
  - id: D4
    description: "5 categorized surface cards on /settings including Danger Zone confirmation dialog"
    requirement: "CORE-04"
    verification:
      - kind: unit
        ref: "apps/web/src/app/features/settings/settings.component.spec.ts#renders 5 categorized surface cards with single-h1 Household Settings title"
        status: pass
      - kind: unit
        ref: "apps/web/src/app/features/settings/settings.component.spec.ts#opens DangerZoneDialogComponent when Leave or Delete Household is clicked"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-12-03
status: complete
---

# Phase 27 Plan 04: Household Settings & Web Push Summary

**Implemented Household Settings (/settings) with 5 categorized MD3 surface cards, WebPushService VAPID subscription and 7 selectively scoped notification toggles, member roster with responsive invite modal and 1-tap clipboard copy, and Danger Zone confirmation dialog.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-12-03T21:19:01Z
- **Completed:** 2026-12-03T21:31:06Z
- **Tasks:** 2
- **Files modified:** 11

## Accomplishments
- Implemented `WebPushService` with browser `PushManager` capability detection, VAPID subscription registration (`POST /api/users/me/push-subscriptions`), test push dispatch (`POST /api/users/me/push-test`), and `PATCH /api/users/me/notification-preferences` with strict `householdId` scoping for `weekly_meal_nudge`.
- Implemented `SettingsService` for household profile updates, favorite store management, member roster queries, 8-character Crockford Base32 invite generation, and leave/delete household flows.
- Built `SettingsComponent` with 5 categorized MD3 surface cards (`Household Profile`, `Favorite Stores`, `Push Notifications`, `Members & Invites`, `Danger Zone`), `PushPreferencesComponent`, `MemberRosterComponent`, responsive `MemberInviteDialogComponent`, and `DangerZoneDialogComponent`, and wired `/settings` in `app.routes.ts`.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end settings & web push domain services + push subscription registration + route wiring** - `4f10f1b` (feat)
2. **Task 2: Household settings 5 categorized surface cards, push toggles, member invites & danger zone** - `63a45b4` (feat)

## Files Created/Modified
- `apps/web/src/app/features/settings/services/web-push.service.ts` - Browser push subscription and notification preference service
- `apps/web/src/app/features/settings/services/web-push.service.spec.ts` - 6 unit tests for `WebPushService`
- `apps/web/src/app/features/settings/services/settings.service.ts` - Household profile, stores, members, invites, and departure service
- `apps/web/src/app/features/settings/services/settings.service.spec.ts` - 5 unit tests for `SettingsService`
- `apps/web/src/app/features/settings/settings.component.ts` - 5-card `/settings` view on 1200px canvas
- `apps/web/src/app/features/settings/settings.component.spec.ts` - 6 unit tests for `SettingsComponent` and dialogs
- `apps/web/src/app/features/settings/components/push-preferences.component.ts` - Device push status banner and 7 domain-grouped toggles
- `apps/web/src/app/features/settings/components/member-roster.component.ts` - Member list with avatars, role chips, and solo guidance
- `apps/web/src/app/features/settings/components/member-invite-dialog.component.ts` - Responsive invite modal with 1-tap link and code copy
- `apps/web/src/app/features/settings/components/danger-zone-dialog.component.ts` - Destructive action confirmation dialog
- `apps/web/src/app/app.routes.ts` - Lazy-loaded `/settings` route and `/hub` title

## Decisions Made
- Scoped `householdId` strictly to `weekly_meal_nudge` and omitted it for all 6 global notification types to satisfy `updateNotificationPreferenceRequestSchema` refinement.
- Routed both `leaveHousehold` and `deleteHousehold` through `POST /api/households/:id/leave` (passing `confirmName` for last-member deletion) per `packages/shared/src/api/contract.ts`.

## Deviations from Plan

None - plan executed as specified (added minimal placeholder `SettingsComponent` in Task 1 commit so `app.routes.ts` dynamic import typechecked under strict ESLint before Task 2 fleshed out the full component).

## Issues Encountered
- Initial unit test run hit `postalCodeSchema` 5-digit ZIP validation (`10001` used in test fixture) and Angular 19 `@else if (...; as ...)` template restriction in `MemberInviteDialogComponent` (resolved with nested `@else { @if (...; as ...) }`).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Ready for `27-05` (Household Hub & remaining Phase 27 verification). All 17 unit tests across the 3 settings spec files and `pnpm --filter @hestia/web build` passed.

## Self-Check: PASSED
