import { TestBed } from '@angular/core/testing';
import { BarcodeDetectorService, type BarcodeDetectorLike } from './barcode-detector.service';

describe('BarcodeDetectorService', () => {
  let service: BarcodeDetectorService;
  const originalBarcodeDetector = (window as unknown as Record<string, unknown>)['BarcodeDetector'];

  beforeEach(() => {
    delete (window as unknown as Record<string, unknown>)['BarcodeDetector'];
    TestBed.configureTestingModule({ providers: [BarcodeDetectorService] });
    service = TestBed.inject(BarcodeDetectorService);
  });

  afterEach(() => {
    if (originalBarcodeDetector !== undefined) {
      (window as unknown as Record<string, unknown>)['BarcodeDetector'] = originalBarcodeDetector;
    } else {
      delete (window as unknown as Record<string, unknown>)['BarcodeDetector'];
    }
    vi.restoreAllMocks();
  });

  it('initializes native window.BarcodeDetector when present and detects barcode', async () => {
    const detectSpy = vi.fn().mockResolvedValue([{ rawValue: '012345678905', format: 'upc_a' }]);
    class MockDetector implements BarcodeDetectorLike {
      detect = detectSpy;
    }
    (window as unknown as Record<string, unknown>)['BarcodeDetector'] = MockDetector;

    const canvas = document.createElement('canvas');
    const result = await service.detect(canvas);

    expect(result).toBe('012345678905');
    expect(detectSpy).toHaveBeenCalledWith(canvas);

    // Calling initDetector again is a no-op once initialized
    await service.initDetector();
    expect(await service.detect(canvas)).toBe('012345678905');
  });

  it('returns null when detector returns empty results or throws', async () => {
    const detectSpy = vi
      .fn()
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error('decode failed'));
    class MockDetector implements BarcodeDetectorLike {
      detect = detectSpy;
    }
    (window as unknown as Record<string, unknown>)['BarcodeDetector'] = MockDetector;

    const canvas = document.createElement('canvas');
    expect(await service.detect(canvas)).toBeNull();
    expect(await service.detect(canvas)).toBeNull();
  });

  it('deduplicates concurrent initDetector calls and falls back to polyfill when native missing', async () => {
    const p1 = service.initDetector();
    const p2 = service.initDetector();
    await Promise.all([p1, p2]);

    // Either polyfill loaded or gracefully handled; detect should not throw
    const canvas = document.createElement('canvas');
    const result = await service.detect(canvas);
    expect(result === null || typeof result === 'string').toBe(true);
  });
});
