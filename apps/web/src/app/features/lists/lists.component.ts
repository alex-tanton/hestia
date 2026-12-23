import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  type OnInit,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { COMPACT_BREAKPOINT } from '../../shell/shell.component';
import { ListsService } from './services/lists.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { StoreGroupPanelComponent } from './components/store-group-panel.component';
import { EmptyListCardComponent } from './components/empty-list-card.component';
import { ListHeaderMenuComponent } from './components/list-header-menu.component';
import { ListSwitcherSheetComponent } from './components/list-switcher-sheet.component';
import { ConfirmActionDialogComponent } from './dialogs/confirm-action-dialog.component';
import {
  BarcodeScannerDialogComponent,
  type BarcodeScannerResult,
} from './scanner/barcode-scanner-dialog.component';
import {
  ItemFormComponent,
  type ItemFormData,
  type ItemFormResult,
} from './item-form/item-form.component';
import type { ListItem, StoreGroup } from '@hestia/shared';

interface TeardownLogic {
  unsubscribe(): void;
}

@Component({
  selector: 'app-lists',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatExpansionModule,
    MatDividerModule,
    StoreGroupPanelComponent,
    EmptyListCardComponent,
    ListHeaderMenuComponent,
  ],
  template: `
    <div class="lists-container">
      <!-- List Header Chrome (D-01, D-02) -->
      <header class="list-header">
        @if (!isMobile()) {
          <button
            mat-button
            class="list-title-btn"
            [matMenuTriggerFor]="desktopListMenu"
            aria-label="Switch active shopping list"
          >
            <span class="list-title-text">{{ activeListName() }}</span>
            <mat-icon svgIcon="expand_more"></mat-icon>
          </button>

          <mat-menu #desktopListMenu="matMenu" class="desktop-list-menu">
            <div class="menu-heading">Household Shopping Lists</div>
            <mat-divider></mat-divider>
            @for (list of activeLists(); track list.id) {
              <button mat-menu-item (click)="onSelectList(list.id)">
                <mat-icon svgIcon="checklist"></mat-icon>
                <span>{{ list.name }} ({{ list.itemCount }})</span>
                @if (list.id === currentListId()) {
                  <mat-icon svgIcon="check" class="selected-check"></mat-icon>
                }
              </button>
            } @empty {
              <div class="menu-empty">No other lists found</div>
            }
            @if (archivedLists().length > 0) {
              <mat-divider></mat-divider>
              <button mat-menu-item [matMenuTriggerFor]="archivedSubMenu">
                <mat-icon svgIcon="receipt_long"></mat-icon>
                <span>Archived ({{ archivedLists().length }})</span>
              </button>
            }
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="onCreateList()">
              <mat-icon svgIcon="add"></mat-icon>
              <span>Create Shopping List</span>
            </button>
          </mat-menu>

          <mat-menu #archivedSubMenu="matMenu">
            @for (archived of archivedLists(); track archived.id) {
              <button mat-menu-item (click)="onRestoreList(archived.id)">
                <mat-icon svgIcon="undo"></mat-icon>
                <span>{{ archived.name }} (Tap to restore)</span>
              </button>
            }
          </mat-menu>
        } @else {
          <button
            mat-button
            class="list-title-btn"
            aria-label="Switch active shopping list"
            (click)="onOpenListSwitcher()"
          >
            <span class="list-title-text">{{ activeListName() }}</span>
            <mat-icon svgIcon="expand_more"></mat-icon>
          </button>
        }

        <div class="header-actions">
          <button mat-icon-button aria-label="Open barcode scanner" (click)="onOpenScanner()">
            <mat-icon svgIcon="qr_code_scanner"></mat-icon>
          </button>

          <app-list-header-menu
            (renameList)="onRenameList()"
            (clearBought)="onClearBought()"
            (archiveList)="onArchiveList()"
            (deleteList)="onDeleteList()"
          ></app-list-header-menu>
        </div>
      </header>

      <!-- Loading State -->
      @if (isLoading()) {
        <div class="loading-state" role="status" aria-label="Loading shopping list">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else {
        @if (listDetail(); as detail) {
          @if (isListEmpty()) {
            <!-- Empty List State (D-05) -->
            <app-empty-list-card
              (addItem)="openItemForm()"
              (scanBarcode)="onOpenScanner()"
            ></app-empty-list-card>
          } @else {
            <div class="list-content">
              <!-- Store Group Accordion Panels (LIST-01, D-08, D-10) -->
              <div class="store-accordion-container">
                <mat-accordion multi>
                  @for (group of sortedStoreGroups(); track group.merchantId ?? 'anywhere') {
                    <app-store-group-panel
                      [storeGroup]="group"
                      [listId]="detail.id"
                      (itemToggled)="onToggleItem(detail.id, $event)"
                      (itemEditRequested)="openEditItemModal($event)"
                    ></app-store-group-panel>
                  }
                </mat-accordion>
              </div>
            </div>
          }
        }
      }

      <!-- Bottom Right Primary FAB (D-12) -->
      <button
        mat-fab
        color="primary"
        class="primary-fab"
        [class.mobile-fab]="isMobile()"
        aria-label="Add grocery item"
        (click)="openItemForm()"
      >
        <mat-icon svgIcon="add"></mat-icon>
      </button>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100%;
    }

    .lists-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 16px;
      box-sizing: border-box;
    }

    @media (min-width: 600px) {
      .lists-container {
        padding: 24px;
      }
    }

    .list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      gap: 8px;
    }

    .list-title-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 0 8px;
      font-size: 20px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
      max-width: calc(100% - 100px);
    }

    .list-title-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .loading-state {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 200px;
    }

    .primary-fab {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 100;
    }

    .primary-fab.mobile-fab {
      right: 16px;
      bottom: 96px;
    }

    .menu-heading {
      padding: 8px 16px;
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant);
    }

    .selected-check {
      color: var(--mat-sys-primary);
      margin-left: auto;
    }

    .menu-empty {
      padding: 8px 16px;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListsComponent implements OnInit, OnDestroy {
  readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  readonly breakpointObserver = inject(BreakpointObserver);
  readonly listsService = inject(ListsService);
  readonly householdService = inject(ActiveHouseholdService);
  readonly dialog = inject(MatDialog);
  readonly bottomSheet = inject(MatBottomSheet);
  readonly snackbar = inject(SnackbarService);

  private readonly breakpointSub: TeardownLogic;
  private readonly routeParamSub: TeardownLogic;

  readonly isMobile = signal<boolean>(false);

  readonly listDetail = computed(() => this.listsService.activeListQuery.data());
  readonly isLoading = computed(
    () =>
      this.listsService.activeListQuery.isLoading() ||
      this.listsService.activeListQuery.isFetching(),
  );

  readonly currentListId = this.listsService.activeListId;
  readonly activeLists = computed(() => this.listsService.householdListsQuery.data() ?? []);
  readonly archivedLists = computed(() => this.listsService.archivedListsQuery.data() ?? []);

  readonly isListEmpty = computed(() => {
    const detail = this.listDetail();
    if (!detail) return false;
    return (
      detail.itemCount === 0 ||
      detail.storeGroups.length === 0 ||
      detail.storeGroups.every((g) => g.items.length === 0)
    );
  });

  readonly activeListName = computed(() => {
    const detail = this.listDetail();
    if (detail?.name) return detail.name;
    const activeId = this.listsService.activeListId();
    if (activeId) {
      const lists = this.listsService.householdListsQuery.data();
      const match = lists?.find((l) => l.id === activeId);
      if (match) return match.name;
    }
    return 'Shopping List';
  });

  readonly sortedStoreGroups = computed<StoreGroup[]>(() => {
    const detail = this.listDetail();
    if (!detail?.storeGroups) return [];
    return [...detail.storeGroups].sort((a, b) => {
      // Pinned last: merchantId === null ("Anywhere") per D-10
      if (a.merchantId === null && b.merchantId !== null) return 1;
      if (a.merchantId !== null && b.merchantId === null) return -1;
      return (a.merchantName ?? '').localeCompare(b.merchantName ?? '');
    });
  });

  constructor() {
    this.isMobile.set(this.breakpointObserver.isMatched(COMPACT_BREAKPOINT));

    this.breakpointSub = this.breakpointObserver.observe(COMPACT_BREAKPOINT).subscribe((result) => {
      this.isMobile.set(result.matches);
    });

    this.routeParamSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        void this.listsService.setActiveList(id);
      } else {
        const hhId = this.householdService.activeHouseholdId();
        if (hhId) {
          void this.listsService.resolveActiveListId(hhId);
        }
      }
    });
  }

  ngOnInit(): void {
    // Initialized in constructor subscriptions
  }

  ngOnDestroy(): void {
    this.breakpointSub.unsubscribe();
    this.routeParamSub.unsubscribe();
  }

  onOpenListSwitcher(): void {
    const sheetRef = this.bottomSheet.open(ListSwitcherSheetComponent);
    sheetRef.afterDismissed().subscribe((result: unknown) => {
      if (typeof result === 'string') {
        void this.listsService.setActiveList(result);
      } else if (
        result &&
        typeof result === 'object' &&
        'action' in result &&
        (result as { action: string }).action === 'create'
      ) {
        this.onCreateList();
      }
    });
  }

  onSelectList(listId: string): void {
    void this.listsService.setActiveList(listId);
  }

  onRestoreList(listId: string): void {
    void this.listsService.unarchiveList(listId);
  }

  onCreateList(): void {
    if (typeof window !== 'undefined' && typeof window.prompt === 'function') {
      const name = window.prompt('Enter shopping list name:');
      if (name?.trim()) {
        void this.listsService.createList(name.trim());
      }
    }
  }

  onRenameList(): void {
    const detail = this.listDetail();
    if (!detail) return;

    if (typeof window !== 'undefined' && typeof window.prompt === 'function') {
      const newName = window.prompt('Enter new list name:', detail.name);
      if (newName?.trim() && newName.trim() !== detail.name) {
        void this.listsService.renameList(detail.id, newName.trim());
      }
    }
  }

  onClearBought(): void {
    const detail = this.listDetail();
    if (!detail) return;

    const boughtCount = detail.storeGroups.reduce(
      (acc, g) => acc + g.items.filter((i) => i.status === 'bought').length,
      0,
    );

    const dialogRef = this.dialog.open(ConfirmActionDialogComponent, {
      data: {
        title: 'Clear Bought Items',
        message: `Remove ${String(boughtCount)} bought items from this list? Tap "Clear Bought Items" to proceed.`,
        confirmLabel: 'Clear Bought Items',
        cancelLabel: 'Keep Bought Items',
        isDestructive: true,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        void this.listsService.clearBoughtItems(detail.id);
        this.snackbar.showUndo(
          `${String(boughtCount)} bought items cleared. Tap "Undo" to restore.`,
          () => {
            // Undo callback
          },
        );
      }
    });
  }

  onArchiveList(): void {
    const detail = this.listDetail();
    if (!detail) return;

    void this.listsService.archiveList(detail.id);
    this.snackbar.showUndo('Shopping list archived. Tap "Undo" to restore.', () => {
      void this.listsService.unarchiveList(detail.id);
    });
  }

  onDeleteList(): void {
    const detail = this.listDetail();
    if (!detail) return;

    const dialogRef = this.dialog.open(ConfirmActionDialogComponent, {
      data: {
        title: 'Delete Shopping List',
        message: `Are you sure you want to delete "${detail.name}" and its ${String(detail.itemCount)} items? This action cannot be undone.`,
        confirmLabel: 'Delete Shopping List',
        cancelLabel: 'Keep Shopping List',
        isDestructive: true,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        void this.listsService.deleteList(detail.id);
        this.snackbar.showUndo('Shopping list deleted. Tap "Undo" to restore.', () => {
          // Undo callback
        });
        void this.router.navigate(['/lists']);
      }
    });
  }

  openBarcodeScanner(): void {
    const detail = this.listDetail();
    const allItems = detail?.storeGroups.flatMap((g) => g.items) ?? [];
    const dialogRef = this.dialog.open(BarcodeScannerDialogComponent, {
      maxWidth: '100vw',
      maxHeight: '100vh',
      width: '100%',
      height: '100%',
      panelClass: 'scanner-hud-dialog',
      data: {
        listId: this.currentListId(),
        items: allItems,
      },
    });

    dialogRef.afterClosed().subscribe((result: unknown) => {
      if (!result || typeof result !== 'object' || !('action' in result)) return;
      const activeId = this.currentListId();
      if (!activeId) return;

      const scanResult = result as BarcodeScannerResult;
      if (scanResult.action === 'add') {
        void this.listsService.addItem(activeId, {
          source: 'manual',
          itemName: scanResult.product.productName ?? 'Scanned Item',
          barcode: scanResult.product.barcode,
          quantity: null,
          quantityNote: scanResult.product.quantity ?? '',
          priceCents: null,
          priceUnit: 'each',
          merchantId: null,
          merchantName: null,
        });
      } else {
        this.onToggleItem(activeId, scanResult.item);
      }
    });
  }

  onOpenScanner(): void {
    this.openBarcodeScanner();
  }

  openItemForm(storeId?: string | null, itemToEdit?: ListItem): void {
    const activeId = this.currentListId();
    if (!activeId) return;

    const data: ItemFormData = {
      listId: activeId,
      initialStoreId: storeId ?? null,
      preselectedStoreId: storeId ?? null,
      item: itemToEdit,
      itemId: itemToEdit?.id,
      initialName: itemToEdit?.itemName,
      initialQuantityNote: itemToEdit?.quantityNote ?? '',
      initialPriceCents: itemToEdit?.priceCents ?? undefined,
    };

    if (this.isMobile()) {
      const sheetRef = this.bottomSheet.open(ItemFormComponent, {
        data,
        panelClass: 'm3-bottom-sheet',
      });
      sheetRef.afterDismissed().subscribe((result: unknown) => {
        this.handleItemFormResult(result);
      });
    } else {
      const dialogRef = this.dialog.open(ItemFormComponent, {
        data,
        width: '480px',
        panelClass: 'm3-dialog',
      });
      dialogRef.afterClosed().subscribe((result: unknown) => {
        this.handleItemFormResult(result);
      });
    }
  }

  onAddItem(): void {
    this.openItemForm();
  }

  onToggleItem(listId: string, item: ListItem): void {
    this.listsService.toggleItemBought(listId, item);
  }

  openEditItemModal(item: ListItem): void {
    this.openItemForm(item.merchantId, item);
  }

  onEditItem(item?: ListItem): void {
    this.openItemForm(item?.merchantId ?? null, item);
  }

  handleItemFormResult(result: unknown): void {
    if (!result || typeof result !== 'object') return;
    const activeId = this.currentListId();
    if (!activeId) return;

    if ('action' in result) {
      const itemResult = result as ItemFormResult;
      if (itemResult.action === 'create') {
        void this.listsService.addItem(activeId, itemResult.data);
      } else {
        void this.listsService.updateItem(activeId, itemResult.itemId, itemResult.data);
      }
    }
  }
}
