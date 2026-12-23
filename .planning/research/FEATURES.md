# Features Research — Milestone v3.1 (Angular Material 3 UI)

**Domain:** Household Management PWA (Single Household)  
**Researched:** 2026-11-23  
**Confidence:** HIGH  

## Target Features & Component Mapping

In Milestone v3.1, every screen is rebuilt from scratch using strictly Angular Material 3 components and CDK layout primitives, avoiding custom CSS and HTML hacks.

### 1. Navigation & Adaptive Shell

| Feature Requirement | Angular Material Implementation | Layout Behavior |
|---------------------|--------------------------------|-----------------|
| **Adaptive Navigation** | `mat-sidenav-container`, `mat-sidenav`, `mat-nav-list`, `mat-toolbar` | Mobile (<600px): Bottom `mat-toolbar` / `mat-tab-nav-panel`. Tablet/Desktop (>=600px): Side `mat-sidenav` rail with icons and labels. |
| **Top App Bar** | `mat-toolbar` (primary/surface container color) | Single `<h1>` title, action buttons (`mat-icon-button`), household switcher menu (`mat-menu`). |
| **Feedback Toasts** | `MatSnackBar` service | Single-slot persistent FIFO snackbar queue with persistent Error and Undo action support. |
| **PWA Offline Banner** | `mat-toolbar` (error/tertiary container color) | Displays offline status and pending write queue count. |

### 2. Authentication & Onboarding

| Screen | Components | Pattern |
|--------|------------|---------|
| **Sign In / Sign Up** | `mat-card` (elevated), `mat-form-field` (outline), `mat-input`, `mat-button` | Centered 440px M3 surface card, password and passwordless magic link modes. |
| **Magic Link Verification** | `mat-card`, `mat-form-field`, `mat-button` | 6-character code entry with clean validation feedback. |
| **Household Setup** | `mat-stepper` (linear) | Step 1: Create or join household; Step 2: Set favorite stores; Step 3: Install PWA prompt. |

### 3. Dashboard

| Component | Angular Material Implementation | Purpose |
|-----------|--------------------------------|---------|
| **Summary Cards** | `mat-card` (outlined and tonal) | Today's planned meals, urgent chores due, impending bills, and grocery list shortcuts. |
| **Quick Action FAB** | `mat-fab`, `mat-mini-fab` | Primary floating action button for quickly adding items or completing chores. |
| **Household Switcher** | `mat-menu` on Top App Bar | Switch active household or manage household settings. |

### 4. Shopping Lists & Barcode Scanner

| Feature | Angular Material Implementation | Interaction |
|---------|--------------------------------|-------------|
| **List Overview** | `mat-list`, `mat-list-item`, `mat-divider` | List cards with item counts and store categorization. |
| **List Detail** | `mat-list`, `mat-checkbox`, `mat-icon-button` | Tapping checkbox optimistic check-off with `MatSnackBar` Undo toast. |
| **Add / Edit Item** | `MatBottomSheet` (mobile) / `MatDialog` (desktop) | `mat-form-field`, `mat-select`, quantity inputs, store picker. |
| **Barcode Scanner** | `MatDialog` (full-screen on mobile) | Camera viewfinder integration with `@undecaf/barcode-detector-polyfill`, Web Audio beep, scan-to-add / scan-to-check-off. |

### 5. Grocery Deals & Flyers

| Feature | Angular Material Implementation | Interaction |
|---------|--------------------------------|-------------|
| **Store Flyers** | `mat-card` (elevated) | Flyer card with circular store logo and active date range. |
| **Deal Search & Filter** | `mat-form-field`, `mat-chip-set`, `mat-chip-option` | Filter by store, category, and sale discount. |
| **Deal Card** | `mat-card` | Sale price display, discount badge (`mat-chip`), original price strikethrough, add to grocery list action. |
| **Pagination** | `mat-paginator` | Standard M3 paginator controls for browsing deals. |

### 6. Meals & Recipe Planner

| Feature | Angular Material Implementation | Interaction |
|---------|--------------------------------|-------------|
| **Weekly Planner Board** | `mat-card`, `mat-tab-group` | 7-day schedule; displays meal slots (Breakfast, Lunch, Dinner). |
| **Recipe Library** | `mat-card` with header, title, and action buttons | Browse recipes, search, readiness indicator chip. |
| **Recipe Detail / Editor** | `MatDialog` or dedicated route with `mat-form-field` | Ingredients list with `mat-list`, servings adjustment. |
| **Quick Food Placement** | `MatBottomSheet` with suggestion `mat-chip-set` | Fast placement of standalone custom foods (leftovers, takeout) directly into slots. |

### 7. Bills & Subscriptions

| Feature | Angular Material Implementation | Interaction |
|---------|--------------------------------|-------------|
| **Bills List** | `mat-table` or `mat-list` | Due date, amount, autopay icon, status chip. |
| **Payment History** | `mat-expansion-panel` | Expandable past payment records. |
| **Add / Edit Bill** | `MatDialog` | Recurrence selector, amount input with currency formatting. |

### 8. Chores & Errands

| Feature | Angular Material Implementation | Interaction |
|---------|--------------------------------|-------------|
| **Chores Due** | `mat-list`, `mat-list-item`, `mat-chip` | Current assignee chip, due date, mark complete button. |
| **Rotation Management** | `MatDialog`, CDK Drag and Drop (`cdkDropList`) | Reorder household members for chore rotation. |
| **Errands** | `mat-list` with store location chips | Quick toggle complete. |

### 9. Household Settings & Notifications

| Feature | Angular Material Implementation | Interaction |
|---------|--------------------------------|-------------|
| **Notification Settings** | `mat-slide-toggle`, `mat-list` | Toggle chore reminders, bill alerts, grocery updates. |
| **Member Invites** | `mat-form-field`, `mat-button` | Generate invite link/code with copy button. |
| **Departure / Management** | `MatDialog` (danger confirm) | Leave or delete household with explicit warning dialog. |

---

## Table Stakes vs Differentiators

| Category | Table Stakes (Must Have) | Differentiators (Hestia Value) | Anti-Features (Strictly Excluded) |
|----------|--------------------------|-------------------------------|----------------------------------|
| **UI System** | Standard Angular Material 3 components, accessible contrast, responsive layout. | 100% zero bespoke CSS, zero custom HTML wrappers, pure M3 design tokens. | Custom ad-hoc `.css` files, Tailwind utility classes, `::ng-deep`. |
| **Navigation** | App bar, bottom navigation, drawer. | Responsive CDK BreakpointObserver switching between Rail and Bar. | Multi-tier nested sidebars, non-standard drawer behaviors. |
| **Groceries & Deals** | List CRUD, deal search. | Camera barcode scanning with audio feedback and scan-to-check-off; instant deal-to-list placement. | Heavy external webfont downloads; unverified barcode lookups. |
| **Data Layer** | Offline persistence, optimistic UI updates. | TanStack Query via Angular Signals with persistent IDB cache. | Full page reloads, uncontrolled fetch calls. |
