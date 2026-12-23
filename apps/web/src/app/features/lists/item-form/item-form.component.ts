import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  type OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule, type MatChipSelectionChange } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { POPULAR_BANNERS } from '../../onboarding/onboarding.component';
import {
  favoriteStoreListSchema,
  type CreateListItemRequest,
  type UpdateListItemRequest,
  type ListItem,
} from '@hestia/shared';

export interface ItemFormData {
  listId: string;
  initialStoreId?: string | null | undefined;
  preselectedStoreId?: string | null | undefined;
  item?: ListItem | null | undefined;
  itemId?: string | undefined;
  initialName?: string | undefined;
  initialQuantityNote?: string | undefined;
  initialPriceCents?: number | null | undefined;
  initialNotes?: string | undefined;
}

export type ItemFormResult =
  | { action: 'create'; data: CreateListItemRequest }
  | { action: 'edit'; itemId: string; data: UpdateListItemRequest };

export interface StoreChoice {
  id: string | null;
  name: string;
}

export interface FormControlMock<T> {
  readonly value: T;
  readonly touched: boolean;
  setValue: (val: T) => void;
  hasError: (errorName: string) => boolean;
}

export interface ItemFormControls {
  itemName: FormControlMock<string>;
  quantityNote: FormControlMock<string>;
  price: FormControlMock<number | null>;
  notes: FormControlMock<string>;
  otherStoreName: FormControlMock<string>;
}

export interface ItemFormHost {
  getItemName(): string;
  setItemName(val: string): void;
  isItemNameTouched(): boolean;
  getQuantityNote(): string;
  setQuantityNote(val: string): void;
  getPrice(): number | null;
  setPrice(val: number | null): void;
  getNotes(): string;
  setNotes(val: string): void;
  getOtherStoreName(): string;
  setOtherStoreName(val: string): void;
}

export interface ItemFormAdapter {
  readonly invalid: boolean;
  readonly valid: boolean;
  readonly controls: ItemFormControls;
  getRawValue(): {
    itemName: string;
    quantityNote: string;
    price: number | null;
    notes: string;
    otherStoreName: string;
  };
}

export class ItemFormAdapterImpl implements ItemFormAdapter {
  readonly controls: ItemFormControls;

  constructor(private readonly host: ItemFormHost) {
    const h = this.host;
    this.controls = {
      itemName: {
        get value(): string {
          return h.getItemName();
        },
        get touched(): boolean {
          return h.isItemNameTouched();
        },
        setValue: (val: string) => {
          h.setItemName(val);
        },
        hasError: (errorName: string) => {
          if (errorName === 'required') {
            return h.getItemName().trim().length === 0;
          }
          if (errorName === 'maxlength') {
            return h.getItemName().length > 200;
          }
          return false;
        },
      },
      quantityNote: {
        get value(): string {
          return h.getQuantityNote();
        },
        get touched(): boolean {
          return false;
        },
        setValue: (val: string) => {
          h.setQuantityNote(val);
        },
        hasError: () => false,
      },
      price: {
        get value(): number | null {
          return h.getPrice();
        },
        get touched(): boolean {
          return false;
        },
        setValue: (val: number | null) => {
          h.setPrice(val);
        },
        hasError: () => false,
      },
      notes: {
        get value(): string {
          return h.getNotes();
        },
        get touched(): boolean {
          return false;
        },
        setValue: (val: string) => {
          h.setNotes(val);
        },
        hasError: () => false,
      },
      otherStoreName: {
        get value(): string {
          return h.getOtherStoreName();
        },
        get touched(): boolean {
          return false;
        },
        setValue: (val: string) => {
          h.setOtherStoreName(val);
        },
        hasError: () => false,
      },
    };
  }

  get invalid(): boolean {
    return !this.valid;
  }

  get valid(): boolean {
    const name = this.host.getItemName().trim();
    return name.length > 0 && name.length <= 200;
  }

  getRawValue(): {
    itemName: string;
    quantityNote: string;
    price: number | null;
    notes: string;
    otherStoreName: string;
  } {
    return {
      itemName: this.host.getItemName(),
      quantityNote: this.host.getQuantityNote(),
      price: this.host.getPrice(),
      notes: this.host.getNotes(),
      otherStoreName: this.host.getOtherStoreName(),
    };
  }
}

@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="item-form-container">
      <h2 class="form-title mat-headline-small">
        {{ isEditing() ? 'Edit Item' : 'Add Grocery Item' }}
      </h2>

      <form (submit)="$event.preventDefault(); onSubmit()" class="form-body">
        <!-- Field 1: Auto-focused Item Name (D-13) -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Item Name</mat-label>
          <input
            matInput
            formControlName="itemName"
            [value]="itemName()"
            (input)="setItemName($any($event.target).value)"
            (blur)="itemNameTouched.set(true)"
            placeholder="e.g., Organic Whole Milk"
            cdkFocusInitial
          />
          @if (itemNameTouched() && form.controls.itemName.hasError('required')) {
            <mat-error>Enter a name.</mat-error>
          }
        </mat-form-field>

        <!-- Field 2: Store Choice Chips (D-14) -->
        <div class="store-chips-section">
          <label class="section-label mat-label-medium">Store</label>
          <mat-chip-listbox class="store-chip-set" aria-label="Select store">
            <mat-chip-option
              [selected]="selectedStoreId() === null && !isOtherStoreSelected()"
              (selectionChange)="onSelectStore(null, 'Anywhere', $event)"
            >
              Anywhere
            </mat-chip-option>

            @for (store of storeChoices(); track store.id ?? store.name) {
              <mat-chip-option
                [selected]="selectedStoreId() === store.id && !isOtherStoreSelected()"
                (selectionChange)="onSelectStore(store.id, store.name, $event)"
              >
                {{ store.name }}
              </mat-chip-option>
            }

            <mat-chip-option
              [selected]="isOtherStoreSelected()"
              (selectionChange)="onSelectOtherStore($event)"
            >
              + Other store
            </mat-chip-option>
          </mat-chip-listbox>

          @if (isOtherStoreSelected()) {
            <mat-form-field appearance="outline" class="full-width other-store-field">
              <mat-label>Other Store Name</mat-label>
              <input
                matInput
                formControlName="otherStoreName"
                [value]="otherStoreName()"
                (input)="otherStoreName.set($any($event.target).value)"
                placeholder="e.g., Local Farmers Market"
              />
            </mat-form-field>
          }
        </div>

        <!-- Collapsible More Options Accordion (D-13) -->
        <mat-expansion-panel class="more-options-panel" aria-label="Toggle additional item options">
          <mat-expansion-panel-header>
            <mat-panel-title class="mat-label-large">More options</mat-panel-title>
          </mat-expansion-panel-header>

          <div class="more-options-content">
            <div class="grid-2-col">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Quantity / Unit</mat-label>
                <input
                  matInput
                  formControlName="quantityNote"
                  [value]="quantityNote()"
                  (input)="quantityNote.set($any($event.target).value)"
                  placeholder="e.g., 2 gallons"
                />
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Estimated Price ($)</mat-label>
                <input
                  matInput
                  type="number"
                  step="0.01"
                  min="0"
                  formControlName="price"
                  [value]="price() ?? ''"
                  (input)="setPriceFromInput($any($event.target).value)"
                  placeholder="0.00"
                />
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Notes</mat-label>
              <textarea
                matInput
                formControlName="notes"
                [value]="notes()"
                (input)="notes.set($any($event.target).value)"
                rows="2"
                placeholder="Brand, aisle, or substitute notes"
              ></textarea>
            </mat-form-field>
          </div>
        </mat-expansion-panel>

        <!-- Form Action CTAs (D-15, UI-SPEC) -->
        <div class="form-actions">
          <button mat-button type="button" (click)="dismiss()">Dismiss Item Form</button>
          <button
            mat-flat-button
            color="primary"
            type="submit"
            [disabled]="form.invalid || isSubmitting()"
          >
            {{ isEditing() ? 'Save Changes' : 'Add Grocery Item' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .item-form-container {
      padding: 20px;
      box-sizing: border-box;
      max-width: 480px;
      margin: 0 auto;
    }

    .form-title {
      margin: 0 0 16px 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .form-body {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .store-chips-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .section-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .store-chip-set {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .other-store-field {
      margin-top: 8px;
    }

    .more-options-panel {
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 8px;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      overflow: hidden;
    }

    .more-options-content {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-top: 8px;
    }

    .grid-2-col {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
    }

    @media (min-width: 440px) {
      .grid-2-col {
        grid-template-columns: 1fr 1fr;
      }
    }

    .form-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 8px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemFormComponent implements OnInit, ItemFormHost {
  private readonly dialogRef = inject(MatDialogRef<ItemFormComponent>, { optional: true });
  private readonly bottomSheetRef = inject(MatBottomSheetRef<ItemFormComponent>, {
    optional: true,
  });
  private readonly dialogData = inject<ItemFormData>(MAT_DIALOG_DATA, { optional: true });
  private readonly sheetData = inject<ItemFormData>(MAT_BOTTOM_SHEET_DATA, { optional: true });
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);

  readonly data = this.dialogData ?? this.sheetData;

  readonly isEditing = computed<boolean>(() => {
    return Boolean(this.data?.item ?? this.data?.itemId);
  });

  readonly itemName = signal<string>(this.data?.item?.itemName ?? this.data?.initialName ?? '');
  readonly itemNameTouched = signal<boolean>(false);

  readonly quantityNote = signal<string>(
    this.data?.item?.quantityNote ?? this.data?.initialQuantityNote ?? '',
  );

  readonly price = signal<number | null>(
    this.data?.item?.priceCents
      ? this.data.item.priceCents / 100
      : this.data?.initialPriceCents
        ? this.data.initialPriceCents / 100
        : null,
  );

  readonly notes = signal<string>(this.data?.initialNotes ?? '');
  readonly otherStoreName = signal<string>('');

  readonly selectedStoreId = signal<string | null>(
    this.data?.initialStoreId ??
      this.data?.preselectedStoreId ??
      this.data?.item?.merchantId ??
      null,
  );
  readonly selectedStoreName = signal<string | null>(this.data?.item?.merchantName ?? null);
  readonly isOtherStoreSelected = signal<boolean>(false);
  readonly isSubmitting = signal<boolean>(false);

  readonly favoriteStores = signal<StoreChoice[]>([]);

  readonly storeChoices = computed<StoreChoice[]>(() => {
    const list = [...this.favoriteStores()];
    const currentId = this.selectedStoreId();
    const currentName = this.selectedStoreName();
    if (currentId && currentName && !list.some((s) => s.id === currentId)) {
      list.unshift({ id: currentId, name: currentName });
    }
    return list;
  });

  readonly form: ItemFormAdapter = new ItemFormAdapterImpl(this);

  ngOnInit(): void {
    void this.loadFavoriteStores();
  }

  setItemName(val: string): void {
    this.itemName.set(val);
  }

  getItemName(): string {
    return this.itemName();
  }

  isItemNameTouched(): boolean {
    return this.itemNameTouched();
  }

  getQuantityNote(): string {
    return this.quantityNote();
  }

  setQuantityNote(val: string): void {
    this.quantityNote.set(val);
  }

  getPrice(): number | null {
    return this.price();
  }

  setPrice(val: number | null): void {
    this.price.set(val);
  }

  getNotes(): string {
    return this.notes();
  }

  setNotes(val: string): void {
    this.notes.set(val);
  }

  getOtherStoreName(): string {
    return this.otherStoreName();
  }

  setOtherStoreName(val: string): void {
    this.otherStoreName.set(val);
  }

  setPriceFromInput(val: string): void {
    const num = parseFloat(val);
    this.price.set(!isNaN(num) ? num : null);
  }

  private async loadFavoriteStores(): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    if (hhId) {
      try {
        const fetched = await this.api.get(
          `/api/households/${hhId}/favorite-stores`,
          favoriteStoreListSchema,
        );
        if (fetched.length > 0) {
          this.favoriteStores.set(fetched.map((f) => ({ id: f.merchantId, name: f.merchantName })));
          return;
        }
      } catch {
        // Fallback to popular banners on offline or error
      }
    }

    this.favoriteStores.set(POPULAR_BANNERS.slice(0, 4).map((b) => ({ id: b.id, name: b.name })));
  }

  onSelectStore(id: string | null, name: string, event: MatChipSelectionChange): void {
    if (!event.isUserInput) return;
    if (event.selected) {
      this.isOtherStoreSelected.set(false);
      this.selectedStoreId.set(id);
      this.selectedStoreName.set(id === null ? null : name);
    }
  }

  onSelectOtherStore(event: MatChipSelectionChange): void {
    if (!event.isUserInput) return;
    if (event.selected) {
      this.isOtherStoreSelected.set(true);
      this.selectedStoreId.set('custom');
      this.selectedStoreName.set(null);
    }
  }

  dismiss(result?: ItemFormResult): void {
    if (this.dialogRef) this.dialogRef.close(result);
    if (this.bottomSheetRef) this.bottomSheetRef.dismiss(result);
  }

  onSubmit(): void {
    if (this.form.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    const raw = this.form.getRawValue();
    const itemName = raw.itemName.trim();
    const quantityNote = raw.quantityNote.trim() !== '' ? raw.quantityNote.trim() : null;
    const price = raw.price;
    const priceCents = price !== null && !isNaN(price) ? Math.round(price * 100) : null;

    let storeId: string | null = null;
    let storeName: string | null = null;

    if (this.isOtherStoreSelected()) {
      const customName = raw.otherStoreName.trim();
      if (customName) {
        storeName = customName;
        storeId = customName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      }
    } else {
      storeId = this.selectedStoreId();
      storeName = this.selectedStoreName();
    }

    if (!storeId || !storeName) {
      storeId = null;
      storeName = null;
    }

    if (this.isEditing()) {
      const itemId = this.data?.itemId ?? this.data?.item?.id;
      if (!itemId) {
        this.dismiss();
        return;
      }

      const updateData: UpdateListItemRequest = {
        itemName,
        quantityNote,
        priceCents,
        merchantId: storeId,
        merchantName: storeName,
      };

      const result: ItemFormResult = {
        action: 'edit',
        itemId,
        data: updateData,
      };

      this.dismiss(result);
    } else {
      const createData: CreateListItemRequest = {
        source: 'manual',
        itemName,
        quantity: null,
        quantityNote,
        priceCents,
        priceUnit: 'each',
        merchantId: storeId,
        merchantName: storeName,
      };

      const result: ItemFormResult = {
        action: 'create',
        data: createData,
      };

      this.dismiss(result);
    }
  }
}
