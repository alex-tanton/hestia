# Phase 23: Core Services, Auth & Adaptive Shell - Context

**Gathered:** 2026-11-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Build singleton Angular core services (Supabase auth, API client, offline queue) and the adaptive MD3 layout shell with responsive navigation and feedback. Covers requirements NAV-01 through NAV-04:
- NAV-01: Adaptive layout with mobile bottom Navigation Bar (<600px) and desktop Navigation Rail (>=600px) via CDK `BreakpointObserver`.
- NAV-02: Top App Bar (`mat-toolbar`) with single-`<h1>` hierarchy, active household name, action icons, and household switcher dropdown menu.
- NAV-03: Single-slot persistent feedback notifications via `MatSnackBar` with Undo action support.
- NAV-04: Non-intrusive offline status banner/indicator when disconnected, indicating pending sync writes.
</domain>

<decisions>
## Implementation Decisions

### Visual Confirmation Gate
- **D-00:** Before committing to any visual elements, display them to the user for confirmation. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets.

### Primary Navigation Destinations & Top App Bar
- **D-01:** 5 destinations on the mobile bottom Navigation Bar (<600px): Dashboard, Lists, Deals, Meals, and Hub. Settings icon button is kept in the Top App Bar on mobile, mirroring v3.0. — **Reversibility:** costly — Shapes root routing, bottom bar template, and top bar action layout on mobile viewports.
- **D-02:** Settings destination is pinned at the bottom of the Navigation Rail on desktop (>=600px); Household switcher dropdown is in the Top App Bar, keeping household context globally visible in the toolbar. — **Reversibility:** costly — Defines desktop shell layout hierarchy and navigation rail component composition.
- **D-03:** Responsive presentation: `mat-menu` dropdown anchored to TopBar household button on desktop (>=600px); `MatBottomSheet` on mobile (<600px) displaying active household, single-household guidance copy ('No other households'), and a manage household shortcut. — **Reversibility:** reversible — Component presentation logic.
- **D-04:** Canonical MD3 active indicator pill (tonal container background) with filled Material Symbol for active destination and outlined for inactive, plus ripple feedback. — **Reversibility:** reversible — Visual styling of navigation destination items.
- **D-05:** Always display labels: icon + compact text label on all 5 destinations (standard MD3 navigation bar pattern, maximizes clarity and touch predictability). — **Reversibility:** reversible — MD3 bottom navigation bar configuration.
- **D-06:** Reset scroll to top `(0, 0)` immediately upon switching destinations, matching native mobile navigation ergonomics and Phase 18 standard. — **Reversibility:** reversible — Router navigation event listener / scroll strategy.
- **D-07:** Subtle M3 numeric badge support: small tonal container badge (`matBadge`) on Lists (pending active items) and Hub (urgent chores/bills) when active/urgent items exist; hidden when zero. — **Reversibility:** reversible — Template binding on navigation items.
- **D-08:** Elevated M3 card hub: structured grid/list of sections for Bills & Payments, Chores & Rotation, Pantry Inventory, and Household Settings & Members. — **Reversibility:** costly — Establishes layout structure for the 5th core navigation pillar.
- **D-09:** Fixed top bar with elevation on scroll: remains pinned at top; acquires subtle surface-tint elevation (`surfaceContainer` / elevation token) when page content scrolls beneath it. — **Reversibility:** reversible — CDK scroll listener / CSS class toggle on `mat-toolbar`.
- **D-10:** Dynamic route title: single `<h1>` displays the active screen title ('Dashboard', 'Shopping Lists', 'Grocery Deals', 'Meal Planner', 'Hub'), with household name in an adjacent button chip. Inner screen views strictly demoted to `<h2>` or lower. — **Reversibility:** costly — Guarantees strict single-`<h1>` accessibility hierarchy across all views.
- **D-11:** Minimal TopBar on desktop: only screen-specific action icons appear; theme toggle and settings live solely inside the Settings page (except the Settings icon button present in the mobile TopBar). — **Reversibility:** reversible — Shell toolbar action composition.
- **D-12:** Standard MD3 offset: Floating Action Button floats at bottom-right, elevated above the bottom bar on mobile (~80px clearance) and standard bottom-right on desktop (24px clearance). — **Reversibility:** reversible — FAB container positioning.

### Offline Banner & Sync Feedback
- **D-13:** TopBar status chip: small status icon/pill inside the Top App Bar alongside the household chip without an extra banner strip, saving 100% of vertical content canvas space. — **Reversibility:** reversible — Toolbar layout and offline state representation.
- **D-14:** Detail sheet/popover: tapping the status chip opens a concise summary sheet showing connection status, list of pending offline changes, and a 'Sync now' button. — **Reversibility:** reversible — Interactive trigger for offline queue visibility.
- **D-15:** Gentle sync transition: icon smoothly switches to `check_circle` / 'Synced' for 3 seconds upon reconnect and background sync completion, then gracefully fades out from the TopBar. — **Reversibility:** reversible — Animation and state transition handling.
- **D-16:** Strict FIFO queue with action priority: transient toasts display in order (4000ms duration); Undo/error action toasts take precedence and hold their slot reliably until acted on or dismissed. — **Reversibility:** costly — Singleton `SnackbarService` queue implementation governing all app notifications.

### Desktop Navigation Rail Format
- **D-17:** Permanent compact 80px rail: fixed standard M3 navigation rail on all viewports >=600px with icon and label vertically stacked (no wide drawer expansion or user toggle). — **Reversibility:** costly — Shell layout sizing and breakpoint management.
- **D-18:** Minimal: rail starts immediately with the Dashboard destination item (no logo or header slot at top). — **Reversibility:** reversible — Navigation rail header layout.
- **D-19:** Subtle vertical divider: a crisp 1px `mat-divider` (`outline-variant`) line separating the rail from the main content canvas. — **Reversibility:** reversible — Visual separation styling.
- **D-20:** Centered container (`max-width: 1200px`): content canvas is centered with 24px horizontal padding to prevent cards from stretching too wide on 1080p+ monitors. — **Reversibility:** costly — Core content wrapper container architecture.

### Auth Shell & Session Boot UX
- **D-21:** Branded splash screen: centered Warm Terracotta Hestia icon with a subtle indeterminate `mat-progress-spinner` on `surfaceContainerLowest` until the initial Supabase session check resolves. — **Reversibility:** reversible — Initial app load state in `AppComponent`.
- **D-22:** Direct redirect to `/auth`: functional `canActivate` guard redirects unauthenticated visits directly to `/auth` with a clean URL; users always land on the Dashboard after signing in. — **Reversibility:** reversible — Angular route guard implementation.
- **D-23:** Full offline session trust: cached session in localStorage/IDB immediately grants authenticated access to the PWA shell and offline data without blocking for network verification. — **Reversibility:** costly — Core security and offline session access model.
- **D-24:** Deep cache purge & redirect: completely purge QueryClient memory and IDB household cache, reset auth signals, invoke Supabase `signOut`, and navigate to `/auth` with a confirmation toast. — **Reversibility:** costly — Session termination lifecycle and data privacy enforcement.

### Claude's Discretion
- None explicitly chosen as "you decide" — all decisions directly selected by user.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture & Design
- `.planning/research/ARCHITECTURE.md` — Component structure, Signals data flow, and CDK BreakpointObserver strategy
- `.planning/research/PITFALLS.md` — Critical anti-patterns (no ::ng-deep, no custom HTML wrappers, responsive breakpoints)
- `.planning/research/SUMMARY.md` — Technical stack rationale, Angular 19 + Angular Material 3 shift

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — Adaptive navigation requirements NAV-01 through NAV-04
- `.planning/PROJECT.md` — Core values, tenant isolation, and milestone roadmap
- `.planning/ROADMAP.md` — Phase 23 scope, goals, and success criteria
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `apps/web/src/lib/auth/auth-client.ts`: Supabase authentication client and session utilities.
- `apps/web/src/lib/api/client.ts`: Fastify API client.
- `apps/web/src/lib/offline/write-queue.ts`: Offline write queue and mutation tracking.
- `apps/web/src/app/core/theme/theme.service.ts`: Signal-based dark mode and theme state.
- `apps/web/src/app/core/icons/icon-registry.ts`: 48 Material Symbols Rounded inline SVGs registered in `MatIconRegistry`.
- `apps/web/src/app/core/offline/query-persister.ts`: TanStack Query persister with `idb-keyval`.

### Established Patterns
- Signal-driven state management (`signal()`, `computed()`, `toSignal()`).
- Angular CDK `BreakpointObserver` (`(max-width: 599.98px)` for mobile vs `(min-width: 600px)` for desktop/rail).
- Angular standalone components with `ChangeDetectionStrategy.OnPush`.
- Zero bespoke CSS and zero `::ng-deep`: layout via Angular Material and CDK primitives.

### Integration Points
- `apps/web/src/app/app.component.ts`: Root component hosting the adaptive shell and boot splash.
- `apps/web/src/app/app.routes.ts`: Standalone route declarations with auth route guards.
- `apps/web/src/styles/theme.scss`: Warm Terracotta M3 token overrides.
</code_context>

<specifics>
## Specific Ideas

- **Visual Confirmation Rule:** As established in Phase 22 (D-00), before committing to any visual elements, display them to the user for confirmation.
- **TopBar Status Chip:** Small chip inside TopBar alongside household chip, avoiding intrusive top banners and saving 100% of vertical content canvas space.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed strictly within the Phase 23 core services and shell scope.
</deferred>

---

*Phase: 23-Core Services, Auth & Adaptive Shell*
*Context gathered: 2026-11-24*
