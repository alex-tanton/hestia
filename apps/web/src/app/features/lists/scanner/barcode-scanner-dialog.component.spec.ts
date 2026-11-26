import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { provideAppInitializer, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import {
  BarcodeScannerDialogComponent,
  type BarcodeScannerDialogData,
} from './barcode-scanner-dialog.component';
import { BarcodeDetectorService } from './barcode-detector.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import type { ListItem } from '@hestia/shared';

describe('BarcodeScannerDialogComponent', () => {
  let fixture: ComponentFixture<BarcodeScannerDialogComponent>;
  let component: BarcodeScannerDialogComponent;
  let compiled: HTMLElement;

  let mockDialogRef: {
    close: ReturnType<typeof vi.fn>;
  };

  let mockDetector: {
    detect: ReturnType<typeof vi.fn>;
    initDetector: ReturnType<typeof vi.fn>;
  };

  let mockApi: {
    get: ReturnType<typeof vi.fn>;
  };

  let mockTrack: {
    stop: ReturnType<typeof vi.fn>;
    applyConstraints: ReturnType<typeof vi.fn>;
  };

  let mockMediaStream: {
    getTracks: () => unknown[];
    getVideoTracks: () => unknown[];
  };

  const mockItem1: ListItem = {
    id: 'item-organic-milk',
    listId: 'list-1',
    itemName: 'Organic Whole Milk',
    normalizedName: 'organic whole milk',
    quantity: 1,
    quantityNote: '1 gallon',
    status: 'needed',
    barcode: '012345678905',
    addedBy: 'user-1',
    source: 'manual',
    merchantId: 'store-1',
    merchantName: 'Supermarket',
    dealExternalId: null,
    salePriceCents: null,
    regularPriceCents: 499,
    dealValidTo: null,
    priceUnit: 'each',
    conditionalPrice: false,
    priceCents: 499,
    originalSalePriceCents: null,
    repricedAt: null,
    contributingRecipeIds: [],
    createdAt: '2026-11-26T00:00:00Z',
  };

  const dialogData: BarcodeScannerDialogData = {
    listId: 'list-1',
    items: [mockItem1],
  };

  beforeEach(async () => {
    mockDialogRef = {
      close: vi.fn(),
    };

    mockDetector = {
      detect: vi.fn().mockResolvedValue(null),
      initDetector: vi.fn().mockResolvedValue(undefined),
    };

    mockApi = {
      get: vi.fn(),
    };

    mockTrack = {
      stop: vi.fn(),
      applyConstraints: vi.fn().mockResolvedValue(undefined),
    };

    mockMediaStream = {
      getTracks: () => [mockTrack],
      getVideoTracks: () => [mockTrack],
    };

    if (typeof navigator !== 'undefined') {
      const mediaDevicesMock = {
        getUserMedia: vi.fn().mockResolvedValue(mockMediaStream),
      };
      Object.defineProperty(navigator, 'mediaDevices', {
        value: mediaDevicesMock,
        configurable: true,
        writable: true,
      });
    }

    await TestBed.configureTestingModule({
      imports: [BarcodeScannerDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: dialogData },
        { provide: BarcodeDetectorService, useValue: mockDetector },
        { provide: ApiClientService, useValue: mockApi },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BarcodeScannerDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });

  it('renders dark HUD layout with title, dismiss button, flashlight button, and reticle (D-17, UI-SPEC)', () => {
    expect(component).toBeTruthy();
    const container = compiled.querySelector('.scanner-hud-container');
    expect(container).toBeTruthy();

    const title = compiled.querySelector('.hud-title');
    expect(title?.textContent).toContain('Scan Barcode');

    const dismissBtn = compiled.querySelector('button[aria-label="Dismiss barcode scanner"]');
    expect(dismissBtn).toBeTruthy();

    const torchBtn = compiled.querySelector('button[aria-label="Toggle camera flashlight"]');
    expect(torchBtn).toBeTruthy();

    const reticle = compiled.querySelector('.reticle-target');
    expect(reticle).toBeTruthy();
  });

  it('defaults to "Add to list" mode and switches to "Mark bought" via segmented toggle (D-17)', () => {
    expect(component.scanMode()).toBe('add');

    const toggleGroup = compiled.querySelector('mat-button-toggle-group');
    expect(toggleGroup).toBeTruthy();

    component.onScanModeChange('checkoff');
    fixture.detectChanges();

    expect(component.scanMode()).toBe('checkoff');
  });

  it('stops camera media stream tracks on component destroy to prevent stream leaks (pitfall 2)', () => {
    component.ngOnDestroy();
    expect(mockTrack.stop).toHaveBeenCalled();
  });

  it('closes dialog when dismiss button is clicked', () => {
    const dismissBtn = compiled.querySelector<HTMLButtonElement>(
      'button[aria-label="Dismiss barcode scanner"]',
    );
    dismissBtn?.click();
    expect(mockDialogRef.close).toHaveBeenCalled();
  });

  it('toggles flashlight torch on and off', () => {
    component.toggleTorch();
    expect(component.isTorchOn()).toBe(true);
    expect(mockTrack.applyConstraints).toHaveBeenCalledWith({
      advanced: [{ torch: true }],
    });

    component.toggleTorch();
    expect(component.isTorchOn()).toBe(false);
    expect(mockTrack.applyConstraints).toHaveBeenCalledWith({
      advanced: [{ torch: false }],
    });
  });

  it('queries Open Food Facts proxy and displays in-HUD confirmation card on successful read (LIST-04, D-18)', async () => {
    const mockProduct = {
      barcode: '001234567890',
      productName: 'Organic Sourdough Bread',
      brands: 'Artisan Bakery',
      quantity: '24 oz',
      imageUrl: 'https://example.com/bread.jpg',
    };
    mockApi.get.mockResolvedValue(mockProduct);

    await component.lookupBarcode('001234567890');
    fixture.detectChanges();

    expect(mockApi.get).toHaveBeenCalledWith('/api/barcodes/001234567890', expect.anything());
    expect(component.confirmedProduct()).toEqual(mockProduct);

    const card = compiled.querySelector('.product-confirm-card');
    expect(card).toBeTruthy();
    expect(card?.querySelector('.product-title')?.textContent).toContain('Organic Sourdough Bread');
    expect(card?.querySelector('.product-brand')?.textContent).toContain('Artisan Bakery');

    const confirmBtn = card?.querySelector<HTMLButtonElement>(
      'button[mat-flat-button][color="primary"]',
    );
    expect(confirmBtn?.textContent).toContain('Add to Shopping List');

    confirmBtn?.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'add',
      product: mockProduct,
    });
  });

  it('displays miss card with inline product name input when lookup returns 404 (D-19)', async () => {
    mockApi.get.mockRejectedValue(new Error('404 Product not found'));

    await component.lookupBarcode('999999999999');
    fixture.detectChanges();

    expect(component.isMissed()).toBe(true);
    expect(component.missedBarcode()).toBe('999999999999');

    const missCard = compiled.querySelector('.miss-card');
    expect(missCard).toBeTruthy();
    expect(missCard?.querySelector('mat-card-title')?.textContent).toContain('Product not found');

    component.missedProductName.set('Fresh Bagels');
    fixture.detectChanges();

    const saveBtn = missCard?.querySelector<HTMLButtonElement>(
      'button[mat-flat-button][color="primary"]',
    );
    expect(saveBtn?.textContent).toContain('Save Changes');

    saveBtn?.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'add',
      product: {
        barcode: '999999999999',
        productName: 'Fresh Bagels',
        brands: null,
        quantity: null,
        imageUrl: null,
      },
    });
  });

  it('matches item on active list in "Mark bought" mode and marks item bought (D-17)', async () => {
    component.onScanModeChange('checkoff');
    fixture.detectChanges();

    await component.handleBarcodeScanned('012345678905');
    fixture.detectChanges();

    expect(component.matchedItem()).toEqual(mockItem1);

    const card = compiled.querySelector('.product-confirm-card');
    expect(card).toBeTruthy();

    const markBoughtBtn = card?.querySelector<HTMLButtonElement>(
      'button[mat-flat-button][color="primary"]',
    );
    expect(markBoughtBtn?.textContent).toContain('Mark Bought');

    markBoughtBtn?.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'checkoff',
      item: mockItem1,
    });
  });

  it('notifies user when scanned item does not match any items in "Mark bought" mode (D-17)', async () => {
    component.onScanModeChange('checkoff');
    fixture.detectChanges();

    const unlistedProduct = {
      barcode: '987654321098',
      productName: 'Avocado Oil',
      brands: 'Pure Gold',
      quantity: '500 ml',
      imageUrl: null,
    };
    mockApi.get.mockResolvedValue(unlistedProduct);

    await component.lookupBarcode('987654321098');
    fixture.detectChanges();

    expect(component.matchedItem()).toBeNull();
    expect(component.itemNotOnListMessage()).toContain(
      '"Avocado Oil" does not match any items on this shopping list.',
    );
  });

  it('supports typing barcode manually through manual input tab (D-19)', async () => {
    const mockProduct = {
      barcode: '55512345',
      productName: 'Tomato Sauce',
      brands: 'Campbells',
      quantity: '14 oz',
      imageUrl: null,
    };
    mockApi.get.mockResolvedValue(mockProduct);

    component.enableManualMode();
    fixture.detectChanges();

    expect(component.isManualMode()).toBe(true);
    expect(compiled.querySelector('.manual-input-container')).toBeTruthy();

    component.manualCode.set('55512345');
    fixture.detectChanges();

    await component.submitManualCode();
    fixture.detectChanges();

    expect(component.isManualMode()).toBe(false);
    expect(mockApi.get).toHaveBeenCalledWith('/api/barcodes/55512345', expect.anything());
    expect(component.confirmedProduct()).toEqual(mockProduct);
  });

  it('displays camera permission denied banner when getUserMedia fails with NotAllowedError (UI-SPEC)', async () => {
    const error = new Error('Permission denied');
    error.name = 'NotAllowedError';
    navigator.mediaDevices.getUserMedia = vi.fn().mockRejectedValue(error);

    await component.initCamera();
    fixture.detectChanges();

    expect(component.cameraError()).toBe('denied');
    const errorBanner = compiled.querySelector('.camera-error-banner');
    expect(errorBanner).toBeTruthy();
    expect(errorBanner?.textContent).toContain(
      'Camera access blocked: Camera permissions are denied.',
    );
  });
});
