# Phase 27: Meals, Bills, Chores & Household Settings - Pattern Map

**Mapped:** 2026-11-28  
**Files analyzed:** 36 (2 modified, 34 new)  
**Analogs found:** 36 / 36 (100% codebase coverage)  
**Tracked source verified:** All analogs verified via `git ls-files`

---

## File Classification

| New / Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `apps/web/src/app/app.routes.ts` | config | request-response | `apps/web/src/app/app.routes.ts` | exact |
| `apps/web/src/app/features/hub/hub.component.ts` | component | request-response | `apps/web/src/app/features/hub/hub.component.ts` | exact |
| `apps/web/src/app/features/hub/hub.component.spec.ts` | test | request-response | `apps/web/src/app/features/deals/deals.component.spec.ts` | exact |
| `apps/web/src/app/features/meals/meals.component.ts` | component | request-response | `apps/web/src/app/features/deals/deals.component.ts` | exact |
| `apps/web/src/app/features/meals/meals.component.spec.ts` | test | request-response | `apps/web/src/app/features/deals/deals.component.spec.ts` | exact |
| `apps/web/src/app/features/meals/services/meals.service.ts` | service | CRUD | `apps/web/src/app/features/deals/services/deals.service.ts` | exact |
| `apps/web/src/app/features/meals/services/meals.service.spec.ts` | test | request-response | `apps/web/src/app/features/deals/services/deals.service.spec.ts` | exact |
| `apps/web/src/app/features/meals/services/meal-modal.service.ts` | service | request-response | `apps/web/src/app/features/deals/services/deal-modal.service.ts` | exact |
| `apps/web/src/app/features/meals/components/meal-planner-board.component.ts` | component | request-response | `apps/web/src/app/features/deals/deals.component.ts` | role-match |
| `apps/web/src/app/features/meals/components/meal-placement-dialog.component.ts` | component | CRUD | `apps/web/src/app/features/deals/dialogs/deal-detail-modal.component.ts` | exact |
| `apps/web/src/app/features/meals/components/recipe-browser.component.ts` | component | request-response | `apps/web/src/app/features/deals/components/flyers-catalog.component.ts` | exact |
| `apps/web/src/app/features/bills/bills.component.ts` | component | CRUD | `apps/web/src/app/features/deals/deals.component.ts` | exact |
| `apps/web/src/app/features/bills/bills.component.spec.ts` | test | request-response | `apps/web/src/app/features/deals/deals.component.spec.ts` | exact |
| `apps/web/src/app/features/bills/services/bills.service.ts` | service | CRUD | `apps/web/src/app/features/deals/services/deals.service.ts` | exact |
| `apps/web/src/app/features/bills/services/bills.service.spec.ts` | test | request-response | `apps/web/src/app/features/deals/services/deals.service.spec.ts` | exact |
| `apps/web/src/app/features/bills/bill-detail/bill-detail.component.ts` | component | request-response | `apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.ts` | exact |
| `apps/web/src/app/features/bills/bill-detail/bill-detail.component.spec.ts` | test | request-response | `apps/web/src/app/features/deals/flyer-detail/flyer-detail.component.spec.ts` | exact |
| `apps/web/src/app/features/bills/components/spend-summary-hero.component.ts` | component | request-response | `apps/web/src/app/features/deals/components/flyer-card.component.ts` | role-match |
| `apps/web/src/app/features/bills/components/bill-form-dialog.component.ts` | component | CRUD | `apps/web/src/app/features/lists/item-form/item-form.component.ts` | exact |
| `apps/web/src/app/features/chores/chores.component.ts` | component | CRUD | `apps/web/src/app/features/deals/deals.component.ts` | exact |
| `apps/web/src/app/features/chores/chores.component.spec.ts` | test | request-response | `apps/web/src/app/features/deals/deals.component.spec.ts` | exact |
| `apps/web/src/app/features/chores/services/chores.service.ts` | service | CRUD | `apps/web/src/app/features/lists/services/lists.service.ts` | exact |
| `apps/web/src/app/features/chores/services/chores.service.spec.ts` | test | request-response | `apps/web/src/app/features/lists/services/lists.service.spec.ts` | exact |
| `apps/web/src/app/features/chores/components/chore-list-row.component.ts` | component | event-driven | `apps/web/src/app/features/lists/components/list-item-row.component.ts` | exact |
| `apps/web/src/app/features/chores/components/chore-form-dialog.component.ts` | component | CRUD | `apps/web/src/app/features/lists/components/store-group-panel.component.ts` | exact |
| `apps/web/src/app/features/chores/components/errands-list.component.ts` | component | CRUD | `apps/web/src/app/features/lists/lists.component.ts` | role-match |
| `apps/web/src/app/features/settings/settings.component.ts` | component | CRUD | `apps/web/src/app/features/deals/deals.component.ts` | exact |
| `apps/web/src/app/features/settings/settings.component.spec.ts` | test | request-response | `apps/web/src/app/features/deals/deals.component.spec.ts` | exact |
| `apps/web/src/app/features/settings/services/settings.service.ts` | service | CRUD | `apps/web/src/app/features/deals/services/deals.service.ts` | exact |
| `apps/web/src/app/features/settings/services/settings.service.spec.ts` | test | request-response | `apps/web/src/app/features/deals/services/deals.service.spec.ts` | exact |
| `apps/web/src/app/features/settings/services/web-push.service.ts` | service | request-response | `apps/web/src/app/features/lists/scanner/barcode-detector.service.ts` | role-match |
| `apps/web/src/app/features/settings/services/web-push.service.spec.ts` | test | request-response | `apps/web/src/app/features/lists/services/lists.service.spec.ts` | role-match |
| `apps/web/src/app/features/settings/components/push-preferences.component.ts` | component | request-response | `apps/web/src/app/features/hub/hub.component.ts` | role-match |
| `apps/web/src/app/features/settings/components/member-roster.component.ts` | component | request-response | `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts` | role-match |
| `apps/web/src/app/features/settings/components/member-invite-dialog.component.ts` | component | request-response | `apps/web/src/app/features/deals/dialogs/deal-detail-modal.component.ts` | exact |
| `apps/web/src/app/features/settings/components/danger-zone-dialog.component.ts` | component | request-response | `apps/web/src/app/features/lists/dialogs/confirm-action-dialog.component.ts` | exact |

---

## Pattern Assignments

### 1. `apps/web/src/app/app.routes.ts` (config, request-response)

**Analog:** `apps/web/src/app/app.routes.ts`

**Imports pattern** (lines 1-3):
```typescript
import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { ShellComponent } from './shell/shell.component';
```

**Core Routing Pattern** (lines 14-72):
Lazy-loads standalone components within the `ShellComponent` layout guard:
```typescript
export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    component: ShellComponent,
    children: [
      {
        path: 'meals',
        loadComponent: () =>
          import('./features/meals/meals.component').then((m) => m.MealsComponent),
        data: { title: 'Meal Planner' },
      },
      {
        path: 'bills',
        loadComponent: () =>
          import('./features/bills/bills.component').then((m) => m.BillsComponent),
        data: { title: 'Bills & Subscriptions' },
      },
      {
        path: 'bills/:id',
        loadComponent: () =>
          import('./features/bills/bill-detail/bill-detail.component').then(
            (m) => m.BillDetailComponent,
          ),
        data: { title: 'Bill Details' },
      },
      {
        path: 'chores',
        loadComponent: () =>
          import('./features/chores/chores.component').then((m) => m.ChoresComponent),
        data: { title: 'Household Chores' },
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
        data: { title: 'Household Settings' },
      },
      {
        path: 'hub',
        loadComponent: () => import('./features/hub/hub.component').then((m) => m.HubComponent),
        data: { title: 'Household Hub' },
      },
    ],
  },
];
```

---

### 2. Primary Tabs Views: `meals.component.ts` & `chores.component.ts` (component, request-response)

**Analog:** `apps/web/src/app/features/deals/deals.component.ts`

**Imports pattern** (lines 1-21):
```typescript
import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
  type OnInit,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
```

**Primary Tabs & URL Sync Pattern** (lines 236-290):
Synchronizes `mat-tab-group` with query parameter (`?tab=planner` vs `?tab=recipes`, or `?tab=chores` vs `?tab=errands`) and resets viewport scroll position on tab switch:
```typescript
export class MealsComponent implements OnInit, OnDestroy {
  readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  readonly selectedTabIndex = signal<number>(0);

  private querySub?: { unsubscribe(): void };

  ngOnInit(): void {
    this.querySub = this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab');
      this.selectedTabIndex.set(tab === 'recipes' ? 1 : 0);
    });
  }

  onTabChange(index: number): void {
    this.selectedTabIndex.set(index);
    const tabParam = index === 1 ? 'recipes' : 'planner';
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: tabParam },
      queryParamsHandling: 'merge',
    });
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }
}
```

---

### 3. Responsive Modal Launcher: `meal-modal.service.ts` (service, request-response)

**Analog:** `apps/web/src/app/features/deals/services/deal-modal.service.ts`

**Imports pattern** (lines 1-6):
```typescript
import { Injectable, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { COMPACT_BREAKPOINT } from '../../../shell/shell.component';
```

**Responsive Sheet vs Dialog Pattern** (lines 27-44):
Opens `MatBottomSheet` on compact screens (`<600px`) and centered `MatDialog` (`560px` max-width) on desktop viewports (`>=600px`):
```typescript
@Injectable({ providedIn: 'root' })
export class MealModalService {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly dialog = inject(MatDialog);

  openMealPlacement(data: MealPlacementData) {
    const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    if (isMobile) {
      const sheetRef = this.bottomSheet.open(MealPlacementDialogComponent, {
        data,
        panelClass: 'meal-placement-bottom-sheet',
      });
      return sheetRef.afterDismissed();
    } else {
      const dialogRef = this.dialog.open(MealPlacementDialogComponent, {
        data,
        width: '560px',
        maxWidth: '90vw',
        panelClass: 'meal-placement-dialog',
      });
      return dialogRef.afterClosed();
    }
  }
}
```

---

### 4. Dual-Mode Responsive Dialog / Sheet Component: `meal-placement-dialog.component.ts` & `member-invite-dialog.component.ts` (component, CRUD)

**Analog:** `apps/web/src/app/features/deals/dialogs/deal-detail-modal.component.ts`

**Dual-Injection Pattern** (lines 323-333, 383-390):
Safely injects either `MatDialogRef` or `MatBottomSheetRef` depending on how it was invoked:
```typescript
import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';

@Component({
  selector: 'app-meal-placement-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ...
})
export class MealPlacementDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<MealPlacementDialogComponent>, {
    optional: true,
  });
  private readonly bottomSheetRef = inject(MatBottomSheetRef<MealPlacementDialogComponent>, {
    optional: true,
  });
  private readonly dialogData = inject<MealPlacementData>(MAT_DIALOG_DATA, { optional: true });
  private readonly sheetData = inject<MealPlacementData>(MAT_BOTTOM_SHEET_DATA, { optional: true });

  readonly initialData = this.dialogData ?? this.sheetData;

  close(result?: MealPlacementResult): void {
    if (this.dialogRef) {
      this.dialogRef.close(result);
    } else if (this.bottomSheetRef) {
      this.bottomSheetRef.dismiss(result);
    }
  }
}
```

---

### 5. Domain Data Services: `meals.service.ts`, `bills.service.ts`, `chores.service.ts`, `settings.service.ts` (service, CRUD)

**Analog:** `apps/web/src/app/features/deals/services/deals.service.ts` & `apps/web/src/app/features/lists/services/lists.service.ts`

**Imports pattern** (lines 1-8):
```typescript
import { Injectable, Injector, Signal, inject, runInInjectionContext } from '@angular/core';
import { QueryClient, injectQuery, injectMutation, type CreateQueryResult } from '@tanstack/angular-query';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';
```

**Scoped Query & Mutation Pattern with Invalidation**:
```typescript
@Injectable({ providedIn: 'root' })
export class BillsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly queryClient = inject(QueryClient);
  private readonly snackbar = inject(SnackbarService);
  private readonly injector = inject(Injector);

  getBillsQuery() {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.bills(hhId) : ['inactive-bills'],
          queryFn: async ({ signal }) => {
            if (!hhId) return { bills: [], overdue: [], upcoming: [], subscriptions: [] };
            return this.api.get(`/api/households/${hhId}/bills`, billsResponseSchema, signal);
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  // 1-Tap Mark Paid with Undo toast (D-06)
  async markBillPaid(bill: Bill): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) return;

    const payment = await this.api.post(`/api/bills/${bill.id}/pay`, {}, billPaymentSchema);
    void this.queryClient.invalidateQueries({ queryKey: queryKeys.bills(hhId) });

    this.snackbar.showUndo(
      `Marked "${bill.name}" as paid. Next due date: ${bill.currentOccurrenceDate}. Tap "Undo" to revert.`,
      () => {
        void this.api.delete(`/api/bills/${bill.id}/payments/${payment.id}`).then(() => {
          void this.queryClient.invalidateQueries({ queryKey: queryKeys.bills(hhId) });
        });
      },
    );
  }
}
```

---

### 6. List Item Row with Checkbox & Strike-Through: `chore-list-row.component.ts` (component, event-driven)

**Analog:** `apps/web/src/app/features/lists/components/list-item-row.component.ts`

**Imports pattern** (lines 1-16):
```typescript
import { Component, ChangeDetectionStrategy, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
```

**Completion & Undo Interaction Pattern** (lines 23-86):
```typescript
@Component({
  selector: 'app-chore-list-row',
  standalone: true,
  imports: [CommonModule, MatCheckboxModule, MatIconModule, MatButtonModule, MatChipsModule, MatMenuModule],
  template: `
    <div class="chore-row" [class.chore-completed]="chore().isCompleted">
      <mat-checkbox
        [checked]="chore().isCompleted"
        [attr.aria-label]="checkboxAriaLabel()"
        (change)="onToggled()"
      ></mat-checkbox>
      <div class="chore-content">
        <span class="chore-title" [class.text-strikethrough]="chore().isCompleted">
          {{ chore().name }}
        </span>
        <div class="chore-metadata">
          <mat-chip class="assignee-chip">
            <mat-icon svgIcon="person" class="chip-icon"></mat-icon>
            {{ chore().currentAssigneeName }}
          </mat-chip>
          @if (chore().nextAssigneeName) {
            <span class="next-up">Next: {{ chore().nextAssigneeName }}</span>
          }
        </div>
      </div>
      <button mat-icon-button [matMenuTriggerFor]="menu" [attr.aria-label]="'More actions for ' + chore().name">
        <mat-icon svgIcon="more_vert"></mat-icon>
      </button>
      <mat-menu #menu="matMenu">
        <button mat-menu-item (click)="editChore.emit(chore())">Edit</button>
        <button mat-menu-item (click)="deleteChore.emit(chore())">Delete</button>
      </mat-menu>
    </div>
  `,
  styles: `
    .text-strikethrough {
      text-decoration: line-through;
      opacity: 0.5;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChoreListRowComponent {
  readonly chore = input.required<Chore>();
  readonly completeToggled = output<Chore>();
  readonly editChore = output<Chore>();
  readonly deleteChore = output<Chore>();

  readonly checkboxAriaLabel = computed(() =>
    `Mark chore ${this.chore().name} as completed, currently assigned to ${this.chore().currentAssigneeName}`
  );

  onToggled(): void {
    this.completeToggled.emit(this.chore());
  }
}
```

---

### 7. CDK Drag-and-Drop Rotation Editor: `chore-form-dialog.component.ts` (component, CRUD)

**Analog:** `apps/web/src/app/features/lists/components/store-group-panel.component.ts`

**Imports pattern** (lines 1-17):
```typescript
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { DragDropModule, type CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
```

**Rotation Drag Reorder Pattern** (lines 62-73):
```typescript
onDrop(event: CdkDragDrop<string[]>) {
  const current = [...this.rotationMembers()];
  moveItemInArray(current, event.previousIndex, event.currentIndex);
  this.rotationMembers.set(current);
}
```

---

### 8. Destructive Confirmation Modal: `danger-zone-dialog.component.ts` (component, request-response)

**Analog:** `apps/web/src/app/features/lists/dialogs/confirm-action-dialog.component.ts`

**Imports & Structure Pattern** (lines 1-38):
```typescript
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface ConfirmActionDialogData {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  isDestructive?: boolean;
}

@Component({
  selector: 'app-danger-zone-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title class="dialog-title">{{ data.title }}</h2>
    <mat-dialog-content class="dialog-content">
      <p class="dialog-message">{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="dialog-actions">
      <button mat-button (click)="dialogRef?.close(false)">
        {{ data.cancelLabel }}
      </button>
      <button
        mat-flat-button
        [color]="data.isDestructive ? 'warn' : 'primary'"
        (click)="dialogRef?.close(true)"
      >
        {{ data.confirmLabel }}
      </button>
    </mat-dialog-actions>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DangerZoneDialogComponent {
  readonly data: ConfirmActionDialogData = inject<ConfirmActionDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<DangerZoneDialogComponent>, { optional: true });
}
```

---

### 9. Browser Web Push Service: `web-push.service.ts` (service, request-response)

**Analog:** `apps/web/src/app/features/lists/scanner/barcode-detector.service.ts` & `apps/web/src/app/core/api/api-client.service.ts`

**Browser API Interop & Key Serialization Pattern**:
```typescript
@Injectable({ providedIn: 'root' })
export class WebPushService {
  private readonly api = inject(ApiClientService);

  async subscribeToPush(vapidPublicKey: string): Promise<PushSubscription | null> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      return null;
    }

    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: vapidPublicKey,
    });

    const json = sub.toJSON();
    if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
      throw new Error('Push subscription missing cryptographic keys');
    }

    await this.api.post('/api/users/me/push-subscriptions', {
      endpoint: json.endpoint,
      keys: {
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
      },
    });

    return sub;
  }
}
```

---

### 10. Unit Testing Pattern: Component & Service Specs

**Analog:** `apps/web/src/app/features/deals/deals.component.spec.ts`

**Vitest Angular 19 Component Test Scaffold** (lines 1-143):
```typescript
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';

describe('MealsComponent', () => {
  let fixture: ComponentFixture<MealsComponent>;
  let component: MealsComponent;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MealsComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MealsComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders successfully with default tab', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });
});
```

---

## Shared Patterns

### 1. Active Household Partitioning & Multi-Tenant Safety
**Source:** `apps/web/src/app/core/household/active-household.service.ts` (lines 35-48) & `apps/web/src/lib/api/keys.ts`  
**Apply to:** All 4 domain services (`MealsService`, `BillsService`, `ChoresService`, `SettingsService`)
```typescript
const hhId = this.household.activeHouseholdId();
return {
  queryKey: hhId ? queryKeys.mealPlan(hhId, weekSunday) : ['meal-plan', 'inactive'],
  enabled: !!hhId,
};
```

### 2. Single-Slot FIFO Undo Toast Feedback
**Source:** `apps/web/src/app/core/feedback/snackbar.service.ts` (lines 36-51)  
**Apply to:** 1-tap "Mark Paid" (D-06), chore completion (D-10), errand completion (D-12), ingredient export (D-04)
```typescript
this.snackbar.showUndo(
  `Completed "${chore.name}". Next up: ${nextMember}. Tap "Undo" to revert.`,
  () => {
    // Revert mutation and invalidate queries
  },
);
```

### 3. Material Design 3 Visual Contracts & Zero-Bespoke CSS
**Source:** `apps/web/src/app/features/deals/deals.component.ts` (lines 118-234) & `27-UI-SPEC.md`  
**Apply to:** All component templates and stylesheets
- Single `<h1>` in top chrome header (NAV-02); view headings demoted to `<h2>` or lower.
- 60/30/10 color rule: `--mat-sys-surface` (canvas 60%), `--mat-sys-surface-container-low` (cards/panels 30%), `--mat-sys-primary` (Warm Terracotta accent 10%).
- Explicit `aria-label` attribute on every icon-only or compact action button.
- Clean 1px outlines with `--mat-sys-outline-variant`.
- Zero `::ng-deep` and zero hardcoded external fonts.

---

## No Analog Found

None. All 36 files map directly to proven, git-tracked implementations across `features/deals`, `features/lists`, `core/api`, `core/household`, `core/feedback`, and `shell`.

---

## Metadata

**Analog search scope:** `apps/web/src/app/features/deals/`, `apps/web/src/app/features/lists/`, `apps/web/src/app/features/hub/`, `apps/web/src/app/core/`, `apps/web/src/app/shell/`  
**Files scanned:** 58  
**Pattern extraction date:** 2026-11-28  
**Git tracking verification:** Passed (all analogs verified git-tracked)  
