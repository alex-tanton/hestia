# Architecture Research — Milestone v3.1 (Angular Material 3 UI)

**Domain:** Household Management PWA (Single Household)  
**Researched:** 2026-11-23  
**Confidence:** HIGH  

## Architectural Principles

1. **Strict Material Design 3 via Angular Material**: Every visual element derives from `@angular/material` components or `@angular/cdk` directives.
2. **Zero Bespoke CSS & HTML Layout Hacks**: No custom stylesheets. Layout is structured using Angular Material containers (`mat-sidenav-container`, `mat-card`, `mat-list`, `mat-toolbar`) and Angular CDK layout primitives.
3. **Reactive State via Angular Signals**: UI reactive state, forms, and queries leverage Angular 19 Signals (`signal()`, `computed()`, `effect()`) and `@tanstack/angular-query-experimental`.
4. **Offline-First PWA Integrity**: Existing IndexedDB persistence (`idb-keyval`), Service Worker caching, and mutation queues integrate cleanly with Angular services.

---

## Component & Application Structure

```
apps/web/
├── src/
│   ├── app/
│   │   ├── app.config.ts           # Global providers (TanStack Query, Router, MatIconRegistry)
│   │   ├── app.routes.ts           # Standalone route declarations
│   │   ├── app.component.ts        # Root component hosting Shell
│   │   │
│   │   ├── shell/                  # MD3 Adaptive Shell
│   │   │   ├── shell.component.ts  # mat-sidenav-container, responsive navigation rail / bottom bar
│   │   │   ├── top-bar.component.ts# mat-toolbar with single-h1 hierarchy & household menu
│   │   │   └── snackbar.service.ts # Single-slot persistent FIFO snackbar service
│   │   │
│   │   ├── features/               # Domain feature modules (standalone components)
│   │   │   ├── auth/               # SignIn, SignUp, MagicLink screens
│   │   │   ├── dashboard/          # Summary cards, quick action FAB
│   │   │   ├── lists/              # Shopping lists, item sheet, barcode scanner dialog
│   │   │   ├── deals/              # Store flyers, deal cards, category filters
│   │   │   ├── meals/              # Week planner board, recipe library, placement sheet
│   │   │   ├── bills/              # Due bills, payment history, recurrence editor
│   │   │   ├── chores/             # Chore list, rotation reordering, errand cards
│   │   │   └── settings/           # Push settings, household members, danger zone
│   │   │
│   │   └── core/                   # Core Angular services & data layer
│   │       ├── api/                # Fastify API client service & hooks
│   │       ├── auth/               # Supabase auth state & session service
│   │       ├── offline/            # IndexedDB cache persister & write queue
│   │       ├── push/               # Web Push VAPID registration service
│   │       └── icons/              # Inline SVG Material Symbols registry
│   │
│   ├── styles/
│   │   └── theme.scss              # mat.theme M3 color, typography, and density config
│   ├── index.html
│   └── main.ts
```

---

## Data Flow & State Management

```
┌────────────────────────────────────────────────────────┐
│                   Angular Templates                    │
│   @if, @for, Signals (query.data(), query.isPending()) │
└───────────────────────────▲────────────────────────────┘
                            │
┌───────────────────────────┴────────────────────────────┐
│      TanStack Angular Query (injectQuery/Mutation)     │
│   Automatic background refetching, deduplication, sync │
└───────────────────────────▲────────────────────────────┘
                            │
┌───────────────────────────┴────────────────────────────┐
│                Offline Persistence Layer               │
│    idb-keyval (offline cache & queued mutations)       │
└───────────────────────────▲────────────────────────────┘
                            │
┌───────────────────────────┴────────────────────────────┐
│               Hestia API & Supabase Client             │
│        Fastify API Service & Supabase Auth/Realtime    │
└────────────────────────────────────────────────────────┘
```

---

## Responsive Layout Strategy (CDK BreakpointObserver)

Instead of hand-coding media queries in CSS files:
1. `BreakpointObserver` from `@angular/cdk/layout` observes standard MD3 window size classes:
   - **Compact** (`<600px`): Handset layout.
     - Navigation: Bottom bar / `mat-toolbar` with navigation buttons.
     - Item editing: `MatBottomSheet` (anchored to bottom for thumb ergonomics).
     - Dialogs: Fullscreen or high-width modals.
   - **Medium / Expanded** (`>=600px`): Tablet & Desktop layout.
     - Navigation: Permanent or collapsible `mat-sidenav` rail.
     - Item editing: Centered `MatDialog`.
     - Layout: Multi-column grid/cards using CDK layout containers.
2. Angular Signals track the active breakpoint state (`isMobile = toSignal(breakpointObserver.observe(...))`), cleanly toggling component structural layout in templates without CSS hacks.
