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
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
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
import { barcodeProductSchema, type BarcodeProduct, type ListItem } from '@hestia/shared';

export interface BarcodeScannerDialogData {
  listId?: string;
  items?: ListItem[];
}

export type BarcodeScannerResult =
  { action: 'add'; product: BarcodeProduct } | { action: 'checkoff'; item: ListItem };

@Component({
  selector: 'app-barcode-scanner-dialog',
  standalone: true,
  imports: [
    CommonModule,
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
        <button
          mat-icon-button
          (click)="close()"
          aria-label="Dismiss barcode scanner"
          class="dismiss-btn"
        >
          <mat-icon svgIcon="close"></mat-icon>
        </button>
        <h1 class="hud-title">Scan Barcode</h1>
        <button
          mat-icon-button
          (click)="toggleTorch()"
          aria-label="Toggle camera flashlight"
          class="torch-btn"
        >
          <mat-icon svgIcon="flash_on"></mat-icon>
        </button>
      </header>

      <!-- Mode Segmented Button (D-17) -->
      <div class="mode-toggle-bar">
        <mat-button-toggle-group
          [value]="scanMode()"
          (change)="onScanModeChange($event.value)"
          aria-label="Select scanner mode: Add to list or Mark bought"
        >
          <mat-button-toggle value="add">Add to list</mat-button-toggle>
          <mat-button-toggle value="checkoff">Mark bought</mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <!-- Viewfinder / Camera / Manual Mode Container -->
      <div class="viewfinder-container">
        @if (!isManualMode()) {
          <video #videoElement class="camera-stream" playsinline autoplay muted></video>

          @if (cameraError()) {
            <div class="camera-error-banner" role="alert">
              @if (cameraError() === 'denied') {
                <p class="error-text">
                  Camera access blocked: Camera permissions are denied. Enable camera access in your
                  browser settings to scan barcodes, or tap "Type Code Manually".
                </p>
              } @else {
                <p class="error-text">
                  Camera unavailable: No video capture device was detected on this device. Tap "Type
                  Code Manually" to enter barcode numbers directly.
                </p>
              }
              <button mat-flat-button color="primary" (click)="enableManualMode()">
                Type Code Manually
              </button>
            </div>
          } @else {
            <!-- 280x280 Reticle Target with Warm Terracotta Corner Brackets (D-17, UI-SPEC) -->
            <div class="reticle-target">
              <div class="reticle-corner corner-tl"></div>
              <div class="reticle-corner corner-tr"></div>
              <div class="reticle-corner corner-bl"></div>
              <div class="reticle-corner corner-br"></div>
              @if (isLookingUp()) {
                <div class="reticle-spinner-wrap">
                  <mat-spinner diameter="48"></mat-spinner>
                </div>
              }
            </div>
          }
        } @else {
          <!-- Manual Barcode Input Tab (D-19) -->
          <div class="manual-input-container">
            <h2 class="manual-title">Type Code Manually</h2>
            <mat-form-field appearance="outline" class="manual-code-field">
              <mat-label>Barcode Number</mat-label>
              <input
                matInput
                [value]="manualCode()"
                (input)="onManualCodeInput($event)"
                placeholder="e.g., 012345678905"
                (keydown.enter)="submitManualCode()"
              />
            </mat-form-field>
            <div class="manual-actions">
              <button
                mat-flat-button
                color="primary"
                [disabled]="!manualCode().trim() || isLookingUp()"
                (click)="submitManualCode()"
              >
                Lookup Barcode
              </button>
              <button mat-button (click)="disableManualMode()">Back to Camera</button>
            </div>
          </div>
        }
      </div>

      <!-- Manual Mode Shortcut Button below Viewfinder if camera is active -->
      @if (!isManualMode() && !cameraError() && !confirmedProduct() && !isMissed()) {
        <div class="manual-tab-launcher">
          <button mat-button class="manual-tab-btn" (click)="enableManualMode()">
            Type Code Manually
          </button>
        </div>
      }

      <!-- In-HUD Product Confirmation Card (D-18) -->
      @if (confirmedProduct(); as prod) {
        <mat-card appearance="outlined" class="product-confirm-card">
          <div class="confirm-card-content">
            @if (prod.imageUrl) {
              <img
                [src]="prod.imageUrl"
                [alt]="prod.productName ?? 'Product photo'"
                class="product-thumb"
              />
            } @else {
              <div class="product-thumb-placeholder">
                <mat-icon svgIcon="shopping_cart"></mat-icon>
              </div>
            }
            <div class="product-info">
              <h2 class="product-title">{{ prod.productName || 'Unknown Product' }}</h2>
              <p class="product-meta">
                @if (prod.brands) {
                  <span class="product-brand">{{ prod.brands }}</span>
                }
                @if (prod.quantity) {
                  <span class="product-qty"> · {{ prod.quantity }}</span>
                }
                @if (!prod.brands && !prod.quantity) {
                  <span class="product-barcode">Barcode: {{ prod.barcode }}</span>
                }
              </p>
              @if (itemNotOnListMessage()) {
                <p class="not-on-list-warning">{{ itemNotOnListMessage() }}</p>
              }
            </div>
          </div>
          <mat-card-actions class="confirm-actions">
            <button mat-button (click)="scanNext()">Scan Next Barcode</button>
            @if (scanMode() === 'add') {
              <button mat-flat-button color="primary" (click)="confirmProduct()">
                Add to Shopping List
              </button>
            } @else {
              <button
                mat-flat-button
                color="primary"
                [disabled]="!matchedItem()"
                (click)="confirmMarkBought()"
              >
                Mark Bought
              </button>
            }
          </mat-card-actions>
        </mat-card>
      }

      <!-- In-HUD Miss / Unknown Product Prompt (D-19, UI-SPEC) -->
      @if (isMissed()) {
        <mat-card appearance="outlined" class="product-confirm-card miss-card">
          <mat-card-header>
            <mat-card-title>Product not found</mat-card-title>
            <mat-card-subtitle>
              No product details found for barcode {{ missedBarcode() }}. Type the product name
              above and tap "Save Changes" to add it anyway.
            </mat-card-subtitle>
          </mat-card-header>
          <div class="miss-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Product Name</mat-label>
              <input
                matInput
                [value]="missedProductName()"
                (input)="onMissedNameInput($event)"
                placeholder="e.g., Organic Honey Crisp Apples"
                (keydown.enter)="confirmMissedProduct()"
              />
            </mat-form-field>
          </div>
          <mat-card-actions class="confirm-actions">
            <button mat-button (click)="scanNext()">Scan Next Barcode</button>
            <button
              mat-flat-button
              color="primary"
              [disabled]="!missedProductName().trim()"
              (click)="confirmMissedProduct()"
            >
              Save Changes
            </button>
          </mat-card-actions>
        </mat-card>
      }
    </div>
  `,
  styles: `
    .scanner-hud-container {
      position: fixed;
      inset: 0;
      background: #000000;
      color-scheme: dark;
      display: flex;
      flex-direction: column;
      z-index: 1000;
      overflow: hidden;
      color: #ffffff;
    }

    .hud-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      z-index: 10;
    }

    .hud-title {
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: #ffffff;
      margin: 0;
    }

    .mode-toggle-bar {
      display: flex;
      justify-content: center;
      padding: 8px 16px;
      z-index: 10;
      background: rgba(0, 0, 0, 0.5);
    }

    .viewfinder-container {
      flex: 1;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background: #000000;
    }

    .camera-stream {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .reticle-target {
      position: relative;
      width: 280px;
      height: 280px;
      border: 2px dashed rgba(255, 255, 255, 0.4);
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
    }

    .reticle-corner {
      position: absolute;
      width: 28px;
      height: 28px;
      border-color: var(--mat-sys-primary, #8e4c32);
    }

    .corner-tl {
      top: -2px;
      left: -2px;
      border-top: 4px solid;
      border-left: 4px solid;
    }

    .corner-tr {
      top: -2px;
      right: -2px;
      border-top: 4px solid;
      border-right: 4px solid;
    }

    .corner-bl {
      bottom: -2px;
      left: -2px;
      border-bottom: 4px solid;
      border-left: 4px solid;
    }

    .corner-br {
      bottom: -2px;
      right: -2px;
      border-bottom: 4px solid;
      border-right: 4px solid;
    }

    .reticle-spinner-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .camera-error-banner {
      position: relative;
      z-index: 5;
      max-width: 440px;
      margin: 16px;
      padding: 24px;
      background: rgba(35, 26, 23, 0.95);
      border: 1px solid var(--mat-sys-outline-variant, #52433e);
      border-radius: 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 16px;
      align-items: center;
    }

    .error-text {
      font-size: 15px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface, #f1dfda);
      margin: 0;
    }

    .manual-tab-launcher {
      display: flex;
      justify-content: center;
      padding: 8px 16px 16px;
      z-index: 10;
    }

    .manual-tab-btn {
      color: #ffb59d;
      --mdc-text-button-label-text-color: #ffb59d;
    }

    .manual-input-container {
      position: relative;
      z-index: 5;
      width: 100%;
      max-width: 440px;
      margin: 16px;
      padding: 24px;
      background: rgba(35, 26, 23, 0.95);
      border: 1px solid var(--mat-sys-outline-variant, #52433e);
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-sizing: border-box;
    }

    .manual-title {
      font-size: 20px;
      font-weight: 600;
      margin: 0;
      color: var(--mat-sys-on-surface, #f1dfda);
    }

    .manual-code-field {
      width: 100%;
    }

    .manual-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }

    .product-confirm-card {
      position: absolute;
      bottom: 24px;
      left: 16px;
      right: 16px;
      max-width: 600px;
      margin: 0 auto;
      background-color: var(--mat-sys-surface-container-high, #322825);
      border: 1px solid var(--mat-sys-outline-variant, #52433e);
      border-radius: 16px;
      z-index: 20;
      color: var(--mat-sys-on-surface, #f1dfda);
    }

    .confirm-card-content {
      display: flex;
      gap: 16px;
      padding: 16px 16px 8px;
      align-items: center;
    }

    .product-thumb {
      width: 72px;
      height: 72px;
      border-radius: 8px;
      object-fit: cover;
      background: #000000;
      flex-shrink: 0;
    }

    .product-thumb-placeholder {
      width: 72px;
      height: 72px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container, #271e1b);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: var(--mat-sys-on-surface-variant, #a08c86);
    }

    .product-info {
      flex: 1;
      min-width: 0;
    }

    .product-title {
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 4px;
      color: var(--mat-sys-on-surface, #f1dfda);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .product-meta {
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant, #a08c86);
      margin: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .not-on-list-warning {
      font-size: 13px;
      color: var(--mat-sys-error, #ffb4ab);
      margin: 4px 0 0;
    }

    .miss-card {
      padding-top: 8px;
    }

    .miss-form {
      padding: 0 16px;
    }

    .full-width {
      width: 100%;
    }

    .confirm-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 8px 16px 16px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarcodeScannerDialogComponent implements OnInit, OnDestroy {
  @ViewChild('videoElement') videoRef?: ElementRef<HTMLVideoElement>;

  readonly dialogRef = inject(MatDialogRef<BarcodeScannerDialogComponent>);
  readonly dialogData = inject<BarcodeScannerDialogData | null>(MAT_DIALOG_DATA, {
    optional: true,
  });
  private readonly detector = inject(BarcodeDetectorService);
  private readonly api = inject(ApiClientService);

  private stream?: MediaStream | undefined;
  private scanTimer?: number | undefined;

  readonly scanMode = signal<'add' | 'checkoff'>('add');
  readonly isLookingUp = signal(false);
  readonly isTorchOn = signal(false);
  readonly cameraError = signal<'denied' | 'unavailable' | null>(null);
  readonly isManualMode = signal(false);
  readonly manualCode = signal('');

  readonly confirmedProduct = signal<BarcodeProduct | null>(null);
  readonly matchedItem = signal<ListItem | null>(null);
  readonly itemNotOnListMessage = signal<string | null>(null);

  readonly isMissed = signal(false);
  readonly missedBarcode = signal('');
  readonly missedProductName = signal('');

  ngOnInit(): void {
    void this.initCamera();
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }

  async initCamera(): Promise<void> {
    if ('mediaDevices' in navigator) {
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
        if (this.videoRef?.nativeElement) {
          this.videoRef.nativeElement.srcObject = this.stream;
          void this.videoRef.nativeElement.play().catch(() => null);
        }
        this.cameraError.set(null);
        this.startDecodingLoop();
      } catch (err: unknown) {
        const errorName = err instanceof Error ? err.name : '';
        if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
          this.cameraError.set('denied');
        } else {
          this.cameraError.set('unavailable');
        }
      }
    } else {
      this.cameraError.set('unavailable');
    }
  }

  stopCamera(): void {
    if (this.scanTimer !== undefined) {
      clearInterval(this.scanTimer);
      this.scanTimer = undefined;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        track.stop();
      });
      this.stream = undefined;
    }
  }

  private startDecodingLoop(): void {
    if (this.scanTimer !== undefined) {
      clearInterval(this.scanTimer);
    }
    this.scanTimer = window.setInterval(() => {
      void (async () => {
        if (
          this.isLookingUp() ||
          this.confirmedProduct() !== null ||
          this.isMissed() ||
          this.isManualMode() ||
          !this.videoRef?.nativeElement
        ) {
          return;
        }

        const code = await this.detector.detect(this.videoRef.nativeElement);
        if (code) {
          triggerScanSuccessFeedback();
          await this.handleBarcodeScanned(code);
        }
      })();
    }, 200);
  }

  async handleBarcodeScanned(code: string): Promise<void> {
    if (this.scanMode() === 'checkoff') {
      const directMatch = this.findMatchingListItem(code);
      if (directMatch) {
        this.matchedItem.set(directMatch);
        this.confirmedProduct.set({
          barcode: code,
          productName: directMatch.itemName,
          brands: null,
          quantity: directMatch.quantityNote,
          imageUrl: null,
        });
        return;
      }
    }

    await this.lookupBarcode(code);
  }

  async lookupBarcode(barcode: string): Promise<void> {
    this.isLookingUp.set(true);
    this.isMissed.set(false);
    this.itemNotOnListMessage.set(null);

    try {
      const product = await this.api.get<BarcodeProduct>(
        `/api/barcodes/${barcode}`,
        barcodeProductSchema,
      );
      this.confirmedProduct.set(product);

      if (this.scanMode() === 'checkoff') {
        const matched = this.findMatchingListItem(barcode, product.productName);
        if (matched) {
          this.matchedItem.set(matched);
        } else {
          this.itemNotOnListMessage.set(
            `"${product.productName ?? barcode}" does not match any items on this shopping list.`,
          );
        }
      }
    } catch {
      // 404 or lookup failure
      if (this.scanMode() === 'checkoff') {
        const matched = this.findMatchingListItem(barcode);
        if (matched) {
          this.matchedItem.set(matched);
          this.confirmedProduct.set({
            barcode,
            productName: matched.itemName,
            brands: null,
            quantity: matched.quantityNote,
            imageUrl: null,
          });
          return;
        }
      }
      this.isMissed.set(true);
      this.missedBarcode.set(barcode);
      this.missedProductName.set('');
    } finally {
      this.isLookingUp.set(false);
    }
  }

  private findMatchingListItem(barcode: string, productName?: string | null): ListItem | null {
    const items = this.dialogData?.items ?? [];
    // 1. Direct barcode match on needed items first
    const byBarcode = items.find((i) => i.barcode === barcode && i.status === 'needed');
    if (byBarcode) return byBarcode;

    // 2. Barcode match on any item
    const byBarcodeAny = items.find((i) => i.barcode === barcode);
    if (byBarcodeAny) return byBarcodeAny;

    // 3. Name match if product name is provided
    if (productName) {
      const norm = productName.trim().toLowerCase();
      const byName = items.find(
        (i) => i.normalizedName === norm || i.itemName.toLowerCase() === norm,
      );
      if (byName) return byName;
    }

    return null;
  }

  onScanModeChange(mode: 'add' | 'checkoff'): void {
    this.scanMode.set(mode);
    this.scanNext();
  }

  enableManualMode(): void {
    this.isManualMode.set(true);
    this.manualCode.set('');
  }

  disableManualMode(): void {
    this.isManualMode.set(false);
    this.manualCode.set('');
  }

  onManualCodeInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.manualCode.set(target?.value ?? '');
  }

  onMissedNameInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.missedProductName.set(target?.value ?? '');
  }

  async submitManualCode(): Promise<void> {
    const code = this.manualCode().trim();
    if (!code) return;
    this.isManualMode.set(false);
    triggerScanSuccessFeedback();
    await this.handleBarcodeScanned(code);
  }

  scanNext(): void {
    this.confirmedProduct.set(null);
    this.matchedItem.set(null);
    this.itemNotOnListMessage.set(null);
    this.isMissed.set(false);
    this.missedBarcode.set('');
    this.missedProductName.set('');
  }

  confirmProduct(): void {
    const prod = this.confirmedProduct();
    if (prod) {
      this.dialogRef.close({ action: 'add', product: prod });
    }
  }

  confirmMissedProduct(): void {
    const name = this.missedProductName().trim();
    if (!name) return;
    const prod: BarcodeProduct = {
      barcode: this.missedBarcode() || 'manual',
      productName: name,
      brands: null,
      quantity: null,
      imageUrl: null,
    };
    this.dialogRef.close({ action: 'add', product: prod });
  }

  confirmMarkBought(): void {
    const matched = this.matchedItem();
    if (matched) {
      this.dialogRef.close({ action: 'checkoff', item: matched });
    }
  }

  close(): void {
    this.dialogRef.close();
  }

  toggleTorch(): void {
    const track = this.stream?.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      this.isTorchOn.set(!this.isTorchOn());
      void track
        .applyConstraints({
          advanced: [{ torch: this.isTorchOn() } as unknown as MediaTrackConstraintSet],
        })
        .catch(() => {
          // Torch not supported on this device/browser
        });
    }
  }
}
