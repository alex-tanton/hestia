import { Injectable } from '@angular/core';

export const SUPPORTED_BARCODE_FORMATS = [
  'ean_13',
  'upc_a',
  'upc_e',
  'ean_8',
  'code_128',
  'qr_code',
] as const;

export interface DetectedBarcodeResult {
  rawValue: string;
  format?: string;
}

export interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement | HTMLCanvasElement): Promise<DetectedBarcodeResult[]>;
}

@Injectable({ providedIn: 'root' })
export class BarcodeDetectorService {
  private detector: BarcodeDetectorLike | null = null;
  private initPromise: Promise<void> | null = null;

  async initDetector(): Promise<void> {
    if (this.detector) return;
    if (this.initPromise) {
      await this.initPromise;
      return;
    }

    this.initPromise = (async () => {
      // Check if BarcodeDetector exists natively in window
      if (!('BarcodeDetector' in window)) {
        try {
          const polyfillPkg = '@undecaf/barcode-detector-polyfill';
          const mod = (await import(/* @vite-ignore */ polyfillPkg)) as {
            BarcodeDetectorPolyfill?: unknown;
          };
          if (mod.BarcodeDetectorPolyfill) {
            (window as unknown as { BarcodeDetector: unknown }).BarcodeDetector =
              mod.BarcodeDetectorPolyfill;
          }
        } catch {
          // Gracefully continue if polyfill import fails
        }
      }

      const BarcodeClass = (
        window as unknown as {
          BarcodeDetector?: new (options?: { formats: readonly string[] }) => BarcodeDetectorLike;
        }
      ).BarcodeDetector;

      if (BarcodeClass) {
        this.detector = new BarcodeClass({ formats: SUPPORTED_BARCODE_FORMATS });
      }
    })();

    await this.initPromise;
  }

  async detect(source: HTMLVideoElement | HTMLCanvasElement): Promise<string | null> {
    if (!this.detector) {
      await this.initDetector();
    }
    if (!this.detector) {
      return null;
    }

    try {
      const results = await this.detector.detect(source);
      if (results.length > 0 && results[0]?.rawValue) {
        return results[0].rawValue;
      }
    } catch {
      // Frame decode failure or unsupported format - return null without throwing
    }
    return null;
  }
}
