# Phase 28: Verification, Test Hardening & CI Ratchets - Pattern Map

**Mapped:** 2026-12-08
**Files analyzed:** 15 (file groups / artifacts across unit tests, E2E suite, and CI ratchets)
**Analogs found:** 14 / 15

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `apps/web/vite.config.ts` | config | transform | `apps/web/vite.config.ts` | exact |
| `apps/web/src/test-setup.ts` | config | event-driven | `apps/web/src/test-setup.ts` | exact |
| `apps/web/src/app/testing/*.mock.ts` | utility | event-driven | `apps/web/src/app/shell/shell.component.spec.ts` (inline mock) | role-match |
| `apps/web/src/app/shell/*.spec.ts` | test | event-driven | `apps/web/src/app/shell/shell.component.spec.ts` | exact |
| `apps/web/src/app/features/auth/*.spec.ts` | test | request-response | `apps/web/src/app/features/auth/auth.component.spec.ts` | exact |
| `apps/web/src/app/features/lists/*.spec.ts` | test | CRUD | `apps/web/src/app/features/lists/lists.component.spec.ts` | exact |
| `apps/web/src/app/features/lists/scanner/*.spec.ts` | test | streaming | `apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts` | exact |
| `apps/web/src/app/features/settings/*.spec.ts` | test | CRUD | `apps/web/src/app/features/settings/settings.component.spec.ts` | exact |
| `apps/web/src/app/features/deals/services/*.spec.ts` | test | request-response | `apps/web/src/app/features/deals/services/deal-modal.service.spec.ts` | exact |
| `apps/web/src/app/core/feedback/snackbar.service.spec.ts` | test | event-driven | `apps/web/src/app/core/feedback/snackbar.service.spec.ts` | exact |
| `apps/web/src/app/core/offline/query-persister.spec.ts` | test | file-I/O | `apps/web/src/app/core/offline/query-persister.spec.ts` | exact |
| `e2e/playwright.config.ts` | config | request-response | `e2e/playwright.config.ts` | exact |
| `e2e/support/app.ts` | utility | request-response | `e2e/support/app.ts` | exact |
| `e2e/support/axe.ts` | utility | transform | `e2e/support/axe.ts` | exact |
| `e2e/tests/*.spec.ts` (fresh v3.1 journeys & 4-way a11y matrix) | test | request-response | `e2e/tests/01-signup-and-first-household.spec.ts`, `e2e/tests/17-accessibility-states.spec.ts` | exact |
| `knip.json` & `scripts/knip-production-baseline.txt` | config | transform | `knip.json`, `scripts/knip-production-baseline.txt` | exact |
| `apps/web/scripts/check-build.mjs` | utility | file-I/O | `apps/web/scripts/check-build.mjs` | exact |

---

## Pattern Assignments

### `apps/web/vite.config.ts` (config, transform)

**Analog:** `apps/web/vite.config.ts`

**Coverage & threshold pattern** (lines 24-38):
```typescript
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    setupFiles: ['src/test-setup.ts', '../../test/clock-setup.mjs'],
    globalSetup: ['../../test/global-tz.mjs'],
    testTimeout: 30_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.spec.ts', 'src/main.ts', 'src/test-setup.ts'],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: { statements: 82, branches: 77, functions: 75, lines: 83 },
    },
  },
```
**Target modification:** Raise `thresholds` to `{ statements: 85, branches: 80, functions: 80, lines: 85 }` per `D-01` and add `'src/app/testing/**'` to `coverage.exclude`.

---

### `apps/web/src/test-setup.ts` (config, event-driven)

**Analog:** `apps/web/src/test-setup.ts`

**Imports & TestBed initialization pattern** (lines 1-11):
```typescript
import '@analogjs/vitest-angular/setup-zone';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
```
**Global jsdom shim pattern** (lines 12-46):
```typescript
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  });
}
// ... ResizeObserver, IntersectionObserver, window.scrollTo, Element.prototype.scrollIntoView
```
**Target modification:** Add global `beforeEach` / `afterEach` `console.error` & `NG0*` runtime warning guard per `D-04` (only failing when `console.error` was not explicitly mocked/spied by the test).

---

### `apps/web/src/app/shell/*.spec.ts` & `apps/web/src/app/features/**/*.spec.ts` (test, component/harness)

**Analogs:**
- `apps/web/src/app/shell/shell.component.spec.ts` (lines 1-100)
- `apps/web/src/app/features/auth/auth.component.spec.ts` (lines 1-80)
- `apps/web/src/app/features/lists/lists.component.spec.ts` (lines 1-100)
- `apps/web/src/app/features/settings/settings.component.spec.ts` (lines 1-100)

**Imports & TestBed setup pattern** (`apps/web/src/app/features/auth/auth.component.spec.ts`, lines 1-13, 43-58):
```typescript
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';

TestBed.configureTestingModule({
  imports: [AuthComponent],
  providers: [
    provideNoopAnimations(),
    provideRouter([]),
    { provide: AuthService, useValue: mockAuth },
    provideAppInitializer(() => {
      registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
    }),
  ],
});
```

**Inline `BreakpointObserver` mock pattern to extract into `src/app/testing/`** (`apps/web/src/app/shell/shell.component.spec.ts`, lines 23-45, 97-100):
```typescript
    const mockBreakpointObserver = {
      observe: vi.fn().mockImplementation(() => ({
        subscribe: (fn: (result: { matches: boolean }) => void) => {
          breakpointListeners.push(fn);
          fn({ matches: isMobileMatches });
          return {
            unsubscribe: () => {
              const idx = breakpointListeners.indexOf(fn);
              if (idx >= 0) breakpointListeners.splice(idx, 1);
            },
          };
        },
      })),
      isMatched: vi.fn().mockImplementation(() => isMobileMatches),
    };
```

**Hardware / Browser API mock patterns:**
- **`Notification` / `PushManager` / `navigator.serviceWorker`** (`apps/web/src/app/features/settings/services/web-push.service.spec.ts`, lines 41-75): `Object.defineProperty(globalThis, 'Notification', ...)` and `Object.defineProperty(navigator, 'serviceWorker', ...)` with `afterEach` restoration.
- **`idb-keyval`** (`apps/web/src/app/core/offline/query-persister.spec.ts`, lines 15-19): `vi.mock('idb-keyval', () => ({ get: vi.fn(), set: vi.fn(), del: vi.fn() }))`.
- **`BarcodeDetector` / `navigator.mediaDevices` / `AudioContext` / `navigator.vibrate`** (`apps/web/src/app/features/lists/scanner/barcode-scanner-dialog.component.spec.ts`, lines 25-100): mock `BarcodeDetectorService`, `MediaStream` tracks, and `MatDialogRef`.

**Target modification (`D-02`, `D-03`):** Replace raw `fixture.nativeElement.querySelector(...)` calls on Material controls with `TestbedHarnessEnvironment.loader(fixture)` (for in-component controls like `MatTabGroupHarness`, `MatSlideToggleHarness`, `MatCheckboxHarness`, `MatExpansionPanelHarness`, `MatButtonHarness`, `MatInputHarness`, `MatFormFieldHarness`) and `TestbedHarnessEnvironment.documentRootLoader(fixture)` (for overlay portals: `MatDialogHarness`, `MatBottomSheetHarness`, `MatSnackBarHarness`, `MatMenuHarness`, `MatSelectHarness`).

---

### `e2e/playwright.config.ts` (config, request-response)

**Analog:** `e2e/playwright.config.ts`

**Sequential execution & projects pattern** (lines 16-40):
```typescript
export default defineConfig({
  testDir: './tests',
  globalSetup: './global-setup.ts',
  globalTeardown: './global-teardown.ts',
  fullyParallel: false,
  workers: 1,
  forbidOnly: isCi,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: isCi
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env['HESTIA_E2E_BASE_URL'] ?? BASE_URL,
    timezoneId: 'America/New_York',
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```
**Target modification (`D-07`):** Keep `workers: 1`, `retries: 0`, `fullyParallel: false` for sequential DB-state safety; add mobile (`<600px`, e.g., `390x844`) and desktop (`>=600px`, e.g., `1280x720`) viewport coverage cleanly within the 40-minute CI timeout.

---

### `e2e/support/app.ts` (utility, request-response)

**Analog:** `e2e/support/app.ts`

**Auth & navigation helpers pattern** (lines 25-45):
```typescript
export async function signIn(
  page: Page,
  email: string,
  password: string = SEED_PASSWORD,
): Promise<void> {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  const submit = page.getByRole('button', { name: 'Sign in' });
  await submit.click();
  await expect(submit).toHaveCount(0);
}
```
**Target modification:** Replace legacy React routes and selectors (`/sign-in` → `/auth`, `'This Week'` `<h1>` → Angular M3 `TopBarComponent` single-`<h1>`, `md-select-option` → Angular Material `mat-option` / `MatSelect` role-based selectors, settings sub-routes → `/settings` tabs/panels).

---

### `e2e/support/axe.ts` (utility, transform)

**Analog:** `e2e/support/axe.ts`

**Animation settle & AxeBuilder pattern** (lines 5-18, 60-85):
```typescript
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export async function expectAccessible(page: Page, screen: string): Promise<void> {
  await settleAnimations(page);
  const hasModal = await page.evaluate(() => {
    const el = document.querySelector(
      'md-dialog[open], dialog[open], [role="dialog"]:not([aria-hidden="true"]), [role="alertdialog"]:not([aria-hidden="true"])',
    );
    return (
      el !== null &&
      getComputedStyle(el).display !== 'none' &&
      getComputedStyle(el).visibility !== 'hidden'
    );
  });
  const builder = new AxeBuilder({ page }).withTags(TAGS);
  if (hasModal) {
    builder.disableRules(['color-contrast']);
  }
  const { violations } = await builder.analyze();
  // ...
```
**Target modification (`D-09`):** Remove `builder.disableRules(['color-contrast'])` completely (zero rule exclusions). Update modal selector to `.cdk-overlay-pane [role="dialog"], .cdk-overlay-pane [role="alertdialog"], mat-dialog-container, mat-bottom-sheet-container`, and when open, scope with `builder.include('.cdk-overlay-pane')`.

---

### `e2e/tests/*.spec.ts` (test, request-response)

**Analogs:**
- `e2e/tests/01-signup-and-first-household.spec.ts` (user journey + inline `expectAccessible` pattern)
- `e2e/tests/17-accessibility-states.spec.ts` (Light/Dark theme matrix + empty/error/offline state assertions)
- `e2e/tests/08-caddy-refuses-gotrue-endpoints.spec.ts` (Caddy/GoTrue security smoke checks)
- `e2e/tests/20-ingress-client-ip-and-csp.spec.ts` (Ingress `CF-Connecting-IP` and CSP checks)

**Journey + inline accessibility pattern** (`e2e/tests/01-signup-and-first-household.spec.ts`, lines 32-42):
```typescript
for (const theme of ['light', 'dark'] as const) {
  test.describe(`journey 1 — sign up and create a household (${theme})`, () => {
    test.use({ colorScheme: theme });

    test('reaches the dashboard through onboarding', async ({ page }) => {
      const account = ACCOUNTS[theme];
      await page.goto('/sign-up');
      await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
      await expectAccessible(page, `sign up (${theme})`);
```
**Target modification (`D-05`, `D-06`, `D-08`, `D-10`, `D-11`):**
- Delete legacy `01-*` through `24-*` specs from `e2e/tests/`.
- Create fresh Angular M3 E2E specs in `e2e/tests/` covering Auth (password + magic link + OTP), Onboarding, Household Switcher & Invites, Dashboard & FAB, Shopping Lists + Barcode Scanner + Offline Sync, Deals & Flyers, Meals/Bills/Chores/Settings, Caddy/CSP/Ingress & Rate-limit discipline, and a 4-way (`Light/Dark × Mobile/Desktop`) WCAG 2.1 AA matrix testing both Playwright `colorScheme` and in-app `ThemeService` toggle, plus single-`<h1>` and `Escape`/`Tab` focus trapping assertions.

---

### `knip.json` & `scripts/knip-production-baseline.txt` (config, transform)

**Analogs:** `knip.json` (lines 22-25), `scripts/knip-production-baseline.txt` (lines 1-25)

**Workspace entry pattern** (`knip.json`, lines 22-25):
```json
    "apps/web": {
      "entry": ["index.html", "src/main.tsx!", "src/sw.ts!"],
      "project": ["src/**/*.{ts,tsx}!", "scripts/**/*.mjs", "!src/test/**!", "!src/test-setup.ts!"]
    },
```
**Target modification (`D-12`):** Update `apps/web` Knip config to Angular entries (`src/index.html`, `src/main.ts!`, `src/app/app.routes.ts`, `ngsw-config.json`, `src/**/*.ts!`) and reconcile `scripts/knip-production-baseline.txt` to 0 stale entries.

---

### `apps/web/scripts/check-build.mjs` (utility, file-I/O)

**Analog:** `apps/web/scripts/check-build.mjs`

**Magic-link copy & external host check pattern** (lines 19-40, 110-120):
```javascript
const SHELL_BUDGET_BYTES = 350 * 1024;

const MAGIC_LINK_COPY = [
  { text: 'Email me a sign-in link', source: 'src/screens/onboarding/SignInScreen.tsx' },
  // ...
];

const FORBIDDEN_EXTERNAL_HOSTS = ['cdn.jsdelivr.net'];
```
**Target modification (`D-13`):**
- Update `MAGIC_LINK_COPY` to Angular `src/app/features/auth/auth.component.ts` (`'Email me a sign-in code instead'`, `'Code sent to'`).
- Add `'fonts.googleapis.com'` and `'fonts.gstatic.com'` to `FORBIDDEN_EXTERNAL_HOSTS`.
- Add M3 architectural ratchets: fail on standalone `.css` files in `apps/web/src/`, non-theme `.scss` files outside `apps/web/src/styles/`, or `::ng-deep` occurrences in `apps/web/src/`.
- Measure actual Angular 19 `dist/` shell size and ratchet `SHELL_BUDGET_BYTES` to measured + ~10% headroom (capped at `350 * 1024`).

---

## Shared Patterns

### 1. Angular Material Test Harnesses & Overlay Root Loader
**Source:** `@angular/cdk/testing/testbed` (`TestbedHarnessEnvironment`)
**Apply to:** All 47+ component & modal service unit tests in `apps/web/src/app/**/*.spec.ts`
- Use `TestbedHarnessEnvironment.loader(fixture)` for in-template Material components (`MatTabGroupHarness`, `MatSlideToggleHarness`, `MatCheckboxHarness`, `MatExpansionPanelHarness`, `MatButtonHarness`, `MatInputHarness`).
- Use `TestbedHarnessEnvironment.documentRootLoader(fixture)` for CDK overlay components (`MatDialogHarness`, `MatBottomSheetHarness`, `MatSnackBarHarness`, `MatMenuHarness`, `MatSelectHarness`) because CDK renders overlays in `document.body` outside the component fixture root.

### 2. ESLint Deterministic Test Clock Rule
**Source:** `eslint.config.js` (lines 184-198)
**Apply to:** All `**/*.spec.ts`, `e2e/**/*.ts`, and `apps/web/src/test-setup.ts`
- Bare `new Date()`, `Date.now()`, and `Intl.DateTimeFormat().format()` without an explicit instant are forbidden by ESLint. Always pass an explicit ISO/epoch instant or `currentInstant()`.

### 3. Global `console.error` & `NG0*` Runtime Guard
**Source:** `apps/web/src/test-setup.ts`
**Apply to:** All Vitest unit tests in `apps/web`
- Intercept `console.error` in global `beforeEach`/`afterEach` and fail any test that emits unexpected `console.error` or Angular `NG0*` runtime errors unless the test explicitly spies on/mocks `console.error`.

### 4. Playwright 4-Way Accessibility Matrix & Zero-Exclusion `axe-core`
**Source:** `e2e/support/axe.ts`, `apps/web/src/app/core/theme/theme.service.ts`
**Apply to:** All E2E specs in `e2e/tests/`
- Zero `axe-core` rule exclusions (`disableRules` forbidden).
- Scope open dialogs/bottom sheets with `.include('.cdk-overlay-pane')`.
- Test both Playwright `colorScheme` (`'light'` / `'dark'`) and in-app `ThemeService` (`html.dark-theme`) across mobile (`<600px`) and desktop (`>=600px`) viewports, with single-`<h1>` and `Escape`/`Tab` focus-trap assertions.

---

## No Analog Found

Files with no close standalone match (planner should use RESEARCH.md + inline spec mocks to extract):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `apps/web/src/app/testing/*.mock.ts` | utility | event-driven | Shared test helpers directory (`src/app/testing/`) does not exist yet; mocks are currently duplicated inline across `shell.component.spec.ts`, `lists.component.spec.ts`, `barcode-scanner-dialog.component.spec.ts`, `web-push.service.spec.ts`, and `query-persister.spec.ts`. |

---

## Metadata

**Analog search scope:** `apps/web/`, `e2e/`, `scripts/`, root config (`knip.json`, `eslint.config.js`)
**Files scanned:** 21 canonical config, setup, unit spec, and E2E files
**Pattern extraction date:** 2026-12-08
