# Pitfalls Research — Milestone v3.1 (Angular Material 3 UI)

**Domain:** Household Management PWA (Single Household)  
**Researched:** 2026-11-23  
**Confidence:** HIGH  

## Critical Pitfalls & Mitigation Strategies

### Pitfall 1: Leaking Bespoke CSS via `::ng-deep` or Ad-Hoc Style Rules
- **Problem**: When a component doesn't look quite right, developers often resort to adding custom `.css` rules or using `::ng-deep` to force overrides on Angular Material internals. This destroys design consistency, violates the user's explicit directive ("no custom CSS styles"), and breaks across library updates.
- **Warning Signs**: Component `.scss` files growing with complex selectors, `!important` tags, or `::ng-deep`.
- **Prevention Strategy**:
  1. Rely 100% on Angular Material 3 design tokens (`--mat-sys-surface`, `--mat-sys-primary`, etc.) and component token override mixins (`@include mat.button-overrides(...)`) in the global `theme.scss`.
  2. If a layout needs spacing, use standard CDK layout primitives, `mat-divider`, or theme density settings (`density: 0` or `-1`).
  3. Enforce a zero-bespoke-CSS policy: component stylesheets should remain empty or strictly bound to token variables.

---

### Pitfall 2: Re-Introducing Custom HTML Layout Wrappers
- **Problem**: Attempting to mimic custom card headers, complex multi-layer badges, or custom modal frames using nested `<div>` tags instead of using the official Material component composition.
- **Warning Signs**: Deeply nested `<div>` trees with arbitrary class names (`.meal-card-content-inner-row`).
- **Prevention Strategy**:
  - Always use standard Angular Material container tags: `<mat-card>`, `<mat-card-header>`, `<mat-card-title>`, `<mat-card-content>`, `<mat-card-actions>`, `<mat-list>`, `<mat-list-item>`, `<mat-chip-set>`, `<mat-chip>`.
  - Use CDK flex directives or CSS grid via standard token variables rather than inventing ad-hoc layout classes.

---

### Pitfall 3: Inconsistent Responsive Behavior Between Mobile and Desktop
- **Problem**: Attempting to write CSS media queries to resize navigation bars or swap sheets with dialogs, leading to touch target conflicts and visual layout shifts.
- **Warning Signs**: Elements having `display: none` in media queries or broken bottom sheets on desktop.
- **Prevention Strategy**:
  - Use `@angular/cdk/layout` (`BreakpointObserver`) directly in component TypeScript code.
  - Dynamically decide whether to open a `MatBottomSheet` (on `<600px` mobile) or a `MatDialog` (on `>=600px` desktop) at the service level, ensuring the DOM receives the correct component tree without CSS visibility tricks.

---

### Pitfall 4: Offline PWA & CSP Font Violations
- **Problem**: Standard Angular Material setups frequently load the Roboto webfont and Material Symbols font from Google's remote CDN (`fonts.googleapis.com` / `fonts.gstatic.com`). In Hestia's strict offline-first PWA and Caddy CSP configuration, remote font requests are blocked or fail offline.
- **Warning Signs**: CSP violations in browser console, missing icons when airplane mode is enabled.
- **Prevention Strategy**:
  - Use `MatIconRegistry.addSvgIconLiteral()` with Hestia's existing inline SVG Material Symbols Rounded registry (`icon-paths.ts`).
  - Rely on system sans-serif fonts or self-hosted font assets, preserving zero-network-dependency offline capability.

---

### Pitfall 5: Mixing Signals Reactivity with Imperative State Mutation
- **Problem**: In Angular 19, combining older RxJS subscription loops with new Angular Signals can cause missed change detection or stale data representations in templates.
- **Warning Signs**: Needing manual `ChangeDetectorRef.detectChanges()` or seeing stale state after mutations.
- **Prevention Strategy**:
  - Standardize on Angular 19 Signals: use `@tanstack/angular-query-experimental` (`injectQuery()`, `injectMutation()`) where data is returned as native Signals.
  - Template code reads signals directly (`todosQuery.data()`) with Angular's modern control flow (`@if`, `@for`).
