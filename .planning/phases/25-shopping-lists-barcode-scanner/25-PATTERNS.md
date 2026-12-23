# Phase 25: Shopping Lists & Barcode Scanner - Pattern Map

**Mapped:** 2026-11-26  
**Files analyzed:** 19 (2 modified, 17 new)  
**Analogs found:** 17 / 19 (2 hardware/browser runtime capabilities reference RESEARCH.md patterns)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `apps/web/src/app/core/icons/icons.ts` | config | transform | `apps/web/src/app/core/icons/icons.ts` | exact |
| `apps/web/src/app/app.routes.ts` | route | request-response | `apps/web/src/app/app.routes.ts` | exact |
| `apps/web/src/app/features/lists/services/lists.service.ts` | service | CRUD | `apps/web/src/app/core/household/active-household.service.ts` & `apps/web/src/app/core/queries/base-query.ts` | role-match |
| `apps/web/src/app/features/lists/services/lists.service.spec.ts` | test | CRUD | `apps/web/src/app/core/household/active-household.service.spec.ts` | role-match |
| `apps/web/src/app/features/lists/lists.component.ts` | component | CRUD | `apps/web/src/app/features/dashboard/dashboard.component.ts` | exact |
| `apps/web/src/app/features/lists/lists.component.spec.ts` | test | CRUD | `apps/web/src/app/features/dashboard/dashboard.component.spec.ts` | exact |
| `apps/web/src/app/features/lists/components/store-group-panel.component.ts` | component | CRUD | `apps/web/src/app/features/dashboard/dashboard.component.ts` | role-match |
| `apps/web/src/app/features/lists/components/list-item-row.component.ts` | component | CRUD | `apps/web/src/app/features/dashboard/dashboard.component.ts` | role-match |
| `apps/web/src/app/features/lists/components/list-item-row.component.spec.ts` | test | CRUD | `apps/web/src/app/features/dashboard/dashboard.component.spec.ts` | role-match |
| `apps/web/src/app/features/lists/components/list-switcher-sheet.component.ts` | component | request-response | `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts` | exact |
| `apps/web/src/app/features/lists/components/empty-list-card.component.ts` | component | request-response | `apps/web/src/app/features/dashboard/dashboard.component.ts` | role-match |
| `apps/web/src/app/features/lists/components/list-header-menu.component.ts` | component | request-response | `apps/web/src/app/features/dashboard/dashboard.component.ts` | role-match |
| `apps/web/src/app/features/lists/item-form/item-form.component.ts` | component | CRUD | `apps/web/src/app/features/onboarding/onboarding.component.ts` | role-match |
| `apps/web/src/app/features/lists/item-form/item-form.component.spec.ts` | test | CRUD | `apps/web/src/app/features/onboarding/onboarding.component.spec.ts` | role-match |
| `apps/web/src/app/features/lists/dialogs/confirm-action-dialog.component.ts` | component | request-response | `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts` | role-match |
| `apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.ts` | component | streaming | `apps/web/src/app/features/dashboard/dashboard.component.ts` | role-match |
| `apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts` | test | streaming | `apps/web/src/app/features/dashboard/dashboard.component.spec.ts` | role-match |
| `apps/web/src/app/features/lists/scanner/barcode-detector.service.ts` | service | streaming | None (Browser BarcodeDetector API) | none (use RESEARCH.md) |
| `apps/web/src/app/features/lists/scanner/scanner-feedback.ts` | utility | event-driven | None (Browser Web Audio & Vibration) | none (use RESEARCH.md) |

---

## Pattern Assignments

### 1. `apps/web/src/app/core/icons/icons.ts` (config, transform)

**Analog:** `apps/web/src/app/core/icons/icons.ts`

**Imports & Type Pattern** (lines 1-5, 97-99):
```typescript
// Material Symbols Rounded in-memory inline SVG registry
// Generated from official google/material-design-icons@10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7.
// Zero external font or CDN dependencies.

export const ICONS = {
  // Existing SVG map ...
} as const;

export type IconName = keyof typeof ICONS;
```

**Core Registration Pattern** (lines 43-44, 91-92):
Add missing Material Symbols Rounded SVG definitions for `sell` (recipe/deal source badge D-06), `flash_on` (scanner HUD flashlight button), and `drag_indicator` (CDK drag handle D-11):
```typescript
  sell:
    '<svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 -960 960 960" fill="currentColor"><path d="m240-160 40-40H160q-33 0-56.5-23.5T80-280v-480q0-33 23.5-56.5T160-840h480q33 0 56.5 23.5T720-760v120l-40 40v-160H160v480h80v40Zm160-80 360-360-80-80-360 360v80h80Zm440-280L560-800l80-80 280 280-80 80Z"/></svg>',
  flash_on:
    '<svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 -960 960 960" fill="currentColor"><path d="M440-120v-320H320q-17 0-26.5-12t-2.5-28l160-400q6-16 21-23t28 0q14 7 19.5 20t.5 27L480-520h160q17 0 26.5 12t2.5 28l-160 400q-6 16-21 23t-28 0q-14-7-19.5-20t-.5-27l40-316Z"/></svg>',
  drag_indicator:
    '<svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 -960 960 960" fill="currentColor"><path d="M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160Zm-240-240q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400Zm-240-240q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z"/></svg>',
```

---

### 2. `apps/web/src/app/app.routes.ts` (route, request-response)

**Analog:** `apps/web/src/app/app.routes.ts`

**Core Pattern** (lines 29-34):
Replace temporary placeholder component with standalone lazy loading for `ListsComponent`:
```typescript
      {
        path: 'lists',
        loadComponent: () =>
          import('./features/lists/lists.component').then((m) => m.ListsComponent),
        data: { title: 'Shopping Lists' },
      },
      {
        path: 'lists/:id',
        loadComponent: () =>
          import('./features/lists/lists.component').then((m) => m.ListsComponent),
        data: { title: 'Shopping Lists' },
      },
```

---

### 3. `apps/web/src/app/features/lists/services/lists.service.ts` (service, CRUD)

**Analog:** `apps/web/src/app/core/household/active-household.service.ts` & `apps/web/src/app/core/queries/base-query.ts`

**Imports Pattern**:
```typescript
import { Injectable, inject, signal, computed } from '@angular/core';
import { QueryClient, injectQuery, injectMutation } from '@tanstack/angular-query';
import { get as idbGet, set as idbSet } from 'idb-keyval';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys, HOUSEHOLD_SCOPE } from '../../../../lib/api/keys';
import {
  shoppingListDetailSchema,
  shoppingListIndexResponseSchema,
  createListItemResponseSchema,
  type ShoppingListDetail,
  type ShoppingListIndexItem,
  type ListItem,
  type ListItemStatus,
  type CreateListItemRequest,
  type UpdateListItemRequest,
} from '@hestia/shared';
```

**State & Persistence Pattern** (Copy from `active-household.service.ts` lines 14-27, 41-48):
```typescript
@Injectable({ providedIn: 'root' })
export class ListsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly queryClient = inject(QueryClient);
  private readonly snackbar = inject(SnackbarService);

  private readonly _activeListId = signal<string | null>(null);
  readonly activeListId = this._activeListId.asReadonly();

  // IDB key for client-side list persistence per household (D-03)
  private getStorageKey(householdId: string): string {
    return `hestia_active_list_${householdId}`;
  }

  async setActiveList(listId: string): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    this._activeListId.set(listId);
    if (hhId) {
      await idbSet(this.getStorageKey(hhId), listId);
    }
  }

  async loadPersistedListId(householdId: string): Promise<string | null> {
    try {
      const persisted = await idbGet<string>(this.getStorageKey(householdId));
      return persisted ?? null;
    } catch {
      return null;
    }
  }
```

**Optimistic Toggle & Undo Pattern** (Copy from `25-RESEARCH.md` lines 222-271 & `dashboard.component.ts` lines 560-575):
```typescript
  async toggleItemBought(listId: string, item: ListItem): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) return;

    const listKey = queryKeys.list(hhId, listId);
    const previousDetail = this.queryClient.getQueryData<ShoppingListDetail>(listKey);
    const nextStatus: ListItemStatus = item.status === 'bought' ? 'needed' : 'bought';

    // 1. Optimistic update in-place (D-09)
    this.queryClient.setQueryData<ShoppingListDetail>(listKey, (old) => {
      if (!old) return old;
      return {
        ...old,
        storeGroups: old.storeGroups.map((group) => ({
          ...group,
          items: group.items.map((i) => i.id === item.id ? { ...i, status: nextStatus } : i),
        })),
        bought: nextStatus === 'bought'
          ? [...old.bought, { ...item, status: nextStatus }]
          : old.bought.filter((b) => b.id !== item.id),
      };
    });

    // 2. Prioritized FIFO Undo action toast (D-09, NAV-03)
    const toastMsg = nextStatus === 'bought'
      ? 'Item marked bought. Tap "Undo" to restore.'
      : 'Item marked needed. Tap "Undo" to restore.';

    this.snackbar.showUndo(toastMsg, () => {
      this.queryClient.setQueryData(listKey, previousDetail);
      this.updateItemMutation.mutate({
        listId,
        itemId: item.id,
        body: { status: item.status },
      });
    });

    // 3. Issue background mutation
    this.updateItemMutation.mutate({
      listId,
      itemId: item.id,
      body: { status: nextStatus },
    });
  }
```

---

### 4. `apps/web/src/app/features/lists/lists.component.ts` (component, CRUD)

**Analog:** `apps/web/src/app/features/dashboard/dashboard.component.ts`

**Imports Pattern** (lines 1-24):
```typescript
import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  type OnInit,
  type OnDestroy,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { COMPACT_BREAKPOINT } from '../../shell/shell.component';
import { ListsService } from './services/lists.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { StoreGroupPanelComponent } from './components/store-group-panel.component';
import { EmptyListCardComponent } from './components/empty-list-card.component';
import { ListHeaderMenuComponent } from './components/list-header-menu.component';
import { ListSwitcherSheetComponent } from './components/list-switcher-sheet.component';
import { ItemFormComponent } from './item-form/item-form.component';
import { BarcodeScannerDialogComponent } from './scanner/barcode-scanner-dialog.component';
```

**Responsive Layout & FAB Architecture** (Copy from `dashboard.component.ts` lines 68-73, 284-294, 314-330, 468-482):
```typescript
@Component({
  selector: 'app-lists',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    MatChipsModule,
    MatButtonModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    StoreGroupPanelComponent,
    EmptyListCardComponent,
    ListHeaderMenuComponent,
  ],
  template: `
    <div class="lists-canvas">
      <!-- List Header & Responsive Switcher (D-01, D-02) -->
      <header class="lists-header">
        <button
          mat-button
          class="list-switcher-btn"
          (click)="openListSwitcher()"
          [matMenuTriggerFor]="isMobile() ? null : desktopListMenu"
          aria-label="Switch active shopping list"
        >
          <span class="active-list-title">{{ activeList()?.name || 'Shopping List' }}</span>
          <mat-icon svgIcon="expand_more"></mat-icon>
        </button>

        <div class="header-actions">
          <button
            mat-icon-button
            (click)="openBarcodeScanner()"
            aria-label="Open barcode scanner"
          >
            <mat-icon svgIcon="qr_code_scanner"></mat-icon>
          </button>
          <app-list-header-menu
            [listId]="activeListId()"
            (actionSelected)="handleHeaderAction($event)"
          ></app-list-header-menu>
        </div>
      </header>

      <!-- Store Group Accordion or Empty State (D-05, D-08, D-10) -->
      @if (isLoading()) {
        <div class="loading-container">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else if (totalItemsCount() === 0) {
        <app-empty-list-card
          (addItem)="openItemForm()"
          (scanBarcode)="openBarcodeScanner()"
        ></app-empty-list-card>
      } @else {
        <div class="store-accordion-container">
          @for (group of sortedStoreGroups(); track group.merchantId ?? 'anywhere') {
            <app-store-group-panel
              [storeGroup]="group"
              [listId]="activeListId()!"
              (itemToggled)="onToggleItem($event)"
              (itemEditRequested)="onEditItem($event)"
            ></app-store-group-panel>
          }
        </div>
      }

      <!-- Primary Floating Action Button (D-12) -->
      <button
        mat-fab
        color="primary"
        class="primary-fab"
        [class.mobile-fab]="isMobile()"
        (click)="openItemForm()"
        aria-label="Add grocery item"
      >
        <mat-icon svgIcon="add"></mat-icon>
      </button>

      <!-- Desktop List Switcher Menu (D-01) -->
      <mat-menu #desktopListMenu="matMenu" class="desktop-list-menu">
        @for (list of householdLists(); track list.id) {
          <button mat-menu-item (click)="switchToList(list.id)">
            <span>{{ list.name }}</span>
            <span class="menu-item-count">({{ list.itemCount }})</span>
          </button>
        }
        <button mat-menu-item (click)="openCreateListDialog()">
          <mat-icon svgIcon="add"></mat-icon>
          <span>Create New List</span>
        </button>
      </mat-menu>
    </div>
  `,
  styles: [
    `
      .lists-canvas {
        width: 100%;
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px;
        box-sizing: border-box;
        position: relative;
      }
      .lists-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
      }
      .primary-fab {
        position: fixed;
        right: 24px;
        bottom: 24px;
        z-index: 100;
        background-color: var(--mat-sys-primary, #8e4c32);
        color: var(--mat-sys-on-primary, #ffffff);

        &.mobile-fab {
          right: 16px;
          bottom: 96px; /* Clearance for 80px bottom nav bar + 16px buffer (D-12) */
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListsComponent implements OnInit, OnDestroy {
  // Breakpoint observation mirroring dashboard.component.ts lines 534-542
  private readonly breakpointObserver = inject(BreakpointObserver);
  readonly isMobile = signal<boolean>(false);
  private breakpointSub?: { unsubscribe: () => void };

  ngOnInit(): void {
    this.isMobile.set(this.breakpointObserver.isMatched(COMPACT_BREAKPOINT));
    this.breakpointSub = this.breakpointObserver.observe(COMPACT_BREAKPOINT).subscribe((res) => {
      this.isMobile.set(res.matches);
    });
  }

  ngOnDestroy(): void {
    this.breakpointSub?.unsubscribe();
  }
}
```

---

### 5. `apps/web/src/app/features/lists/components/store-group-panel.component.ts` (component, CRUD)

**Analog:** `apps/web/src/app/features/dashboard/dashboard.component.ts` (card/list layout)

**Imports & CDK DragDrop Pattern**:
```typescript
import { Component, ChangeDetectionStrategy, input, output, signal } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { set as idbSet } from 'idb-keyval';
import { ListItemRowComponent } from './list-item-row.component';
import type { StoreGroup, ListItem } from '@hestia/shared';

@Component({
  selector: 'app-store-group-panel',
  standalone: true,
  imports: [
    MatExpansionModule,
    MatChipsModule,
    MatIconModule,
    DragDropModule,
    ListItemRowComponent,
  ],
  template: `
    <mat-expansion-panel [expanded]="true" class="store-panel" appearance="outlined">
      <mat-expansion-panel-header class="store-panel-header">
        <mat-panel-title class="store-panel-title">
          <mat-icon [svgIcon]="storeGroup().merchantId ? 'shopping_cart' : 'home'" class="store-icon"></mat-icon>
          <span class="store-name">{{ storeGroup().storeName }}</span>
        </mat-panel-title>
        <mat-panel-description class="store-panel-desc">
          <mat-chip class="count-chip">{{ storeGroup().items.length }} items</mat-chip>
          <span class="subtotal-badge">\${{ (storeGroup().subtotalCents / 100).toFixed(2) }}</span>
        </mat-panel-description>
      </mat-expansion-panel-header>

      <div
        cdkDropList
        class="items-drop-list"
        (cdkDropListDropped)="onItemDropped($event)"
      >
        @for (item of items(); track item.id) {
          <div cdkDrag class="item-drag-wrapper">
            <app-list-item-row
              [item]="item"
              (toggleBought)="itemToggled.emit($event)"
              (editItem)="itemEditRequested.emit($event)"
            ></app-list-item-row>
          </div>
        }
      </div>
    </mat-expansion-panel>
  `,
  styles: [
    `
      .store-panel {
        margin-bottom: 12px;
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 12px;
      }
      .store-name {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--mat-sys-on-surface, #231a17);
      }
      .subtotal-badge {
        font-weight: 600;
        color: var(--mat-sys-on-surface, #231a17);
        margin-left: 8px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreGroupPanelComponent {
  readonly storeGroup = input.required<StoreGroup>();
  readonly listId = input.required<string>();
  readonly itemToggled = output<ListItem>();
  readonly itemEditRequested = output<ListItem>();

  async onItemDropped(event: CdkDragDrop<ListItem[]>): Promise<void> {
    if (event.previousIndex === event.currentIndex) return;
    const reordered = [...this.storeGroup().items];
    moveItemInArray(reordered, event.previousIndex, event.currentIndex);
    const storeKey = this.storeGroup().merchantId ?? 'anywhere';
    await idbSet(`aisle_order_${this.listId()}_${storeKey}`, reordered.map((i) => i.id));
  }
}
```

---

### 6. `apps/web/src/app/features/lists/components/list-item-row.component.ts` (component, CRUD)

**Analog:** `apps/web/src/app/features/dashboard/dashboard.component.ts` (lines 161-174, 405-432)

**Strikethrough & In-Place Dimming Pattern** (LIST-02, D-09):
```typescript
import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { DragDropModule } from '@angular/cdk/drag-drop';
import type { ListItem } from '@hestia/shared';

@Component({
  selector: 'app-list-item-row',
  standalone: true,
  imports: [MatCheckboxModule, MatIconModule, MatChipsModule, MatButtonModule, DragDropModule],
  template: `
    <div
      class="list-item-row"
      [class.item-bought]="item().status === 'bought'"
    >
      <!-- CDK Drag Handle (D-11) -->
      <div cdkDragHandle class="drag-handle" aria-label="Reorder item">
        <mat-icon svgIcon="drag_indicator"></mat-icon>
      </div>

      <!-- In-Place Optimistic Checkbox (D-09) -->
      <mat-checkbox
        [checked]="item().status === 'bought'"
        (change)="toggleBought.emit(item())"
        [attr.aria-label]="'Check off ' + item().name"
        class="item-checkbox"
      >
        <span class="item-name-text">{{ item().name }}</span>
      </mat-checkbox>

      <!-- Source Badges (D-06) -->
      @if (item().recipeId) {
        <mat-icon svgIcon="restaurant" class="source-badge-icon" title="From recipe"></mat-icon>
      }
      @if (item().dealId) {
        <mat-icon svgIcon="sell" class="source-badge-icon" title="From weekly deal"></mat-icon>
      }

      <!-- Quantity / Price metadata -->
      <div class="item-meta">
        @if (item().quantityNote) {
          <span class="quantity-note">{{ item().quantityNote }}</span>
        }
        @if (item().priceCents) {
          <mat-chip class="price-chip">\${{ (item().priceCents / 100).toFixed(2) }}</mat-chip>
        }
      </div>

      <!-- Edit Trigger -->
      <button mat-icon-button (click)="editItem.emit(item())" aria-label="Edit item">
        <mat-icon svgIcon="edit"></mat-icon>
      </button>
    </div>
  `,
  styles: [
    `
      .list-item-row {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 48px;
        padding: 4px 8px;
        box-sizing: border-box;
        transition: opacity 150ms ease;

        &.item-bought {
          opacity: 0.5; /* In-place 50% opacity (D-09) */

          .item-name-text {
            text-decoration: line-through; /* In-place strikethrough (D-09) */
          }
        }
      }
      .drag-handle {
        cursor: grab;
        color: var(--mat-sys-on-surface-variant, #53433e);
        display: flex;
        align-items: center;
      }
      .item-name-text {
        font-size: 1rem;
        color: var(--mat-sys-on-surface, #231a17);
      }
      .source-badge-icon {
        width: 18px;
        height: 18px;
        color: var(--mat-sys-primary, #8e4c32);
      }
      .item-meta {
        margin-left: auto;
        display: flex;
        align-items: center;
        gap: 8px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListItemRowComponent {
  readonly item = input.required<ListItem>();
  readonly toggleBought = output<ListItem>();
  readonly editItem = output<ListItem>();
}
```

---

### 7. `apps/web/src/app/features/lists/item-form/item-form.component.ts` (component, CRUD)

**Analog:** `apps/web/src/app/features/onboarding/onboarding.component.ts` (lines 163-267, 486-515) & `25-RESEARCH.md` (lines 430-524)

**Ergonomic 2-Field Form Pattern** (LIST-03, D-13, D-14):
```typescript
import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule, MatChipSelectionChange } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';

export interface ItemFormData {
  listId: string;
  itemId?: string;
  initialName?: string;
  initialStoreId?: string | null;
  initialQuantityNote?: string;
  initialPriceCents?: number;
  initialNotes?: string;
}

@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="item-form-container">
      <h2 class="form-title">{{ isEditing() ? 'Edit Item' : 'Add Grocery Item' }}</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <!-- Auto-focused Item Name (D-13) -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Item Name</mat-label>
          <input
            matInput
            formControlName="itemName"
            placeholder="e.g., Organic Whole Milk"
            cdkFocusInitial
          />
          @if (form.controls.itemName.hasError('required')) {
            <mat-error>Enter a name.</mat-error>
          }
        </mat-form-field>

        <!-- Store Choice Chips (D-14) -->
        <div class="store-chips-section">
          <label class="section-label">Store</label>
          <mat-chip-set class="store-chip-set" aria-label="Select store">
            <mat-chip-option
              [selected]="selectedStoreId() === null"
              (selectionChange)="onSelectStore(null)"
            >
              Anywhere
            </mat-chip-option>
            @for (store of favoriteStores(); track store.id) {
              <mat-chip-option
                [selected]="selectedStoreId() === store.id"
                (selectionChange)="onSelectStore(store.id)"
              >
                {{ store.name }}
              </mat-chip-option>
            }
          </mat-chip-set>
        </div>

        <!-- Collapsible More Options (D-13) -->
        <mat-expansion-panel class="more-options-panel" [elevation]="0">
          <mat-expansion-panel-header>
            <mat-panel-title>More options</mat-panel-title>
          </mat-expansion-panel-header>

          <div class="more-fields-grid">
            <mat-form-field appearance="outline">
              <mat-label>Quantity / Unit</mat-label>
              <input matInput formControlName="quantityNote" placeholder="e.g., 2 gallons" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Estimated Price ($)</mat-label>
              <input matInput type="number" step="0.01" formControlName="price" placeholder="0.00" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Notes</mat-label>
              <textarea matInput formControlName="notes" rows="2" placeholder="Brand, aisle, or substitute notes"></textarea>
            </mat-form-field>
          </div>
        </mat-expansion-panel>

        <!-- Form Actions (D-15) -->
        <div class="form-actions">
          <button mat-button type="button" (click)="dismiss()">Dismiss Item Form</button>
          <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
            {{ isEditing() ? 'Save Changes' : 'Add Grocery Item' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .item-form-container {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .full-width {
        width: 100%;
      }
      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 16px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemFormComponent {
  private readonly dialogRef = inject(MatDialogRef<ItemFormComponent>, { optional: true });
  private readonly bottomSheetRef = inject(MatBottomSheetRef<ItemFormComponent>, { optional: true });
  private readonly dialogData = inject<ItemFormData>(MAT_DIALOG_DATA, { optional: true });
  private readonly sheetData = inject<ItemFormData>(MAT_BOTTOM_SHEET_DATA, { optional: true });

  readonly data = this.dialogData ?? this.sheetData;
  readonly isEditing = signal(Boolean(this.data?.itemId));
  readonly selectedStoreId = signal<string | null>(this.data?.initialStoreId ?? null);
  readonly favoriteStores = signal<{ id: string; name: string }[]>([]);

  readonly form = new FormGroup({
    itemName: new FormControl(this.data?.initialName ?? '', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    quantityNote: new FormControl(this.data?.initialQuantityNote ?? '', { nonNullable: true }),
    price: new FormControl<number | null>(
      this.data?.initialPriceCents ? this.data.initialPriceCents / 100 : null,
    ),
    notes: new FormControl(this.data?.initialNotes ?? '', { nonNullable: true }),
  });

  onSelectStore(storeId: string | null): void {
    this.selectedStoreId.set(storeId);
  }

  dismiss(result?: unknown): void {
    if (this.dialogRef) this.dialogRef.close(result);
    if (this.bottomSheetRef) this.bottomSheetRef.dismiss(result);
  }
}
```

---

### 8. `apps/web/src/app/features/lists/components/list-switcher-sheet.component.ts` (component, request-response)

**Analog:** `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts` (lines 14-36, 81-89)

**Sheet Container & Accordion Pattern** (D-01, D-07):
```typescript
import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { ListsService } from '../services/lists.service';
import type { ShoppingListIndexItem } from '@hestia/shared';

@Component({
  selector: 'app-list-switcher-sheet',
  standalone: true,
  imports: [MatListModule, MatButtonModule, MatIconModule, MatExpansionModule],
  template: `
    <div class="sheet-container" role="dialog" aria-label="Household Shopping Lists">
      <div class="sheet-header">
        <h2 class="mat-title-medium sheet-title">Household Shopping Lists</h2>
      </div>

      <mat-nav-list class="lists-nav-list">
        @for (list of activeLists(); track list.id) {
          <a
            mat-list-item
            (click)="selectList(list.id)"
            class="list-nav-item"
            [class.selected-list]="list.id === currentListId()"
          >
            <mat-icon matListItemIcon svgIcon="checklist"></mat-icon>
            <span matListItemTitle>{{ list.name }}</span>
            <span matListItemLine>{{ list.itemCount }} items</span>
          </a>
        }
      </mat-nav-list>

      <!-- Expandable Archived Lists (D-07) -->
      @if (archivedLists().length > 0) {
        <mat-expansion-panel class="archived-panel" [elevation]="0">
          <mat-expansion-panel-header>
            <mat-panel-title>Archived ({{ archivedLists().length }})</mat-panel-title>
          </mat-expansion-panel-header>
          <mat-nav-list>
            @for (list of archivedLists(); track list.id) {
              <a mat-list-item (click)="restoreList(list.id)">
                <span matListItemTitle>{{ list.name }}</span>
                <span matListItemLine>Tap to restore</span>
              </a>
            }
          </mat-nav-list>
        </mat-expansion-panel>
      }

      <div class="sheet-actions">
        <button mat-flat-button color="primary" class="create-list-btn" (click)="createNewList()">
          <mat-icon svgIcon="add"></mat-icon>
          Create Shopping List
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .sheet-container {
        padding: 16px 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .create-list-btn {
        width: 100%;
        height: 48px;
        border-radius: 24px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListSwitcherSheetComponent {
  private readonly bottomSheetRef = inject(MatBottomSheetRef<ListSwitcherSheetComponent>);
  private readonly listsService = inject(ListsService);

  readonly currentListId = signal<string | null>(null);
  readonly activeLists = signal<ShoppingListIndexItem[]>([]);
  readonly archivedLists = signal<ShoppingListIndexItem[]>([]);

  selectList(listId: string): void {
    this.bottomSheetRef.dismiss({ action: 'select', listId });
  }

  createNewList(): void {
    this.bottomSheetRef.dismiss({ action: 'create' });
  }

  restoreList(listId: string): void {
    this.bottomSheetRef.dismiss({ action: 'restore', listId });
  }
}
```

---

### 9. `apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.ts` (component, streaming)

**Analog:** `apps/web/src/app/features/dashboard/dashboard.component.ts` (for M3 container, buttons, chips, card overlays)

**Full-Screen Dark HUD Viewfinder Pattern** (LIST-04, D-16, D-17, D-18, D-19, D-20):
```typescript
import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  ElementRef,
  ViewChild,
  type OnInit,
  type OnDestroy,
} from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BarcodeDetectorService } from './barcode-detector.service';
import { triggerScanSuccessFeedback } from './scanner-feedback';
import { ApiClientService } from '../../../core/api/api-client.service';
import { barcodeProductSchema, type BarcodeProduct } from '@hestia/shared';

@Component({
  selector: 'app-barcode-scanner-dialog',
  standalone: true,
  imports: [
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <div class="scanner-hud-container" role="dialog" aria-label="Barcode Scanner">
      <!-- Dark Top Bar (D-17) -->
      <header class="hud-topbar">
        <button mat-icon-button (click)="close()" aria-label="Dismiss barcode scanner">
          <mat-icon svgIcon="close"></mat-icon>
        </button>
        <span class="hud-title">Scan Barcode</span>
        <button mat-icon-button (click)="toggleTorch()" aria-label="Toggle camera flashlight">
          <mat-icon svgIcon="flash_on"></mat-icon>
        </button>
      </header>

      <!-- Mode Segmented Button (D-17) -->
      <div class="mode-toggle-bar">
        <mat-button-toggle-group
          [value]="scanMode()"
          (change)="scanMode.set($event.value)"
          aria-label="Select scanner mode: Add to list or Mark bought"
        >
          <mat-button-toggle value="add">Add to list</mat-button-toggle>
          <mat-button-toggle value="checkoff">Mark bought</mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <!-- Live Camera Feed & Reticle Window (D-18) -->
      <div class="viewfinder-container">
        <video #videoElement class="camera-stream" playsinline autoplay muted></video>
        <div class="reticle-target">
          <div class="reticle-corner corner-tl"></div>
          <div class="reticle-corner corner-tr"></div>
          <div class="reticle-corner corner-bl"></div>
          <div class="reticle-corner corner-br"></div>
          @if (isLookingUp()) {
            <mat-spinner diameter="48" class="reticle-spinner"></mat-spinner>
          }
        </div>
      </div>

      <!-- In-HUD Product Confirmation Sheet / Miss Prompt (D-18, D-19) -->
      @if (confirmedProduct()) {
        <mat-card appearance="outlined" class="product-confirm-card">
          <mat-card-header>
            <mat-card-title>{{ confirmedProduct()?.name }}</mat-card-title>
            <mat-card-subtitle>{{ confirmedProduct()?.brand }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-actions class="confirm-actions">
            <button mat-button (click)="scanNext()">Scan Next Barcode</button>
            <button mat-flat-button color="primary" (click)="confirmProduct()">
              Add to Shopping List
            </button>
          </mat-card-actions>
        </mat-card>
      }
    </div>
  `,
  styles: [
    `
      .scanner-hud-container {
        position: fixed;
        inset: 0;
        background: #000000;
        color-scheme: dark;
        display: flex;
        flex-direction: column;
        z-index: 1000;
      }
      .viewfinder-container {
        flex: 1;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .camera-stream {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .reticle-target {
        position: absolute;
        width: 280px;
        height: 280px;
        border: 2px dashed rgba(255, 255, 255, 0.4);
        box-sizing: border-box;
      }
      .reticle-corner {
        position: absolute;
        width: 24px;
        height: 24px;
        border-color: var(--mat-sys-primary, #8e4c32);
      }
      .corner-tl { top: -2px; left: -2px; border-top: 4px solid; border-left: 4px solid; }
      .corner-tr { top: -2px; right: -2px; border-top: 4px solid; border-right: 4px solid; }
      .corner-bl { bottom: -2px; left: -2px; border-bottom: 4px solid; border-left: 4px solid; }
      .corner-br { bottom: -2px; right: -2px; border-bottom: 4px solid; border-right: 4px solid; }
      .product-confirm-card {
        position: absolute;
        bottom: 24px;
        left: 16px;
        right: 16px;
        background-color: var(--mat-sys-surface-container-high, #322825);
        border: 1px solid var(--mat-sys-outline-variant, #52433e);
        border-radius: 16px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarcodeScannerDialogComponent implements OnInit, OnDestroy {
  @ViewChild('videoElement') videoRef?: ElementRef<HTMLVideoElement>;
  private readonly dialogRef = inject(MatDialogRef<BarcodeScannerDialogComponent>);
  private readonly detector = inject(BarcodeDetectorService);
  private readonly api = inject(ApiClientService);

  private stream?: MediaStream;
  private scanTimer?: number;

  readonly scanMode = signal<'add' | 'checkoff'>('add');
  readonly isLookingUp = signal(false);
  readonly confirmedProduct = signal<BarcodeProduct | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      if (this.videoRef?.nativeElement) {
        this.videoRef.nativeElement.srcObject = this.stream;
      }
      this.startDecodingLoop();
    } catch {
      // Permission denied or camera unavailable handling (D-19, UI-SPEC error)
    }
  }

  // Camera stream cleanup (Pitfall 2 mitigation)
  ngOnDestroy(): void {
    if (this.scanTimer) clearInterval(this.scanTimer);
    this.stream?.getTracks().forEach((track) => track.stop());
  }

  private startDecodingLoop(): void {
    this.scanTimer = window.setInterval(async () => {
      if (this.isLookingUp() || !this.videoRef?.nativeElement) return;
      const code = await this.detector.detect(this.videoRef.nativeElement);
      if (code) {
        triggerScanSuccessFeedback(); // Web Audio chime + haptic vibration (D-20)
        await this.lookupBarcode(code);
      }
    }, 200);
  }

  async lookupBarcode(barcode: string): Promise<void> {
    this.isLookingUp.set(true);
    try {
      const product = await this.api.get<BarcodeProduct>(
        `/api/barcodes/${barcode}`,
        barcodeProductSchema,
      );
      this.confirmedProduct.set(product);
    } catch {
      // 404 miss handling with inline prompt (D-19)
    } finally {
      this.isLookingUp.set(false);
    }
  }

  scanNext(): void {
    this.confirmedProduct.set(null);
  }

  confirmProduct(): void {
    this.dialogRef.close({ action: 'add', product: this.confirmedProduct() });
  }

  close(): void {
    this.dialogRef.close();
  }

  toggleTorch(): void {
    const track = this.stream?.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      void track.applyConstraints({
        advanced: [{ torch: true } as unknown as MediaTrackConstraintSet],
      });
    }
  }
}
```

---

### 10. `apps/web/src/app/features/lists/scanner/barcode-detector.service.ts` (service, streaming)

**Analog:** No direct camera analog in codebase (browser runtime capability)  
**Reference Pattern:** `25-RESEARCH.md` (lines 528-564)

```typescript
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BarcodeDetectorService {
  private detector: any = null;

  async initDetector(): Promise<void> {
    if (typeof window === 'undefined') return;

    // Check if BarcodeDetector exists natively
    if (!('BarcodeDetector' in window)) {
      const { BarcodeDetectorPolyfill } = await import('@undecaf/barcode-detector-polyfill');
      (window as any).BarcodeDetector = BarcodeDetectorPolyfill;
    }

    const Formats = ['ean_13', 'upc_a', 'upc_e', 'ean_8', 'code_128', 'qr_code'];
    const BarcodeClass = (window as any).BarcodeDetector;
    this.detector = new BarcodeClass({ formats: Formats });
  }

  async detect(source: HTMLVideoElement | HTMLCanvasElement): Promise<string | null> {
    if (!this.detector) await this.initDetector();
    try {
      const results = await this.detector.detect(source);
      if (results && results.length > 0) {
        return results[0].rawValue;
      }
    } catch {
      // Frame decode failure or unsupported format
    }
    return null;
  }
}
```

---

### 11. `apps/web/src/app/features/lists/scanner/scanner-feedback.ts` (utility, event-driven)

**Analog:** No audio file analog in codebase (pure Web Audio API synthesis)  
**Reference Pattern:** `25-RESEARCH.md` (lines 296-339)

```typescript
/**
 * Sensory feedback helper: synthesized Web Audio chime + haptic vibration.
 * Zero external audio assets, 100% offline reliability (D-20).
 */
export function triggerScanSuccessFeedback(): void {
  // 1. Synthesize Web Audio chime
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Pleasant bell tone: 1046.5Hz (C6) decaying to 1318.5Hz (E6)
      osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1318.5, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.2);
      osc.onended = () => {
        void ctx.close();
      };
    }
  } catch {
    // Graceful fallback if AudioContext is blocked by browser policy
  }

  // 2. Trigger haptic vibration (50ms pulse)
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(50);
    }
  } catch {
    // Graceful fallback for non-vibrating devices
  }
}
```

---

### 12. Component Test Patterns (`lists.component.spec.ts`, `item-form.component.spec.ts`, `barcode-scanner-dialog.component.spec.ts`)

**Analog:** `apps/web/src/app/features/dashboard/dashboard.component.spec.ts` & `apps/web/src/app/features/onboarding/onboarding.component.spec.ts`

**Imports & TestBed Setup Pattern** (lines 1-86 of `dashboard.component.spec.ts`):
```typescript
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { ApiClientService } from '../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';

describe('ListsComponent', () => {
  let fixture: ComponentFixture<ListsComponent>;
  let component: ListsComponent;
  let compiled: HTMLElement;
  let isMobileMatches: boolean;
  let mockSnackbar: { showUndo: ReturnType<typeof vi.fn>; show: ReturnType<typeof vi.fn> };
  let mockDialog: { open: ReturnType<typeof vi.fn> };
  let mockBottomSheet: { open: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    isMobileMatches = false;
    mockSnackbar = { showUndo: vi.fn(), show: vi.fn() };
    mockDialog = { open: vi.fn() };
    mockBottomSheet = { open: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [ListsComponent],
      providers: [
        provideRouter([]),
        { provide: SnackbarService, useValue: mockSnackbar },
        { provide: MatDialog, useValue: mockDialog },
        { provide: MatBottomSheet, useValue: mockBottomSheet },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
  });
});
```

---

## Shared Patterns

### 1. Household Scoping & Query Cache Eviction
**Source:** `apps/web/src/app/core/household/active-household.service.ts` (lines 35-37) & `apps/web/src/lib/api/keys.ts` (lines 1-20)  
**Apply to:** `ListsService`, `ListsComponent`
```typescript
import { queryKeys, HOUSEHOLD_SCOPE } from '../../../../lib/api/keys';

// All queries are keyed under HOUSEHOLD_SCOPE:
queryKeys.lists(householdId, false); // Active lists
queryKeys.lists(householdId, true);  // Archived lists
queryKeys.list(householdId, listId); // List detail
```

### 2. Single-Slot Prioritized FIFO Undo Feedback
**Source:** `apps/web/src/app/core/feedback/snackbar.service.ts` (lines 40-51) & `apps/web/src/app/features/dashboard/dashboard.component.ts` (lines 560-575)  
**Apply to:** Item check-off, item delete, clear bought items, list archive/delete
```typescript
this.snackbarService.showUndo('Item marked bought. Tap "Undo" to restore.', () => {
  // Restore previous query cache state and send undo mutation
});
```

### 3. Responsive Breakpoint Adaptation (<600px vs >=600px)
**Source:** `apps/web/src/app/shell/shell.component.ts` (lines 20-21) & `apps/web/src/app/features/dashboard/dashboard.component.ts` (lines 20, 487, 534-542)  
**Apply to:** Add/Edit Item modal, List switcher
```typescript
export const COMPACT_BREAKPOINT = '(max-width: 599.98px)';

openItemForm(listId: string, storeId?: string | null): void {
  const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
  if (isMobile) {
    this.bottomSheet.open(ItemFormComponent, { data: { listId, storeId } });
  } else {
    this.dialog.open(ItemFormComponent, { data: { listId, storeId }, width: '480px' });
  }
}
```

### 4. Zero Bespoke CSS & Warm Terracotta M3 Tokens
**Source:** `GEMINI.md`, `25-UI-SPEC.md` (lines 180-198), `dashboard.component.ts` (lines 314-482)  
**Apply to:** All component inline stylesheets (`styles: [...]`)
- Surface: `var(--mat-sys-surface, #fff8f6)`
- Container: `var(--mat-sys-surface-container-low, #fff1ed)`
- Accent Primary: `var(--mat-sys-primary, #8e4c32)`
- Outline: `var(--mat-sys-outline-variant, #d7c2bb)`
- Error: `var(--mat-sys-error, #ba1a1a)`
- Strict rule: No `::ng-deep`, no external CSS frameworks.

---

## No Analog Found

Files with no direct codebase analog (planner must reference `25-RESEARCH.md`):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `apps/web/src/app/features/lists/scanner/barcode-detector.service.ts` | service | streaming | Hardware camera decoding with W3C `BarcodeDetector` and `@undecaf/barcode-detector-polyfill` is a greenfield capability introduced in Phase 25. |
| `apps/web/src/app/features/lists/scanner/scanner-feedback.ts` | utility | event-driven | Synthesizing clean bell chimes via browser `AudioContext` / `OscillatorNode` and device `navigator.vibrate` is new sensory functionality for barcode capture. |

---

## Metadata

**Analog search scope:**
- `apps/web/src/app/core/`
- `apps/web/src/app/features/`
- `apps/web/src/app/shell/`
- `packages/shared/src/api/`

**Files scanned:** 48 tracked TypeScript / SCSS files  
**Pattern extraction date:** 2026-11-26  
