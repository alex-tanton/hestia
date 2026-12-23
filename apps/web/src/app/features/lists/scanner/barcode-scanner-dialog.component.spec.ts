import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { expect, vi } from 'vitest';
import { provideAppInitializer, inject } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconRegistry } from '@angular/material/icon';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatButtonToggleGroupHarness } from '@angular/material/button-toggle/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import {
  BarcodeScannerDialogComponent,
  type BarcodeScannerDialogData,
} from './barcode-scanner-dialog.component';
import { BarcodeDetectorService } from './barcode-detector.service';
import { triggerScanSuccessFeedback } from './scanner-feedback';
import { ApiClientService } from '../../../core/api/api-client.service';
import {
  installAudioAndVibrateMocks,
  createMockMediaStream,
  type AudioAndVibrateMockHandle,
  type MockMediaStreamHandle,
} from '../../../testing/browser-apis.mock';
import type { ListItem } from '@hestia/shared';

describe('BarcodeScannerDialogComponent', () => {
  let fixture: ComponentFixture<BarcodeScannerDialogComponent>;
  let component: BarcodeScannerDialogComponent;
  let compiled: HTMLElement;
  let loader: HarnessLoader;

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

  let audioMocks: AudioAndVibrateMockHandle;
  let mediaStreamHandle: MockMediaStreamHandle;
  let originalMediaDevices: PropertyDescriptor | undefined;
  let mediaPlaySpy: { mockRestore: () => void };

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
    audioMocks = installAudioAndVibrateMocks();
    mediaStreamHandle = createMockMediaStream();

    originalMediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: vi.fn().mockResolvedValue(mediaStreamHandle.stream),
      },
      configurable: true,
      writable: true,
    });

    mediaPlaySpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);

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

    await TestBed.configureTestingModule({
      imports: [BarcodeScannerDialogComponent],
      providers: [
        provideNoopAnimations(),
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
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  afterEach(() => {
    audioMocks.restore();
    mediaPlaySpy.mockRestore();
    if (originalMediaDevices) {
      Object.defineProperty(navigator, 'mediaDevices', originalMediaDevices);
    } else {
      Reflect.deleteProperty(navigator, 'mediaDevices');
    }
    vi.clearAllMocks();
  });

  it('renders dark HUD layout with title, dismiss button, flashlight button, and reticle (D-17, UI-SPEC)', async () => {
    expect(component).toBeTruthy();
    expect(compiled.querySelector('.scanner-hud-container')).toBeTruthy();
    expect(compiled.querySelector('.hud-title')?.textContent).toContain('Scan Barcode');
    expect(compiled.querySelector('.reticle-target')).toBeTruthy();

    const dismissBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Dismiss barcode scanner"]' }),
    );
    const torchBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Toggle camera flashlight"]' }),
    );
    expect(dismissBtn).toBeTruthy();
    expect(torchBtn).toBeTruthy();
  });

  it('defaults to "Add to list" mode and switches to "Mark bought" via MatButtonToggleGroupHarness (D-17)', async () => {
    const toggleGroup = await loader.getHarness(MatButtonToggleGroupHarness);
    const toggles = await toggleGroup.getToggles();
    expect(toggles).toHaveLength(2);
    const addToggle = toggles[0]!;
    const checkoffToggle = toggles[1]!;
    expect(await addToggle.isChecked()).toBe(true);
    expect(component.scanMode()).toBe('add');

    await checkoffToggle.check();

    expect(await checkoffToggle.isChecked()).toBe(true);
    expect(component.scanMode()).toBe('checkoff');
  });

  it('stops camera media stream tracks on component destroy to prevent stream leaks (pitfall 2)', () => {
    component.ngOnDestroy();
    expect(mediaStreamHandle.track.stop).toHaveBeenCalled();
  });

  it('closes dialog when dismiss MatButtonHarness is clicked', async () => {
    const dismissBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Dismiss barcode scanner"]' }),
    );
    await dismissBtn.click();
    expect(mockDialogRef.close).toHaveBeenCalled();
  });

  it('toggles flashlight torch on and off via MatButtonHarness', async () => {
    const torchBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Toggle camera flashlight"]' }),
    );

    await torchBtn.click();
    expect(component.isTorchOn()).toBe(true);
    expect(mediaStreamHandle.track.applyConstraints).toHaveBeenCalledWith({
      advanced: [{ torch: true }],
    });

    await torchBtn.click();
    expect(component.isTorchOn()).toBe(false);
    expect(mediaStreamHandle.track.applyConstraints).toHaveBeenCalledWith({
      advanced: [{ torch: false }],
    });
  });

  it('queries Open Food Facts proxy, triggers haptic feedback, and confirms via MatCardHarness (LIST-04, D-18)', async () => {
    const mockProduct = {
      barcode: '001234567890',
      productName: 'Organic Sourdough Bread',
      brands: 'Artisan Bakery',
      quantity: '24 oz',
      imageUrl: 'https://example.com/bread.jpg',
    };
    mockApi.get.mockResolvedValue(mockProduct);

    triggerScanSuccessFeedback();
    await component.lookupBarcode('001234567890');
    fixture.detectChanges();

    expect(audioMocks.vibrateMock).toHaveBeenCalledWith(50);
    expect(mockApi.get).toHaveBeenCalledWith('/api/barcodes/001234567890', expect.anything());
    expect(component.confirmedProduct()).toEqual(mockProduct);

    const card = await loader.getHarness(
      MatCardHarness.with({ selector: '.product-confirm-card' }),
    );
    expect(await card.getText()).toContain('Organic Sourdough Bread');
    expect(await card.getText()).toContain('Artisan Bakery');

    const confirmBtn = await card.getHarness(
      MatButtonHarness.with({ text: 'Add to Shopping List' }),
    );
    await confirmBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'add',
      product: mockProduct,
    });
  });

  it('displays miss card with inline product name input via MatCardHarness and MatInputHarness when lookup returns 404 (D-19)', async () => {
    mockApi.get.mockRejectedValue(new Error('404 Product not found'));

    await component.lookupBarcode('999999999999');
    fixture.detectChanges();

    expect(component.isMissed()).toBe(true);
    expect(component.missedBarcode()).toBe('999999999999');

    const missCard = await loader.getHarness(MatCardHarness.with({ selector: '.miss-card' }));
    expect(await missCard.getTitleText()).toBe('Product not found');

    const nameInput = await missCard.getHarness(MatInputHarness);
    await nameInput.setValue('Fresh Bagels');

    const saveBtn = await missCard.getHarness(MatButtonHarness.with({ text: 'Save Changes' }));
    await saveBtn.click();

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
    const toggleGroup = await loader.getHarness(MatButtonToggleGroupHarness);
    const toggles = await toggleGroup.getToggles();
    await toggles[1]!.check();

    await component.handleBarcodeScanned('012345678905');
    fixture.detectChanges();

    expect(component.matchedItem()).toEqual(mockItem1);

    const card = await loader.getHarness(
      MatCardHarness.with({ selector: '.product-confirm-card' }),
    );
    const markBoughtBtn = await card.getHarness(MatButtonHarness.with({ text: 'Mark Bought' }));
    await markBoughtBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'checkoff',
      item: mockItem1,
    });
  });

  it('notifies user when scanned item does not match any items in "Mark bought" mode (D-17)', async () => {
    const toggleGroup = await loader.getHarness(MatButtonToggleGroupHarness);
    const toggles = await toggleGroup.getToggles();
    await toggles[1]!.check();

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

  it('supports typing barcode manually through manual input tab via MatFormFieldHarness (D-19)', async () => {
    const mockProduct = {
      barcode: '55512345',
      productName: 'Tomato Sauce',
      brands: 'Campbells',
      quantity: '14 oz',
      imageUrl: null,
    };
    mockApi.get.mockResolvedValue(mockProduct);

    const manualBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Type Code Manually' }),
    );
    await manualBtn.click();

    expect(component.isManualMode()).toBe(true);

    const barcodeField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Barcode Number' }),
    );
    const barcodeInput = await barcodeField.getControl(MatInputHarness);
    expect(barcodeInput).toBeTruthy();
    await barcodeInput!.setValue('55512345');

    const lookupBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Lookup Barcode' }));
    await lookupBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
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

  it('handles unavailable camera error, name-based checkoff match, manual mode cancel, and scanNext', async () => {
    navigator.mediaDevices.getUserMedia = vi.fn().mockRejectedValue(new Error('No device'));
    await component.initCamera();
    expect(component.cameraError()).toBe('unavailable');

    component.enableManualMode();
    expect(component.isManualMode()).toBe(true);
    component.disableManualMode();
    expect(component.isManualMode()).toBe(false);

    // Checkoff mode matching by productName when barcode is not on item
    component.onScanModeChange('checkoff');
    mockApi.get.mockResolvedValueOnce({
      barcode: '000000000000',
      productName: 'Organic Whole Milk',
      brands: null,
      quantity: null,
      imageUrl: null,
    });
    await component.lookupBarcode('000000000000');
    expect(component.matchedItem()).toEqual(mockItem1);

    // 404 in checkoff mode falls back to findMatchingListItem(barcode)
    component.scanNext();
    mockApi.get.mockRejectedValueOnce(new Error('404'));
    await component.lookupBarcode('012345678905');
    expect(component.matchedItem()).toEqual(mockItem1);

    // Empty manual/missed guards, torch, and close
    component.manualCode.set('   ');
    await component.submitManualCode();
    component.missedProductName.set('   ');
    component.confirmMissedProduct();
    component.onManualCodeInput({ target: { value: '123' } } as unknown as Event);
    expect(component.manualCode()).toBe('123');
    component.onMissedNameInput({ target: { value: 'Juice' } } as unknown as Event);
    expect(component.missedProductName()).toBe('Juice');
    component.toggleTorch();
    component.close();
    expect(mockDialogRef.close).toHaveBeenCalled();

    // Active stream torch toggle + stopCamera + decoding loop
    navigator.mediaDevices.getUserMedia = vi.fn().mockResolvedValue(mediaStreamHandle.stream);
    mockDetector.detect.mockResolvedValueOnce('012345678905');
    await component.initCamera();
    component.videoRef = {
      nativeElement: { srcObject: null, play: vi.fn().mockResolvedValue(undefined) },
    } as unknown as NonNullable<typeof component.videoRef>;
    await new Promise((resolve) => setTimeout(resolve, 230));
    component.toggleTorch();
    component.stopCamera();

    // Direct checkoff match in handleBarcodeScanned
    component.onScanModeChange('checkoff');
    await component.handleBarcodeScanned('012345678905');
    expect(component.matchedItem()).toEqual(mockItem1);
  });
});
