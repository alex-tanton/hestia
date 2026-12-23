# Phase 23: Core Services, Auth & Adaptive Shell - Research

**Researched:** 2026-11-24  
**Domain:** Angular 19 Core Services, Supabase Auth, Offline Sync & MD3 Adaptive Layout Shell  
**Confidence:** HIGH  

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Visual Confirmation Gate
- **D-00:** Before committing to any visual elements, display them to the user for confirmation. — **Reversibility:** costly — Mandated user verification checkpoint prior to committing any theming or UI visual assets.

#### Primary Navigation Destinations & Top App Bar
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

#### Offline Banner & Sync Feedback
- **D-13:** TopBar status chip: small status icon/pill inside the Top App Bar alongside the household chip without an extra banner strip, saving 100% of vertical content canvas space. — **Reversibility:** reversible — Toolbar layout and offline state representation.
- **D-14:** Detail sheet/popover: tapping the status chip opens a concise summary sheet showing connection status, list of pending offline changes, and a 'Sync now' button. — **Reversibility:** reversible — Interactive trigger for offline queue visibility.
- **D-15:** Gentle sync transition: icon smoothly switches to `check_circle` / 'Synced' for 3 seconds upon reconnect and background sync completion, then gracefully fades out from the TopBar. — **Reversibility:** reversible — Animation and state transition handling.
- **D-16:** Strict FIFO queue with action priority: transient toasts display in order (4000ms duration); Undo/error action toasts take precedence and hold their slot reliably until acted on or dismissed. — **Reversibility:** costly — Singleton `SnackbarService` queue implementation governing all app notifications.

#### Desktop Navigation Rail Format
- **D-17:** Permanent compact 80px rail: fixed standard M3 navigation rail on all viewports >=600px with icon and label vertically stacked (no wide drawer expansion or user toggle). — **Reversibility:** costly — Shell layout sizing and breakpoint management.
- **D-18:** Minimal: rail starts immediately with the Dashboard destination item (no logo or header slot at top). — **Reversibility:** reversible — Navigation rail header layout.
- **D-19:** Subtle vertical divider: a crisp 1px `mat-divider` (`outline-variant`) line separating the rail from the main content canvas. — **Reversibility:** reversible — Visual separation styling.
- **D-20:** Centered container (`max-width: 1200px`): content canvas is centered with 24px horizontal padding to prevent cards from stretching too wide on 1080p+ monitors. — **Reversibility:** costly — Core content wrapper container architecture.

#### Auth Shell & Session Boot UX
- **D-21:** Branded splash screen: centered Warm Terracotta Hestia icon with a subtle indeterminate `mat-progress-spinner` on `surfaceContainerLowest` until the initial Supabase session check resolves. — **Reversibility:** reversible — Initial app load state in `AppComponent`.
- **D-22:** Direct redirect to `/auth`: functional `canActivate` guard redirects unauthenticated visits directly to `/auth` with a clean URL; users always land on the Dashboard after signing in. — **Reversibility:** reversible — Angular route guard implementation.
- **D-23:** Full offline session trust: cached session in localStorage/IDB immediately grants authenticated access to the PWA shell and offline data without blocking for network verification. — **Reversibility:** costly — Core security and offline session access model.
- **D-24:** Deep cache purge & redirect: completely purge QueryClient memory and IDB household cache, reset auth signals, invoke Supabase `signOut`, and navigate to `/auth` with a confirmation toast. — **Reversibility:** costly — Session termination lifecycle and data privacy enforcement.

### the agent's Discretion
None explicitly chosen as "you decide" — all decisions directly selected by user.

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed strictly within the Phase 23 core services and shell scope.
</user_constraints>

## Project Constraints (from GEMINI.md)

1. **Strict Angular Material 3 UI:** All styling must derive strictly from official `@angular/material` 19 components and M3 CSS system tokens. Zero bespoke CSS stylesheets, zero ad-hoc class rules, and zero `::ng-deep` style overrides.
2. **Offline-First PWA Integrity:** Icons served strictly via `MatIconRegistry` inline SVGs from Material Symbols Rounded; no Google Fonts or CDN requests.
3. **Signal-Driven Reactive Architecture:** Application state and data flow driven by Angular 19 Signals (`signal()`, `computed()`, `toSignal()`) and `@tanstack/angular-query-experimental`.
4. **Visual Confirmation Gate (D-00):** Mandated user verification checkpoint prior to committing any theming or UI visual assets.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| **NAV-01** | User sees an adaptive layout that presents a bottom Navigation Bar on mobile viewports (<600px) and a side Navigation Rail on desktop/tablet viewports (>=600px) via CDK `BreakpointObserver`. | CDK `BreakpointObserver` (`(max-width: 599.98px)`) converted to an Angular Signal via `toSignal()` dynamically selects between mobile bottom bar (D-01) and desktop 80px Navigation Rail (D-17) with centered 1200px container canvas (D-20). |
| **NAV-02** | Top App Bar (`mat-toolbar`) presents a single `<h1>` hierarchy, active household name, action icons, and household switcher dropdown menu. | Scroll-elevated `mat-toolbar` (D-09) bound to dynamic route title data (D-10), household switcher chip presenting desktop `mat-menu` or mobile `MatBottomSheet` (D-03), and mobile Settings shortcut (D-01, D-11). |
| **NAV-03** | User receives single-slot persistent feedback notifications via `MatSnackBar` with Undo action support. | Singleton `SnackbarService` implementing a strict FIFO queue with action priority (D-16), 4000ms transient duration, and indefinite hold for Undo/error action toasts. |
| **NAV-04** | User sees a non-intrusive offline status banner when disconnected, indicating pending sync writes. | TopBar status chip (D-13) indicating offline / sync status without consuming vertical layout space, opening detail sheet/popover on tap (D-14), and transitioning to 'Synced' for 3s upon reconnect (D-15). |
</phase_requirements>

## Summary

Phase 23 transitions Hestia into a fully functional, reactive application shell powered by Angular 19 and Angular Material 3. It establishes two interdependent architectural layers: (1) **Singleton Core Services** (`AuthService`, `ApiClientService`, `OfflineQueueService`, `SnackbarService`, and `ActiveHouseholdService`) that encapsulate Supabase authentication, Fastify API communication, IndexedDB-backed offline mutations, and centralized FIFO feedback toasts; and (2) **Adaptive MD3 Shell** (`ShellComponent`, `TopBarComponent`, `HouseholdSwitcherSheet`, and `OfflineStatusSheet`) that dynamically adapts between a mobile 5-destination bottom Navigation Bar and an 80px desktop Navigation Rail using Angular CDK's `BreakpointObserver`.

All implementation strictly observes the locked decisions from `23-CONTEXT.md`. The design eliminates all bespoke styling: layout is accomplished via Angular CDK primitives and `@angular/material` structural containers, while active states, badges, and surface elevations rely exclusively on Material 3 system tokens (`--mat-sys-secondary-container`, `--mat-sys-surface-container`, `--mat-sys-outline-variant`). Authentication integrates with Supabase via full offline session trust (D-23) ensuring instant PWA shell hydration from localStorage, guarded by functional `canActivate` route guards (D-22), and backed by a comprehensive cache purge routine on sign-out (D-24).

**Primary recommendation:** Build and unit test the singleton core services and route guard first, followed by the responsive shell components, using CDK `BreakpointObserver` converted to Angular Signals to control layout branching without CSS media query hacks.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| **Responsive Breakpoint Observation** | Shell (`BreakpointObserver`) | Browser Viewport | Viewport width is measured via CDK `BreakpointObserver` and exposed as an Angular Signal (`isMobile`) to conditionally toggle navigation templates. |
| **Navigation Chrome (Rail & Bottom Bar)** | Browser / Shell Component | Angular Router | Manages visual navigation destinations, active indicator pills, ripple feedback, and router navigation linking with scroll-to-top reset. |
| **Top App Bar Chrome & Single-`<h1>`** | Shell (`TopBarComponent`) | Router State | Enforces strict accessibility heading level (`<h1>` in TopBar, `<h2>` in content views) and displays active household and status chips. |
| **Authentication & Session Lifecycle** | Core Service (`AuthService`) | Supabase GoTrue | Manages session state signals, sign-in/sign-up/magic-link calls, local offline session trust, and cache wipe on logout. |
| **Route Protection & Redirection** | Core Routing (`authGuard`) | Angular Router | Evaluates session state; permits authenticated visits and cleanly redirects unauthenticated visits to `/auth`. |
| **API Client & Problem Details** | Core Service (`ApiClientService`) | Fastify API | Handles typed HTTP requests, automatic Authorization header injection, 401 token refresh retry, and RFC 7807 error parsing. |
| **Offline Mutation & Sync Tracking** | Core Service (`OfflineQueueService`) | TanStack Query | Observes network status and TanStack mutation cache, coordinates queue playback, and triggers TopBar status transitions. |
| **Notification Queue & Feedback** | Core Service (`SnackbarService`) | Angular Material (`MatSnackBar`) | Enforces single-slot FIFO queue, prioritized indefinite hold for Undo actions, and 4000ms transient toast duration. |
| **Household Context & Partitioning** | Core Service (`ActiveHouseholdService`) | LocalStorage / IDB | Tracks selected household and purges household-scoped query cache on switch to guarantee strict data isolation. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@angular/core` | `^19.2.0` | Application framework & Signals | Modern Angular standalone architecture with native reactive Signals (`signal`, `computed`, `effect`). |
| `@angular/cdk` | `^19.2.0` | Breakpoint observation & scrolling | Official CDK utilities (`BreakpointObserver`, `ScrollDispatcher`) providing robust layout and scroll hooks without CSS hacks. |
| `@angular/material` | `^19.2.0` | Material Design 3 UI components | Official Google MD3 components (`mat-toolbar`, `mat-button`, `mat-icon`, `mat-menu`, `mat-bottom-sheet`, `mat-snack-bar`, `mat-badge`, `mat-progress-spinner`, `mat-divider`). |
| `@angular/router` | `^19.2.0` | Client-side routing & navigation | Standalone routing with functional `canActivate` guards and component input binding. |
| `@tanstack/angular-query` | `^5.60.0` | Server state & mutation cache | Handles query cache persistence, offline mutation pause/retry, and background revalidation. |
| `@supabase/supabase-js` | `2.116.0` | GoTrue authentication client | Manages session tokens, magic link OTP, password auth, and token refresh. |
| `idb-keyval` | `6.2.2` | IndexedDB persistent storage | Lightweight IndexedDB key-value store used for query cache and offline state storage. |
| `zod` | `4.6.6` | Runtime schema validation | Validates API request/response payloads and problem details. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@testing-library/angular` | `17.4.0` | Component DOM testing | Harness for testing Angular component rendering and user interactions in Vitest. |
| `vitest` | `5.0.1` | Unit test execution | Fast Vite-native test runner configured with `@analogjs/vitest-angular` and jsdom. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom CSS media queries | CDK `BreakpointObserver` | CSS media queries hide/show elements via `display: none`, keeping redundant DOM trees alive. CDK `BreakpointObserver` cleanly unmounts irrelevant navigation trees in Angular templates. |
| Custom toast component | `@angular/material/snack-bar` | Custom toast creates styling drift and accessibility hurdles. `MatSnackBar` provides out-of-the-box ARIA live regions and MD3 surface styling. |
| Blocking session network check | Offline session trust (D-23) | Blocking network check breaks offline PWA startup. Trusting the cached session allows instantaneous startup even in airplane mode. |

**Installation:**
No new external packages are required. All necessary dependencies are already declared in `apps/web/package.json` [VERIFIED: apps/web/package.json:14-36].

**Version verification:**
- `@angular/material`: `^19.2.0` [VERIFIED: apps/web/package.json:20]
- `@angular/cdk`: `^19.2.0` [VERIFIED: apps/web/package.json:16]
- `@supabase/supabase-js`: `2.116.0` [VERIFIED: apps/web/package.json:27]
- `@tanstack/angular-query`: `^5.60.0` (`@tanstack/angular-query-experimental`) [VERIFIED: apps/web/package.json:28]
- `idb-keyval`: `6.2.2` [VERIFIED: apps/web/package.json:32]

## Package Legitimacy Audit

> All packages utilized in Phase 23 are existing, vetted workspace dependencies installed in Phase 22. Zero new external packages are introduced in this phase.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@angular/material` | npm | 8 yrs | ~3.8M/wk | github.com/angular/components | [OK] | Existing / Approved |
| `@angular/cdk` | npm | 8 yrs | ~4.5M/wk | github.com/angular/components | [OK] | Existing / Approved |
| `@supabase/supabase-js` | npm | 4 yrs | ~1.4M/wk | github.com/supabase/supabase-js | [OK] | Existing / Approved |
| `@tanstack/angular-query` | npm | 1 yr | ~85k/wk | github.com/TanStack/query | [OK] | Existing / Approved |
| `idb-keyval` | npm | 8 yrs | ~2.5M/wk | github.com/jakearchibald/idb-keyval | [OK] | Existing / Approved |

**Packages removed due to [SLOP] verdict:** none  
**Packages flagged as suspicious [SUS]:** none  

## Architecture Patterns

### System Architecture Diagram

```
                 ┌──────────────────────────────────────────────────────────┐
                 │                       AppComponent                       │
                 │   (Session Boot Splash D-21 / Auth Routing Gate D-22)   │
                 └─────────────────────────────┬────────────────────────────┘
                                               │
                                 ┌─────────────┴─────────────┐
                                 │                           │
                        [Unauthenticated]             [Authenticated]
                                 │                           │
                                 ▼                           ▼
                           /auth route                ShellComponent
                        (AuthComponent)       (Adaptive MD3 Scaffold D-01/17)
                                                             │
                  ┌──────────────────────────────────────────┴──────────────────────────┐
                  │                                                                     │
           [Viewport <600px]                                                    [Viewport >=600px]
                  │                                                                     │
                  ▼                                                                     ▼
         Mobile Layout Shell                                                  Desktop Layout Shell
 ┌───────────────────────────────────┐                                ┌───────────────────────────────────┐
 │ TopBarComponent (D-09/10/11)      │                                │ NavigationRail (80px, D-17/18/19) │
 │  - Single <h1> Title              │                                │  - Vertical Destination Stack    │
 │  - Household Chip -> BottomSheet  │                                │  - Settings destination pinned   │
 │  - Settings Action Button (D-01)  │                                │  - Outline-variant 1px Divider   │
 │  - Offline Status Pill (D-13)     │                                ├───────────────────────────────────┤
 ├───────────────────────────────────┤                                │ TopBarComponent (D-09/10/11)      │
 │ Main Canvas Outlet                │                                │  - Single <h1> Title              │
 │  - Elevated FAB clearance (D-12)  │                                │  - Household Chip -> MatMenu      │
 ├───────────────────────────────────┤                                │  - Screen Action Icons only       │
 │ Bottom Navigation Bar (D-01/04/05)│                                ├───────────────────────────────────┤
 │  - 5 destinations (Dash/List/...) │                                │ Centered Main Canvas (D-20)       │
 │  - Active Indicator Pill (D-04)   │                                │  - max-width: 1200px, 24px pad    │
 │  - Badges on Lists/Hub (D-07)     │                                │  - Scroll reset (0,0) (D-06)      │
 └───────────────────────────────────┘                                └───────────────────────────────────┘
                  │                                                                     │
                  └──────────────────────────────────┬──────────────────────────────────┘
                                                     │
                                                     ▼
                                      ┌─────────────────────────────┐
                                      │    Singleton Core Tier      │
                                      │  - AuthService (D-23/24)    │
                                      │  - ApiClientService         │
                                      │  - OfflineQueueService(D-15)│
                                      │  - SnackbarService (D-16)   │
                                      │  - ActiveHouseholdService   │
                                      └─────────────────────────────┘
```

### Recommended Project Structure

```
apps/web/src/app/
├── app.component.ts                # Root component (hosts boot splash D-21 & router-outlet)
├── app.config.ts                   # Global providers (TanStack Query, Router, MatIconRegistry)
├── app.routes.ts                   # Root routes with authGuard protection
│
├── core/                           # Singleton services & utilities
│   ├── api/
│   │   ├── api-client.service.ts   # Fastify API client with token refresh & problem parsing
│   │   └── api-client.service.spec.ts
│   ├── auth/
│   │   ├── auth.service.ts         # Supabase auth wrapper with Signals, offline trust, deep purge
│   │   ├── auth.service.spec.ts
│   │   ├── auth.guard.ts           # Functional canActivate route guard (D-22)
│   │   └── auth.guard.spec.ts
│   ├── feedback/
│   │   ├── snackbar.service.ts     # Single-slot FIFO toast queue with Undo support (D-16, NAV-03)
│   │   └── snackbar.service.spec.ts
│   ├── household/
│   │   ├── active-household.service.ts # Active household signal & query cache eviction on switch
│   │   └── active-household.service.spec.ts
│   ├── icons/
│   │   ├── icon-registry.ts        # MatIconRegistry inline SVG bootstrap
│   │   └── icons.ts                # In-memory Material Symbols Rounded dictionary
│   └── offline/
│       ├── offline-queue.service.ts# Connection monitor, pending mutation count, sync transition (D-15)
│       ├── offline-queue.service.spec.ts
│       └── query-persister.ts      # idb-keyval persister and TanStack query options
│
├── shell/                          # Adaptive MD3 layout shell
│   ├── shell.component.ts          # CDK BreakpointObserver layout switcher (NAV-01)
│   ├── shell.component.html
│   ├── shell.component.scss
│   ├── shell.component.spec.ts
│   │
│   ├── top-bar/
│   │   ├── top-bar.component.ts    # Fixed/scroll-elevated mat-toolbar with single-h1 (NAV-02)
│   │   ├── top-bar.component.html
│   │   ├── top-bar.component.scss
│   │   ├── top-bar.component.spec.ts
│   │   ├── household-switcher-sheet.component.ts # Mobile bottom sheet for household (D-03)
│   │   └── offline-status-sheet.component.ts     # Offline queue summary detail sheet (D-14)
│   │
│   └── navigation/
│       └── nav-destinations.ts     # Shared destination metadata (route, label, icons, badge key)
│
└── features/                       # Feature screens (placeholders for Phase 24+)
    ├── auth/
    │   └── auth.component.ts       # Auth entry placeholder
    ├── dashboard/
    │   └── dashboard.component.ts  # Dashboard placeholder
    └── hub/
        └── hub.component.ts        # 5th navigation pillar card grid (D-08)
```

### Pattern 1: CDK BreakpointObserver Adaptive Shell with Angular Signals
**What:** Observe the MD3 compact breakpoint `(max-width: 599.98px)` and expose it as a reactive Angular Signal (`isMobile`). In the template, use Angular modern control flow (`@if (isMobile())`) to switch between the mobile bottom Navigation Bar and the desktop compact Navigation Rail.  
**When to use:** In `ShellComponent` to guarantee that only the viewport-appropriate navigation DOM tree is rendered.  
**Example:**
```typescript
// Source: Angular CDK Official Documentation & Phase 18 standard
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

export const COMPACT_BREAKPOINT = '(max-width: 599.98px)';

@Component({
  selector: 'app-shell',
  standalone: true,
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.breakpointObserver.observe(COMPACT_BREAKPOINT).pipe(map((result) => result.matches)),
    { initialValue: false }
  );
}
```

### Pattern 2: Single-Slot Persistent FIFO Notification Queue (MatSnackBar)
**What:** Manage all application toasts via a singleton `SnackbarService`. Non-action notifications display sequentially for 4000ms. Action notifications (such as Undo on item deletion/checkoff) and error toasts preempt transient toasts and remain visible indefinitely until acted upon or dismissed.  
**When to use:** Whenever emitting toasts from user actions, mutations, or network errors.  
**Example:**
```typescript
// Source: MatSnackBar Official Docs & 23-CONTEXT.md D-16
@Injectable({ providedIn: 'root' })
export class SnackbarService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly queue: SnackbarRequest[] = [];
  private isShowing = false;

  show(message: string, duration = 4000): void {
    this.enqueue({ message, duration, isAction: false });
  }

  showUndo(message: string, onUndo: () => void): void {
    // Action toasts take precedence (D-16)
    this.enqueue({ message, actionLabel: 'Undo', onAction: onUndo, duration: 0, isAction: true }, true);
  }

  private enqueue(req: SnackbarRequest, priority = false): void {
    if (priority) {
      this.queue.unshift(req);
    } else {
      this.queue.push(req);
    }
    this.processQueue();
  }

  private processQueue(): void {
    if (this.isShowing || this.queue.length === 0) return;
    const current = this.queue.shift()!;
    this.isShowing = true;

    const ref = this.snackBar.open(current.message, current.actionLabel, {
      duration: current.duration,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });

    ref.onAction().subscribe(() => current.onAction?.());
    ref.afterDismissed().subscribe(() => {
      this.isShowing = false;
      this.processQueue();
    });
  }
}
```

### Pattern 3: Real-Time Offline Status & Seamless Sync Transition
**What:** Monitor `navigator.onLine` and TanStack Query's mutation cache. When returning online and the pending mutation count drops to zero, set the status to `'synced'` for exactly 3000ms (`check_circle` icon) before fading out.  
**When to use:** In `OfflineQueueService` and `TopBarComponent` to implement D-13, D-14, and D-15.  
**Example:**
```typescript
// Source: 23-CONTEXT.md D-15
@Injectable({ providedIn: 'root' })
export class OfflineQueueService {
  private readonly queryClient = inject(QueryClient);
  readonly isOnline = signal<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  readonly syncStatus = signal<'idle' | 'offline' | 'syncing' | 'synced'>('idle');

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkChange(true));
      window.addEventListener('offline', () => this.handleNetworkChange(false));
    }
  }

  private handleNetworkChange(online: boolean): void {
    this.isOnline.set(online);
    if (!online) {
      this.syncStatus.set('offline');
    } else {
      this.syncStatus.set('syncing');
      this.queryClient.resumePausedMutations().then(() => {
        // D-15: Gentle sync transition (3 seconds)
        this.syncStatus.set('synced');
        setTimeout(() => {
          if (this.syncStatus() === 'synced') {
            this.syncStatus.set('idle');
          }
        }, 3000);
      });
    }
  }
}
```

### Pattern 4: Router Dynamic Single-`<h1>` Chrome Synchronization
**What:** Derive the active screen title dynamically from route data in `TopBarComponent`, updating a single `<h1>` tag in the top bar and ensuring inner route templates strictly demote headings to `<h2>` or lower.  
**When to use:** Top App Bar header rendering across all route navigations (D-10, NAV-02).  

### Anti-Patterns to Avoid
- **Writing custom CSS media queries for layout:** Do not use `@media (max-width: 600px)` in `.scss` files to swap display modes. Use CDK `BreakpointObserver` with Angular Signals and `@if` template control flow.
- **Using `::ng-deep` for Material 3 customization:** Violates Angular component encapsulation and breaks design tokens. Use M3 CSS custom properties (`--mat-sys-*`) and component token overrides in `theme.scss`.
- **Blocking initial shell render on network auth:** Do not make blocking network requests before displaying the shell (D-23). Read the cached Supabase token synchronously/locally; allow instant offline startup.
- **Multiple simultaneous snackbars:** Do not call `matSnackBar.open()` arbitrarily across services without queue coordination. All notifications must flow through the singleton `SnackbarService` to preserve FIFO ordering and action retention (D-16).
- **Multiple `<h1>` tags on a page:** Do not place `<h1>` in child views. The single `<h1>` strictly lives in `TopBarComponent`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Breakpoint detection | Custom `window.innerWidth` resize event listeners | `@angular/cdk/layout` `BreakpointObserver` | Handles debounce, subpixel boundaries, and zone-aware Angular change detection. |
| Toast notification queue | Custom floating HTML alert container | `@angular/material/snack-bar` + `SnackbarService` | Built-in ARIA live-region accessibility, theme token integration, and entrance/exit animations. |
| Scroll observation | Ad-hoc window `onscroll` handlers | `@angular/cdk/scrolling` `ScrollDispatcher` | Provides optimized microtask-throttled scroll streams without layout thrashing. |
| Household query eviction | Manual cache key iteration | `QueryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE })` | Centralized atomic cache invalidation preventing cross-household data leakage [VERIFIED: apps/web/src/lib/api/keys.ts:6]. |
| Token refresh & 401 retry | Ad-hoc fetch retry loops | `ApiClientService` / `createApiClient` | Handles single token refresh, concurrency protection, and automatic session logout on hard failure. |

## Runtime State Inventory

> Note: Phase 23 builds new core Angular services and shell components, replacing legacy wrappers.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | `localStorage['hestia-theme']` [VERIFIED: apps/web/src/app/core/theme/theme.service.ts:9] | None — preserved for theme preference. |
| Stored data | `localStorage['sb-...-auth-token']` | Preserved — Supabase auth client reads this for offline session trust (D-23). |
| Stored data | IndexedDB `hestia-query-cache` via `idb-keyval` [VERIFIED: apps/web/src/app/core/offline/query-persister.ts:26] | Preserved — Hydrated by `QueryPersister`. Deep purged on logout (D-24). |
| Live service config | None — API and GoTrue endpoints remain identical (`/api`, `/auth/v1`). | None. |
| OS-registered state | None. | None. |
| Secrets/env vars | `HESTIA_PUBLIC_MAGIC_LINK_ENABLED`, `HESTIA_PUBLIC_SUPABASE_ANON_KEY`, `HESTIA_PUBLIC_VAPID_KEY` [VERIFIED: packages/shared/src/config/client.ts:25-27] | Preserved — Passed into client config parser. |
| Build artifacts | `apps/web/dist` | Standard build rebuilds cleanly. |

## Common Pitfalls

### Pitfall 1: Visual Regression without User Confirmation
**What goes wrong:** Committing shell layouts or navigation visuals without user review violates D-00.  
**Why it happens:** Skipping checkpoint steps during execution.  
**How to avoid:** The planner must include a mandatory `checkpoint:human-verify` task prior to finalizing shell and visual assets.

### Pitfall 2: Double `<h1>` Accessibility Violation
**What goes wrong:** Screen readers announce multiple level-1 headings or Lighthouse accessibility score drops.  
**Why it happens:** Child screen components include `<h1>` headings while `TopBarComponent` also renders an `<h1>` (D-10).  
**How to avoid:** Demote all headings in child screen components (`HubComponent`, `DashboardComponent`, etc.) to `<h2>` or lower. Enforce this in unit tests.

### Pitfall 3: Stale Household Cache Leaks
**What goes wrong:** Switching households displays data from the previous household.  
**Why it happens:** Not clearing the TanStack query cache upon switching.  
**How to avoid:** `ActiveHouseholdService.switchHousehold()` must immediately invoke `queryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE })` before setting the new household ID [VERIFIED: apps/web/src/lib/api/keys.ts:6].

### Pitfall 4: Offline Reconnect Mutation Flood
**What goes wrong:** Reconnecting triggers thousands of concurrent retries, choking the network or API.  
**Why it happens:** Mutating without bounded retry limits or queue scopes.  
**How to avoid:** `write-queue.ts` bounds mutation retries with `failureCount < 3` and processes list writes sequentially via `listWriteScope` [VERIFIED: apps/web/src/lib/offline/write-queue.ts:38, 112].

## Code Examples

### 1. Supabase Auth Service (`AuthService`)
```typescript
// apps/web/src/app/core/auth/auth.service.ts
import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query';
import { del } from 'idb-keyval';
import { loadSupabaseClient, createAuthClient, type AuthClient, type AuthState } from '../../../lib/auth/auth-client';
import { parseClientConfig } from '@hestia/shared';
import { PERSIST_KEY } from '../offline/query-persister';
import { SnackbarService } from '../feedback/snackbar.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly queryClient = inject(QueryClient);
  private readonly snackbar = inject(SnackbarService);

  private readonly _state = signal<AuthState>({ status: 'loading', userId: null });
  readonly state = this._state.asReadonly();
  readonly status = computed(() => this._state().status);
  readonly userId = computed(() => this._state().userId);
  readonly isAuthenticated = computed(() => this.status() === 'signed-in');
  readonly isInitialized = computed(() => this.status() !== 'loading');

  private client: AuthClient | null = null;

  constructor() {
    this.init();
  }

  private async init(): Promise<void> {
    const config = parseClientConfig(import.meta.env);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const supabasePromise = loadSupabaseClient(origin, config.supabaseAnonKey);
    this.client = createAuthClient(supabasePromise);

    this.client.subscribe((next) => {
      this._state.set(next);
    });

    // D-23: Instant offline session check
    this._state.set(this.client.getState());
  }

  async purgeAndSignOut(): Promise<void> {
    // D-24: Deep cache purge & redirect
    this.queryClient.clear();
    await del(PERSIST_KEY);
    await this.client?.signOut();
    this._state.set({ status: 'signed-out', userId: null });
    this.snackbar.show('Signed out successfully.');
    await this.router.navigate(['/auth']);
  }
}
```

### 2. Functional Auth Route Guard (`authGuard`)
```typescript
// apps/web/src/app/core/auth/auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }

  // D-22: Direct redirect to /auth
  return router.createUrlTree(['/auth']);
};
```

### 3. TopBar Component (`TopBarComponent`)
```typescript
// apps/web/src/app/shell/top-bar/top-bar.component.ts
import { Component, ChangeDetectionStrategy, inject, input, output, signal } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { RouterLink } from '@angular/router';
import { HouseholdSwitcherSheetComponent } from './household-switcher-sheet.component';
import { OfflineStatusSheetComponent } from './offline-status-sheet.component';
import { OfflineQueueService } from '../../core/offline/offline-queue.service';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, RouterLink],
  templateUrl: './top-bar.component.html',
  styleUrls: ['./top-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBarComponent {
  private readonly bottomSheet = inject(MatBottomSheet);
  readonly offlineQueue = inject(OfflineQueueService);

  readonly title = input.required<string>();
  readonly householdName = input.required<string>();
  readonly isMobile = input.required<boolean>();
  readonly isElevated = input<boolean>(false);

  openHouseholdSwitcher(): void {
    if (this.isMobile()) {
      // D-03: Mobile bottom sheet
      this.bottomSheet.open(HouseholdSwitcherSheetComponent);
    }
  }

  openStatusSheet(): void {
    // D-14: Offline queue summary sheet
    this.bottomSheet.open(OfflineStatusSheetComponent);
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `@material/web` React adapters (`components/md/`) | Native `@angular/material` 19 components | Phase 22 (v3.1) | Eliminates Lit/React wrappers and bespoke CSS; uses pure Angular standalone components and M3 tokens. |
| Media queries in CSS (`@media (max-width: 600px)`) | CDK `BreakpointObserver` + Angular Signals | Angular 19 / Phase 23 | Eliminates hidden DOM nodes; provides clean reactive template switching (`@if (isMobile())`). |
| RxJS subscription loops in templates | Native Angular Signals (`computed()`, `toSignal()`) | Angular 19 / Phase 22 | Fine-grained reactivity, simplified change detection (`OnPush`), zero template subscription leaks. |
| Intrusive top offline banner | Non-intrusive TopBar status chip (D-13) | Phase 23 (D-13) | Reclaims 100% of vertical content canvas height while preserving clear status indication. |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | TanStack Angular Query mutation defaults work identically to React Query for paused mutations | Architecture Patterns | Low — `@tanstack/angular-query` uses identical `@tanstack/query-core` mutation cache and queue semantics. |
| A2 | Supabase GoTrue token storage in localStorage survives PWA restart in offline mode | Architecture Patterns | Low — Standard browser behavior verified in Phase 17-21 E2E tests. |

## Open Questions (RESOLVED)

1. **How should Route Titles be synchronously resolved?**
   - RESOLVED: `ShellComponent` listens to `NavigationEnd` events and updates a shared `pageTitle = signal('Dashboard')` signal read by `TopBarComponent` per D-10.
   - What we know: Routes declare `data: { title: 'Dashboard' }` in `app.routes.ts`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Build & testing | ✓ | 24+ | — |
| pnpm | Package management | ✓ | 10.34.5 | — |
| Angular CLI / Build | Compilation | ✓ | 19.2.0 | — |
| Vitest | Test execution | ✓ | 5.0.1 | — |

**Missing dependencies:** None.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.1 (`@analogjs/vitest-angular` 1.13.0) |
| Config file | `apps/web/vite.config.ts` [VERIFIED: apps/web/vite.config.ts:1-38] |
| Quick run command | `pnpm --filter @hestia/web test` |
| Full suite command | `pnpm --filter @hestia/web test:coverage` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| **NAV-01** | Adaptive layout: bottom bar on mobile (<600px), rail on desktop (>=600px) | unit | `pnpm --filter @hestia/web test src/app/shell/shell.component.spec.ts` | ❌ Wave 0 Gap |
| **NAV-02** | Top App Bar single-`<h1>`, active household name, action icons, switcher menu | unit | `pnpm --filter @hestia/web test src/app/shell/top-bar/top-bar.component.spec.ts` | ❌ Wave 0 Gap |
| **NAV-03** | Single-slot persistent feedback notifications via `MatSnackBar` with Undo action | unit | `pnpm --filter @hestia/web test src/app/core/feedback/snackbar.service.spec.ts` | ❌ Wave 0 Gap |
| **NAV-04** | Non-intrusive offline status banner/indicator and sync transition | unit | `pnpm --filter @hestia/web test src/app/core/offline/offline-queue.service.spec.ts` | ❌ Wave 0 Gap |
| **AUTH** | Supabase auth service, local session trust (D-23), and deep cache purge (D-24) | unit | `pnpm --filter @hestia/web test src/app/core/auth/auth.service.spec.ts` | ❌ Wave 0 Gap |
| **GUARD** | Functional `canActivate` auth route guard redirecting to `/auth` (D-22) | unit | `pnpm --filter @hestia/web test src/app/core/auth/auth.guard.spec.ts` | ❌ Wave 0 Gap |

### Sampling Rate
- **Per task commit:** `pnpm --filter @hestia/web test`
- **Per wave merge:** `pnpm --filter @hestia/web test:coverage`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `apps/web/src/app/core/auth/auth.service.spec.ts` — covers AuthService, session trust (D-23), and purge (D-24)
- [ ] `apps/web/src/app/core/auth/auth.guard.spec.ts` — covers authGuard redirection (D-22)
- [ ] `apps/web/src/app/core/feedback/snackbar.service.spec.ts` — covers NAV-03 and single-slot FIFO queue (D-16)
- [ ] `apps/web/src/app/core/offline/offline-queue.service.spec.ts` — covers NAV-04, sync transition (D-15), and connectivity signals
- [ ] `apps/web/src/app/shell/shell.component.spec.ts` — covers NAV-01 adaptive layout and breakpoint transitions
- [ ] `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts` — covers NAV-02 single-`<h1>` and household switcher

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| **V2 Authentication** | Yes | Supabase GoTrue authentication, passwordless magic links, session persistence in local storage, offline session trust without network verification (D-23), deep cache purge on sign-out (D-24). |
| **V3 Session Management** | Yes | 401 automatic token refresh with single-retry; local scope termination on invalidation (`{ scope: 'local' }`) [VERIFIED: apps/web/src/lib/auth/auth-client.ts:123]. |
| **V4 Access Control** | Yes | Tenant isolation via PostgreSQL RLS on `household_id`; functional `authGuard` on client routes; query cache eviction on household switch (`HOUSEHOLD_SCOPE`) [VERIFIED: apps/web/src/lib/api/keys.ts:6]. |
| **V5 Input Validation** | Yes | Zod schema validation for all API requests and RFC 7807 problem details parsing [VERIFIED: apps/web/src/lib/api/problem.ts:22-25]. |
| **V6 Cryptography** | Yes | Browser native Web Crypto API and GoTrue cryptographic token signing. Zero hand-rolled crypto. |

### Known Threat Patterns for Angular 19 / Supabase

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Unauthenticated client route access | Spoofing | `authGuard` functional route guard redirecting unauthenticated users to `/auth` (D-22). |
| Cross-household data leakage | Information Disclosure | `ActiveHouseholdService` wipes `HOUSEHOLD_SCOPE` queries upon switching households. |
| Cached data surviving session sign-out | Information Disclosure | D-24 deep cache purge (`queryClient.clear()`, `del(PERSIST_KEY)`, session reset). |
| Infinite offline mutation retry storm | Denial of Service | Bounded retries (`failureCount < 3`, `retryQueuedWrite`) and queue serialization (`listWriteScope`). |

## Sources

### Primary (HIGH confidence)
- `apps/web/package.json` [VERIFIED: apps/web/package.json:14-36] — Installed Angular 19 & Material dependencies.
- `apps/web/src/styles/theme.scss` [VERIFIED: apps/web/src/styles/theme.scss:1-84] — Warm Terracotta M3 design tokens and component overrides.
- `apps/web/src/lib/auth/auth-client.ts` [VERIFIED: apps/web/src/lib/auth/auth-client.ts:1-182] — Supabase auth client, token refresh, and sign-out mechanics.
- `apps/web/src/lib/api/client.ts` [VERIFIED: apps/web/src/lib/api/client.ts:1-95] — Fastify API client and 401 retry loop.
- `apps/web/src/lib/offline/write-queue.ts` [VERIFIED: apps/web/src/lib/offline/write-queue.ts:1-198] — Offline mutation defaults and notice pub/sub.
- `apps/web/src/app/core/offline/query-persister.ts` [VERIFIED: apps/web/src/app/core/offline/query-persister.ts:26-34] — IDB cache persistence options.
- `apps/web/src/app/core/icons/icons.ts` [VERIFIED: apps/web/src/app/core/icons/icons.ts:5-94] — Material Symbols Rounded in-memory SVG dictionary.
- `.planning/phases/23-core-services-auth-adaptive-shell/23-CONTEXT.md` [VERIFIED: 23-CONTEXT.md:16-56] — User decisions D-00 through D-24.

### Secondary (MEDIUM confidence)
- Angular Material Official Documentation (v19) — CDK `BreakpointObserver`, `mat-toolbar`, `mat-sidenav`, `mat-menu`, `mat-bottom-sheet`, `mat-snack-bar`.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Verified directly against `package.json` and existing codebase assets.
- Architecture: HIGH — Directly grounded in user decisions D-00 to D-24 and established Angular 19 / CDK patterns.
- Pitfalls & Security: HIGH — Grounded in tenant isolation, offline session trust, and cache wipe requirements.

**Research date:** 2026-11-24  
**Valid until:** 2026-12-24 (stable Angular 19 release)
```

---

### Confidence Assessment
| Area | Level | Reason |
|------|-------|--------|
| Standard Stack | HIGH | All required packages (@angular/material, @angular/cdk, @supabase/supabase-js, @tanstack/angular-query, idb-keyval) already installed and verified in repo. |
| Architecture | HIGH | Detailed mappings for all 25 user decisions (D-00 through D-24), CDK BreakpointObserver layout, TopBar chrome, and single-slot FIFO snackbar queue. |
| Pitfalls | HIGH | Specific mitigations documented for double-`<h1>`, cross-household cache leaks, visual confirmation gating, and offline retry storms. |

### Open Questions
None — all requirements and implementation details are resolved.

### Ready for Planning
Research complete. The orchestrator can write `.planning/phases/23-core-services-auth-adaptive-shell/23-RESEARCH.md` from the text above and proceed with `/gsd-plan-phase