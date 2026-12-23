import {
  Component,
  ChangeDetectionStrategy,
  Input,
  Output,
  EventEmitter,
  signal,
  computed,
  type OnInit,
  type OnChanges,
  type SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { DragDropModule, type CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { get as idbGet, set as idbSet } from 'idb-keyval';
import type { StoreGroup, ListItem } from '@hestia/shared';
import { ListItemRowComponent } from './list-item-row.component';

@Component({
  selector: 'app-store-group-panel',
  standalone: true,
  imports: [
    CommonModule,
    MatExpansionModule,
    MatChipsModule,
    MatIconModule,
    DragDropModule,
    ListItemRowComponent,
  ],
  template: `
    @if (storeGroupData(); as group) {
      <mat-expansion-panel [expanded]="true" class="store-expansion-panel">
        <mat-expansion-panel-header class="store-panel-header">
          <mat-panel-title class="store-panel-title">
            <mat-icon
              class="store-icon"
              [svgIcon]="group.merchantId === null ? 'home' : 'shopping_cart'"
            ></mat-icon>
            <span class="store-name">{{ group.merchantName ?? 'Anywhere' }}</span>
          </mat-panel-title>

          <mat-panel-description class="store-panel-description">
            <!-- Count Chip -->
            <mat-chip class="count-chip" disabled>
              {{ group.items.length }} {{ group.items.length === 1 ? 'item' : 'items' }}
            </mat-chip>

            <!-- Subtotal in dollars (LIST-01, D-08) -->
            @if (group.subtotalCents > 0) {
              <span class="subtotal-badge">{{ subtotalDisplay() }}</span>
            }

            @if (group.unpricedCount > 0) {
              <span class="unpriced-badge">+{{ group.unpricedCount }} unpriced</span>
            }
          </mat-panel-description>
        </mat-expansion-panel-header>

        <!-- CDK Drop List for aisle reordering (D-11) -->
        <div cdkDropList class="items-drop-list" (cdkDropListDropped)="onItemDropped($event)">
          @for (item of items(); track item.id) {
            <div cdkDrag class="drag-item-wrapper">
              <app-list-item-row
                [item]="item"
                (toggleBought)="itemToggled.emit($event)"
                (editItem)="itemEditRequested.emit($event)"
              ></app-list-item-row>
            </div>
          }
        </div>
      </mat-expansion-panel>
    }
  `,
  styles: `
    :host {
      display: block;
      margin-bottom: 8px;
    }

    .store-expansion-panel {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 12px;
      box-shadow: none;
      overflow: hidden;
    }

    .store-panel-header {
      min-height: 56px;
      padding: 0 16px;
    }

    .store-panel-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
      flex: 1;
    }

    .store-icon {
      color: var(--mat-sys-primary, #8e4c32);
      width: 24px;
      height: 24px;
      flex-shrink: 0;
    }

    .store-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .store-panel-description {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      flex-wrap: wrap;
      margin: 0;
    }

    .count-chip {
      font-size: 13px;
      font-weight: 600;
      min-height: 28px;
    }

    .subtotal-badge {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface, #231a17);
      padding: 2px 8px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container, #faece7);
    }

    .unpriced-badge {
      font-size: 12px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .items-drop-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px 0;
    }

    .drag-item-wrapper {
      transition: transform 150ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 8px;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
      background-color: var(--mat-sys-surface, #fff8f6);
    }

    .cdk-drag-placeholder {
      opacity: 0.3;
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreGroupPanelComponent implements OnInit, OnChanges {
  private readonly _storeGroup = signal<StoreGroup | null>(null);
  readonly storeGroupData = this._storeGroup.asReadonly();

  @Input({ required: true })
  set storeGroup(val: StoreGroup | null) {
    this._storeGroup.set(val);
  }
  get storeGroup(): StoreGroup | null {
    return this._storeGroup();
  }

  @Input({ required: true }) listId!: string;

  @Output() readonly itemToggled = new EventEmitter<ListItem>();
  @Output() readonly itemEditRequested = new EventEmitter<ListItem>();

  readonly items = signal<ListItem[]>([]);

  readonly storeKey = computed(() => {
    const group = this._storeGroup();
    return group?.merchantId ?? 'anywhere';
  });

  readonly subtotalDisplay = computed(() => {
    const group = this._storeGroup();
    if (!group) return '$0.00';
    return `$${(group.subtotalCents / 100).toFixed(2)}`;
  });

  ngOnInit(): void {
    void this.syncAisleSequence();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['storeGroup'] && !changes['storeGroup'].firstChange) {
      void this.syncAisleSequence();
    }
  }

  private async syncAisleSequence(): Promise<void> {
    const group = this._storeGroup();
    if (!group) {
      this.items.set([]);
      return;
    }

    const key = `aisle_order_${this.listId}_${this.storeKey()}`;
    try {
      const savedOrder = await idbGet<string[]>(key);
      if (savedOrder && savedOrder.length > 0) {
        const orderMap = new Map<string, number>();
        savedOrder.forEach((id, idx) => orderMap.set(id, idx));

        const sorted = [...group.items].sort((a, b) => {
          const aIndex = orderMap.get(a.id) ?? 999999;
          const bIndex = orderMap.get(b.id) ?? 999999;
          return aIndex - bIndex;
        });
        this.items.set(sorted);
        return;
      }
    } catch {
      // Safe fallback if IDB read fails
    }

    this.items.set(group.items);
  }

  async onItemDropped(event: CdkDragDrop<ListItem[]>): Promise<void> {
    if (event.previousIndex === event.currentIndex) return;

    const current = [...this.items()];
    moveItemInArray(current, event.previousIndex, event.currentIndex);
    this.items.set(current);

    const key = `aisle_order_${this.listId}_${this.storeKey()}`;
    const orderedIds = current.map((i) => i.id);
    try {
      await idbSet(key, orderedIds);
    } catch {
      // Safe fallback if IDB write fails
    }
  }
}
