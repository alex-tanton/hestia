# Phase 23: Core Services, Auth & Adaptive Shell - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-24
**Phase:** 23-Core Services, Auth & Adaptive Shell
**Areas discussed:** Primary Navigation Destinations, Offline Banner & Sync Indicator, Desktop Navigation Rail Format, Auth Shell & Session Boot UX

---

## Primary Navigation Destinations

| Option | Description | Selected |
|--------|-------------|----------|
| 5 Destinations: Dashboard, Lists, Deals, Meals, and Hub | With Settings icon button kept in the Top App Bar on mobile, mirroring v3.0 | ✓ |
| 4 Core Destinations | Dashboard, Lists, Deals, Meals (access Bills, Chores, Settings via shortcuts) | |
| 5 Pillars | Dashboard, Lists, Deals, Meals, Bills & Chores (Settings inside household menu) | |

**User's choice:** 5 Destinations: Dashboard, Lists, Deals, Meals, and Hub (with Settings icon button kept in the Top App Bar on mobile, mirroring v3.0)

| Option | Description | Selected |
|--------|-------------|----------|
| Settings in rail bottom; Household switcher in TopBar | Keeps desktop rail anchored while keeping household context globally visible in toolbar | ✓ |
| Both in TopBar | Keeps navigation rail focused purely on content destinations | |
| Both in Navigation Rail | Leaves Top App Bar minimal with only page title and actions | |

**User's choice:** Settings pinned at bottom of Navigation Rail; Household switcher dropdown in Top App Bar

| Option | Description | Selected |
|--------|-------------|----------|
| Responsive presentation | mat-menu on desktop; MatBottomSheet on mobile with single-household guidance copy | ✓ |
| Consistent mat-menu | mat-menu on all viewports anchored to top bar | |
| Dialog overlay | MatDialog on all viewports | |

**User's choice:** Responsive presentation: mat-menu dropdown anchored to TopBar on desktop; MatBottomSheet on mobile (<600px) with single-household guidance ('No other households') and manage shortcut

| Option | Description | Selected |
|--------|-------------|----------|
| Canonical MD3 active indicator pill | Tonal container background with filled icon for active, outlined for inactive, plus ripple feedback | ✓ |
| Minimalist active state | Filled icon with color shift without background pill | |

**User's choice:** Canonical MD3 active indicator pill (tonal container background) with filled Material Symbol for active and outlined for inactive, plus ripple feedback

| Option | Description | Selected |
|--------|-------------|----------|
| Always display labels | Icon + compact label on all 5 destinations | ✓ |
| Active-only labels | Label displays only under active destination | |

**User's choice:** Always display labels: icon + compact label on all 5 destinations (standard MD3 navigation bar pattern, maximizes clarity)

| Option | Description | Selected |
|--------|-------------|----------|
| Reset scroll to top (0, 0) | Immediately upon switching destinations | ✓ |
| Preserve scroll position | Per destination across switches | |

**User's choice:** Reset scroll to top (0, 0) immediately upon switching destinations (matches native mobile navigation ergonomics and Phase 18 pattern)

| Option | Description | Selected |
|--------|-------------|----------|
| Subtle M3 numeric badge support | Small tonal container badge (matBadge) on Lists and Hub when active/urgent items exist | ✓ |
| Dot indicator only | Small unnumbered status dot | |
| No badge overlays | Clean destinations | |

**User's choice:** Subtle M3 numeric badge support: small tonal container badge (matBadge) on Lists and Hub when active/urgent items exist; hidden when zero

| Option | Description | Selected |
|--------|-------------|----------|
| Elevated M3 card hub | Grid/list of sections for Bills, Chores & Errands, Pantry, and Household Settings & Members | ✓ |
| Tabbed sub-navigation | Primary tabs dividing Financial & Chores vs Pantry & Household Settings | |

**User's choice:** Elevated M3 card hub: grid/list of sections for Bills, Chores & Errands, Pantry, and Household Settings & Members

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed top bar with elevation on scroll | Stays pinned at top; acquires subtle surface-tint elevation when content scrolls beneath it | ✓ |
| Static top bar | Scrolls off-screen with page content | |

**User's choice:** Fixed top bar with elevation on scroll: stays pinned at top; acquires subtle surface-tint elevation when content scrolls beneath it

| Option | Description | Selected |
|--------|-------------|----------|
| Dynamic route title | <h1> displays the active screen title, with household name in adjacent button chip | ✓ |
| Branded title | <h1> always displays 'Hestia' | |

**User's choice:** Dynamic route title: <h1> displays the active screen title ('Dashboard', 'Shopping Lists', 'Deals', etc.), with household name in an adjacent button chip

| Option | Description | Selected |
|--------|-------------|----------|
| Theme toggle + Settings (on mobile) + screen actions | Immediate dark/light toggle and route action slot in TopBar | |
| Minimal TopBar | Only screen-specific action icons appear; theme toggle and settings live solely inside Settings page | ✓ |

**User's choice:** Minimal TopBar: only screen-specific action icons appear; theme toggle and settings live solely inside the Settings page

| Option | Description | Selected |
|--------|-------------|----------|
| Standard MD3 offset | FAB floats at bottom-right, elevated above bottom bar on mobile (~80px clearance) and standard on desktop (24px) | ✓ |
| Docked FAB | FAB docked into center of bottom bar | |

**User's choice:** Standard MD3 offset: FAB floats at bottom-right, elevated above the bottom bar on mobile (~80px clearance) and standard bottom-right on desktop (24px clearance)

---

## Offline Banner & Sync Indicator

| Option | Description | Selected |
|--------|-------------|----------|
| Slim banner beneath Top App Bar | Full-width strip below mat-toolbar | |
| Floating bottom pill | Compact rounded chip above bottom bar | |
| TopBar status chip | Small status icon/pill inside Top App Bar alongside household chip without extra banner strip | ✓ |

**User's choice:** TopBar status chip: small status icon/pill inside the Top App Bar alongside the household chip without an extra banner strip

| Option | Description | Selected |
|--------|-------------|----------|
| Detail sheet/popover | Tapping opens summary sheet with connection status, pending changes list, and 'Sync now' button | ✓ |
| Brief MatSnackBar notification | Transient snackbar summarizing offline state | |
| Non-interactive indicator | Purely informational chip | |

**User's choice:** Detail sheet/popover: tapping the chip opens a concise summary sheet showing connection status, list of pending offline changes, and a 'Sync now' button

| Option | Description | Selected |
|--------|-------------|----------|
| Gentle sync transition | Icon smoothly switches to check_circle / 'Synced' for 3s, then fades out from TopBar | ✓ |
| Transient MatSnackBar confirmation | Fires brief snackbar before disappearing | |
| Silent immediate disappearance | Vanishes the instant sync completes | |

**User's choice:** Gentle sync transition: icon smoothly switches to check_circle / 'Synced' for 3 seconds, then fades out from TopBar

| Option | Description | Selected |
|--------|-------------|----------|
| Strict FIFO queue with action priority | Transient toasts display in order (4s); Undo/error action toasts take precedence and hold slot reliably | ✓ |
| Immediate replacement | Incoming toast dismisses active one | |
| Batch consolidation | Rapid consecutive actions merge into counter toast | |

**User's choice:** Strict FIFO queue with action priority: transient toasts display in order (4s); Undo/error action toasts take precedence and hold their slot reliably

---

## Desktop Navigation Rail Format

| Option | Description | Selected |
|--------|-------------|----------|
| Permanent compact 80px rail | Fixed standard M3 navigation rail on all viewports >=600px with icon and label vertically stacked | ✓ |
| Adaptive width | 80px compact expanding to 240px drawer on large desktop | |
| User-collapsible rail | 80px rail with hamburger toggle | |

**User's choice:** Permanent compact 80px rail: fixed standard M3 navigation rail on all viewports >=600px with icon and label vertically stacked

| Option | Description | Selected |
|--------|-------------|----------|
| Hestia flame logo / brand icon at top | Followed by destinations, with Settings at bottom | |
| Navigation FAB at top | + action button above destinations | |
| Minimal | Starts immediately with Dashboard destination item (no logo or header slot) | ✓ |

**User's choice:** Minimal: starts immediately with the Dashboard destination item (no logo or header slot)

| Option | Description | Selected |
|--------|-------------|----------|
| Tonal surface differentiation | Navigation Rail uses surfaceContainerLow while canvas uses surface | |
| Subtle vertical divider | Crisp 1px mat-divider (outline-variant) line separating rail from canvas | ✓ |

**User's choice:** Subtle vertical divider: a crisp 1px mat-divider (outline-variant) line separating the rail from the main content canvas

| Option | Description | Selected |
|--------|-------------|----------|
| Centered container (max-width: 1200px) | Content canvas centered with 24px horizontal padding | ✓ |
| Fluid full-width | Content spans 100% of available screen width | |

**User's choice:** Centered container (max-width: 1200px): content canvas is centered with 24px horizontal padding to prevent cards from stretching too wide on 1080p+ monitors

---

## Auth Shell & Session Boot UX

| Option | Description | Selected |
|--------|-------------|----------|
| Branded splash screen | Centered Warm Terracotta Hestia icon with subtle indeterminate mat-progress-spinner on surfaceContainerLowest | ✓ |
| Shell skeleton | Top bar and empty navigation rail/bar with shimmering placeholders | |
| Instant render | Render landing shell immediately without loading overlay | |

**User's choice:** Branded splash screen: centered Warm Terracotta Hestia icon with a subtle indeterminate mat-progress-spinner on surfaceContainerLowest until session resolves

| Option | Description | Selected |
|--------|-------------|----------|
| Functional canActivate guard with returnUrl | Redirects to /auth?returnUrl=... | |
| Direct redirect to /auth | Redirects to /auth with clean URL; users always land on Dashboard | ✓ |

**User's choice:** Direct redirect to /auth: redirects to /auth with a clean URL; users always land on the Dashboard after signing in

| Option | Description | Selected |
|--------|-------------|----------|
| Full offline session trust | Cached session in localStorage/IDB immediately grants authenticated access | ✓ |
| Strict token timestamp check | Grant offline access only if JWT expiration has not elapsed | |

**User's choice:** Full offline session trust: cached session in localStorage/IDB immediately grants authenticated access to the PWA shell and offline data without blocking for network verification

| Option | Description | Selected |
|--------|-------------|----------|
| Deep cache purge & redirect | Completely purge QueryClient memory and IDB cache, reset auth signals, invoke signOut, navigate to /auth | ✓ |
| Full browser reload | Call signOut and window.location.replace('/auth') | |

**User's choice:** Deep cache purge & redirect: completely purge QueryClient memory and IDB household cache, reset auth signals, invoke Supabase signOut, and navigate to /auth with a confirmation toast

---

## the agent's Discretion

None — all decisions were directly guided and selected by the user.

## Deferred Ideas

None — discussion stayed strictly within the Phase 23 scope.
