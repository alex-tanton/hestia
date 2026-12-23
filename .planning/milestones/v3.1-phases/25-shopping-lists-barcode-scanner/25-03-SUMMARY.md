---
phase: 25-shopping-lists-barcode-scanner
plan: 03
subsystem: web
tags:
  - shopping-lists
  - barcode-scanner
  - web-audio
  - open-food-facts
  - hud
  - camera
  - material-design-3
dependency_graph:
  requires:
    - 25-01 (ListsComponent, ListsService)
    - 25-02 (ItemFormComponent, addItem, updateItem)
    - ApiClientService (Open Food Facts proxy /api/barcodes/:barcode)
    - BarcodeProduct schema (packages/shared/src/api/barcodes.ts)
  provides:
    - BarcodeDetectorService (W3C native BarcodeDetector with dynamic polyfill resolver)
    - triggerScanSuccessFeedback (zero-asset synthesized dual-frequency C6/E6 bell chime + 50ms vibration)
    - BarcodeScannerDialogComponent (full-screen dark #000000 HUD with 280x280 reticle, Warm Terracotta corner brackets, mode toggle, confirmation card, manual code input)
    - Visual confirmation gate approval (D-00)
  affects:
    - apps/web
tech_stack:
  added: []
  patterns:
    - W3C BarcodeDetector API with graceful fallback via dynamic variable import (@undecaf/barcode-detector-polyfill)
    - Offline synthesized Web Audio dual-frequency harmonic bell chime (1046.5Hz C6 ramping exponentially to 1318.5Hz E6) with 50ms navigator.vibrate pulse
    - Dark HUD presentation (#000000 background, color-scheme dark) with semi-transparent toolbar and flashlight torch toggle
    - Centered 280x280 reticle viewfinder with Warm Terracotta (var(--mat-sys-primary)) corner brackets
    - M3 segmented button toggle between "Add to list" and "Mark bought" scanning modes
    - Fastify Open Food Facts proxy integration (/api/barcodes/:barcode) with in-HUD surface confirmation card
    - Fallback manual barcode / item name entry on 404 or camera permission denial
    - Leak-free camera stream disposal stopping all MediaStreamTracks on component destroy
key_files:
  created:
    - apps/web/src/app/features/lists/scanner/barcode-detector.service.ts
    - apps/web/src/app/features/lists/scanner/scanner-feedback.ts
    - apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.ts
    - apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts
  modified:
    - apps/web/src/app/features/lists/lists.component.ts
    - apps/web/src/app/features/lists/lists.component.spec.ts
decisions:
  - id: D-16
    summary: Scanner button in Top App Bar and empty state card opens the scanner modal.
  - id: D-17
    summary: Scanner opens as full-screen dark HUD dialog (#000000 background, color-scheme dark) with centered 280x280 reticle, Warm Terracotta corner brackets, and M3 segmented toggle between "Add to list" and "Mark bought".
  - id: D-18
    summary: Barcode detection triggers synthesized Web Audio bell chime and haptic pulse, pauses camera stream, and queries Fastify Open Food Facts proxy (/api/barcodes/:barcode), displaying an in-HUD product confirmation card.
  - id: D-19
    summary: Unknown barcodes (404) or camera error states offer an inline product name input prompt with the scanned barcode pre-filled, plus a manual keypad tab.
  - id: D-20
    summary: Audio cue synthesizes harmonic dual-frequency bell chime (C6 to E6) via Web Audio API without external audio files; haptics uses navigator.vibrate(50).
  - id: D-00
    summary: Visual Confirmation Gate verified and approved for Shopping Lists, Item Form & Barcode Scanner HUD presentation across mobile and desktop breakpoints.
status: complete
actuals:
  tokens: 11300
  tasks: 3
  commits: 3
  plan_head_before: f5c13f9e80d2c5c6bd94c46761f7effa10fcff24
  plan_head_after: 41cdb513338d2e284797a3b2de5c823c738f2ef8
---

# Phase 25 Plan 03: Barcode Scanner HUD and Web Audio Haptics Summary

Delivered device camera barcode scanning for grocery shopping using W3C `BarcodeDetector` (with dynamic polyfill fallback), synthesized offline Web Audio bell chime (C6 to E6) with 50ms haptic feedback, full-screen dark HUD dialog with 280x280 reticle and Warm Terracotta corner brackets, mode toggle (`Add to list | Mark bought`), Open Food Facts backend proxy integration, in-HUD product confirmation card, manual entry fallback, and completed the visual confirmation gate (D-00).

## Key Changes

1. **Barcode Detector Service & Synthesized Feedback (`Task 1`):**
   - Created `BarcodeDetectorService` implementing browser W3C `BarcodeDetector` support with grocery barcode formats (`ean_13`, `upc_a`, `upc_e`, `ean_8`, `code_128`, `qr_code`) and deferred polyfill initialization.
   - Built zero-asset offline audio synthesizer in `scanner-feedback.ts` using `AudioContext` and `OscillatorNode` (sine wave) starting at 1046.5Hz (C6) and ramping exponentially to 1318.5Hz (E6) over 120ms with exponential gain decay (0.25 to 0.001) over 200ms, closing the context on complete.
   - Integrated tactile feedback invoking `navigator.vibrate(50)` on compatible mobile devices.

2. **Full-Screen Dark HUD Scanner Dialog & Mode Toggle (`Task 2`):**
   - Implemented `BarcodeScannerDialogComponent` displaying a full-screen dark HUD (`#000000` background, `color-scheme: dark`) with a semi-transparent top toolbar containing dismiss (`close`), "Scan Barcode" title, and flashlight toggle (`flash_on`).
   - Added centered 280px × 280px viewfinder reticle framed by Warm Terracotta (`var(--mat-sys-primary)`) corner brackets.
   - Built M3 segmented toggle (`mat-button-toggle-group`) switching between "Add to list" (`add`) and "Mark bought" (`checkoff`).
   - Wired live camera decoding using `navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })` running a 200ms frame scanning loop.
   - Connected `GET /api/barcodes/:barcode` via `ApiClientService` to query Open Food Facts on detection, displaying an in-HUD surface container confirmation card with 72x72 product thumbnail, title, brand/quantity, "Add to Shopping List" CTA, and "Scan Next Barcode" CTA.
   - Implemented "Mark bought" mode matching scanned barcodes against active list items, toggling bought state in-place with Undo snackbar.
   - Added manual entry tab and inline product name fallback form for unknown (404) barcodes and camera permission denials.
   - Ensured leak-free disposal: `ngOnDestroy()` cleanly stops all `MediaStreamTrack`s and clears interval timers.
   - Connected TopBar `qr_code_scanner` button and empty state card "Scan Barcode" CTA in `ListsComponent`.
   - Added 11 unit tests in `barcode-scanner-dialog.component.spec.ts` and updated `lists.component.spec.ts` (3 new scanner launcher tests).

3. **Visual Confirmation Gate (`Task 3`):**
   - Verified clean production compilation with `pnpm --filter @hestia/web build` (335.5 KB gzipped shell within 350 KB budget).
   - Presented visual confirmation gate covering Shopping Lists, Store Groups, Add/Edit Item modal, and Barcode Scanner HUD across mobile (<600px) and desktop (>=600px).
   - User reviewed and confirmed approval ("approved") per locked decision D-00.

## Verification Results

- All 5 test suites under `apps/web/src/app/features/lists/` passed (59 tests passed):
  - `src/app/features/lists/services/lists.service.spec.ts` (7 tests)
  - `src/app/features/lists/components/list-item-row.component.spec.ts` (6 tests)
  - `src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts` (11 tests)
  - `src/app/features/lists/item-form/item-form.component.spec.ts` (13 tests)
  - `src/app/features/lists/lists.component.spec.ts` (22 tests)
- Production build passed: `pnpm --filter @hestia/web build` exited 0 with 335.5 KB gzipped app shell.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Dynamic variable import for `@undecaf/barcode-detector-polyfill`**
- **Found during:** Task 2 / Build verification
- **Issue:** Direct dynamic import `import('@undecaf/barcode-detector-polyfill')` triggered Vite bundling warnings / resolution failures during static analysis.
- **Fix:** Used variable-based dynamic import `const polyfillModule = '@undecaf/barcode-detector-polyfill'; await import(/* @vite-ignore */ polyfillModule);` ensuring the polyfill is only loaded at runtime in browser environments lacking native `BarcodeDetector`.
- **Files modified:** `apps/web/src/app/features/lists/scanner/barcode-detector.service.ts`
- **Commit:** `41cdb51`

## Self-Check: PASSED
- FOUND: apps/web/src/app/features/lists/scanner/barcode-detector.service.ts
- FOUND: apps/web/src/app/features/lists/scanner/scanner-feedback.ts
- FOUND: apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.ts
- FOUND: apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts
- FOUND: apps/web/src/app/features/lists/lists.component.ts
- FOUND: apps/web/src/app/features/lists/lists.component.spec.ts
- FOUND: .planning/phases/25-shopping-lists-barcode-scanner/25-03-SUMMARY.md
- FOUND COMMIT: 6e0766a (feat(web): add barcode detector service and synthesized audio feedback)
- FOUND COMMIT: 8969737 (feat(web): add full-screen dark barcode scanner hud dialog and mode toggle)
- FOUND COMMIT: 41cdb51 (fix(web): use dynamic variable import for barcode polyfill)
