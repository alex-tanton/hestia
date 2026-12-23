# Phase 22: Angular 19 & Material Design 3 Foundation - Pattern Map

**Mapped:** 2026-11-24  
**Files analyzed:** 25  
**Analogs found:** 22 / 25 (3 files use RESEARCH.md specifications due to new toolchain formats)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `apps/web/package.json` | config | batch | `apps/web/package.json` | exact |
| `apps/web/angular.json` | config | batch | `apps/web/vite.config.ts` | role-match |
| `apps/web/ngsw-config.json` | config | batch | `apps/web/vite.config.ts` | role-match |
| `apps/web/tsconfig.json` | config | batch | `apps/web/tsconfig.json` | exact |
| `apps/web/tsconfig.app.json` | config | batch | `apps/web/tsconfig.json` | role-match |
| `apps/web/tsconfig.spec.json` | config | batch | `packages/shared/tsconfig.json` | role-match |
| `apps/web/vite.config.ts` | config | batch | `apps/web/vite.config.ts` | exact |
| `apps/web/scripts/check-build.mjs` | utility / test | file-I/O | `apps/web/scripts/check-build.mjs` | exact |
| `apps/web/index.html` | shell / component | request-response | `apps/web/index.html` | exact |
| `apps/web/src/test-setup.ts` | test / utility | batch | `apps/web/src/test-setup.ts` | exact |
| `apps/web/src/main.ts` | bootstrap / utility | request-response | `apps/web/src/main.tsx` | exact |
| `apps/web/src/app/app.config.ts` | config / provider | request-response | `apps/web/src/App.tsx` | role-match |
| `apps/web/src/app/app.routes.ts` | route | request-response | `apps/web/src/routes.tsx` | exact |
| `apps/web/src/app/app.component.ts` | component | request-response | `apps/web/src/App.tsx` | exact |
| `apps/web/src/app/app.component.spec.ts` | test | request-response | `apps/web/src/App.test.tsx` | exact |
| `apps/web/src/app/core/config/config.ts` | config / utility | request-response | `apps/web/src/lib/config.ts` | exact |
| `apps/web/src/app/core/theme/theme.service.ts` | service / store | event-driven | `apps/web/src/lib/use-install-prompt.ts` | role-match |
| `apps/web/src/app/core/theme/theme.service.spec.ts` | test | event-driven | `apps/web/src/lib/api/client.test.ts` | role-match |
| `apps/web/src/app/core/icons/icons.ts` | model / utility | transform | `apps/web/src/lib/sections.ts` | role-match |
| `apps/web/src/app/core/icons/icon-registry.ts` | service / provider | transform | `apps/web/src/lib/offline/chore-errand-writes.ts` | role-match |
| `apps/web/src/app/core/icons/icon-registry.spec.ts` | test | transform | `apps/web/src/lib/api/client.test.ts` | role-match |
| `apps/web/src/app/core/offline/query-persister.ts` | service / utility | file-I/O | `apps/web/src/lib/offline/persist.ts` | exact |
| `apps/web/src/app/core/offline/query-persister.spec.ts` | test | file-I/O | `apps/web/src/lib/offline/chore-errand-writes.test.ts` | role-match |
| `apps/web/src/styles/_theme-colors.scss` | config / style | batch | `apps/web/scripts/generate-icons.mjs` | role-match |
| `apps/web/src/styles/theme.scss` | style | batch | `apps/web/src/styles/reset.css` | role-match |

---

## Pattern Assignments

### `apps/web/package.json` (config, batch)

**Analog:** `apps/web/package.json`

**Imports/Dependencies pattern** (lines 15-51):
Defines workspace dependencies (`@hestia/*`), pinned third-party libraries, and development tooling.
```json
{
  "name": "@hestia/web",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "ng serve",
    "build": "ng build && node scripts/check-build.mjs",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "test": "vitest run --passWithNoTests",
    "test:coverage": "vitest run --coverage --passWithNoTests"
  },
  "dependencies": {
    "@angular/cdk": "^19.2.0",
    "@angular/common": "^19.2.0",
    "@angular/compiler": "^19.2.0",
    "@angular/core": "^19.2.0",
    "@angular/material": "^19.2.0",
    "@angular/platform-browser": "^19.2.0",
    "@angular/router": "^19.2.0",
    "@angular/service-worker": "^19.2.0",
    "@hestia/matching": "workspace:*",
    "@hestia/recurrence": "workspace:*",
    "@hestia/shared": "workspace:*",
    "@supabase/supabase-js": "2.116.0",
    "@tanstack/angular-query": "^5.60.0",
    "@tanstack/angular-query-persist-client": "^5.60.0",
    "@tanstack/query-async-storage-persister": "^5.60.0",
    "idb-keyval": "6.2.2"
  }
}
```

---

### `apps/web/angular.json` (config, batch)

**Analog:** `apps/web/vite.config.ts` (proxy and build output targets)

**Core pattern** (adapting `apps/web/vite.config.ts:42-53` dev proxy and `scripts/check-build.mjs:18-19` output expectations):
```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "newProjectRoot": "projects",
  "projects": {
    "hestia-web": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "outputPath": {
              "base": "dist",
              "browser": ""
            },
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": ["zone.js"],
            "tsConfig": "tsconfig.app.json",
            "assets": [
              { "glob": "**/*", "input": "public" },
              { "glob": "manifest.webmanifest", "input": "public" }
            ],
            "styles": ["src/styles/theme.scss"],
            "scripts": [],
            "serviceWorker": "ngsw-config.json"
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "180kB",
                  "maximumError": "200kB"
                }
              ],
              "outputHashing": "all",
              "serviceWorker": "ngsw-config.json"
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular/build:dev-server",
          "configurations": {
            "production": {
              "buildTarget": "hestia-web:build:production"
            },
            "development": {
              "buildTarget": "hestia-web:build:development"
            }
          },
          "defaultConfiguration": "development",
          "options": {
            "proxyConfig": "proxy.conf.json"
          }
        }
      }
    }
  }
}
```

---

### `apps/web/ngsw-config.json` (config, batch)

**Analog:** `apps/web/vite.config.ts` (lines 83-102: asset caching & manifest definition)

**Core pattern** (copying asset caching rules from `apps/web/vite.config.ts:99-102`):
```json
{
  "$schema": "./node_modules/@angular/service-worker/config/schema.json",
  "index": "/index.html",
  "assetGroups": [
    {
      "name": "app",
      "installMode": "prefetch",
      "resources": {
        "files": [
          "/favicon.ico",
          "/index.html",
          "/manifest.webmanifest",
          "/*.css",
          "/*.js"
        ]
      }
    },
    {
      "name": "assets",
      "installMode": "lazy",
      "updateMode": "prefetch",
      "resources": {
        "files": [
          "/icons/**",
          "/*.(svg|cur|jpg|jpeg|png|apng|webp|avif|gif|otf|ttf|woff|woff2)"
        ]
      }
    }
  ]
}
```

---

### `apps/web/tsconfig.json` & `apps/web/tsconfig.app.json` (config, batch)

**Analog:** `apps/web/tsconfig.json` (lines 1-17)

**Imports/Extends pattern** (from `apps/web/tsconfig.json:1-3`):
```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": false,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "paths": {
      "@hestia/shared": ["../../packages/shared/src/index.ts"],
      "@hestia/matching": ["../../packages/matching/src/index.ts"],
      "@hestia/recurrence": ["../../packages/recurrence/src/index.ts"]
    }
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}
```

---

### `apps/web/vite.config.ts` (config, batch)

**Analog:** `apps/web/vite.config.ts` (lines 42-53, 104-148)

**Core pattern** (retaining existing proxy definitions & coverage ratchet, updating plugins for Angular 19 Vitest):
```typescript
import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

const proxy = {
  '/api': { target: process.env['HESTIA_DEV_API'] ?? 'http://127.0.0.1:3000', changeOrigin: true },
  '/auth/v1': {
    target: process.env['HESTIA_DEV_SUPABASE'] ?? 'http://127.0.0.1:54321',
    changeOrigin: true,
  },
  '/realtime/v1': {
    target: process.env['HESTIA_DEV_SUPABASE'] ?? 'http://127.0.0.1:54321',
    changeOrigin: true,
    ws: true,
  },
};

export default defineConfig({
  envPrefix: 'HESTIA_PUBLIC_',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  server: { proxy },
  plugins: [angular()],
  test: {
    globals: true,
    environment: 'jsdom',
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
});
```

---

### `apps/web/src/test-setup.ts` (test / utility, batch)

**Analog:** `apps/web/src/test-setup.ts` (lines 1-19, 50-56)

**Imports & mocks pattern**:
```typescript
import '@analogjs/vitest-angular/setup-snapshots';
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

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

globalThis.ResizeObserver = class {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
};

window.scrollTo = vi.fn();
Element.prototype.scrollTo = () => undefined;
Element.prototype.scrollIntoView = () => undefined;
```

---

### `apps/web/index.html` (shell / component, request-response)

**Analog:** `apps/web/index.html` (lines 1-21)

**Core pattern** (retaining verified title, viewport-fit, and offline color-scheme meta; replacing `#root` with `<app-root>`):
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff8f6" />
    <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1a110e" />
    <meta
      name="description"
      content="Deals, shopping lists, meals, bills, and chores for your household."
    />
    <link rel="icon" type="image/png" href="/icons/icon-192.png" />
    <link rel="apple-touch-icon" href="/icons/icon-192.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <title>Hestia</title>
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>
```

---

### `apps/web/src/main.ts` (bootstrap / utility, request-response)

**Analog:** `apps/web/src/main.tsx` (lines 14-45)

**Core bootstrap pattern**:
```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err: unknown) => {
  console.error('Application bootstrap failed:', err);
});
```

---

### `apps/web/src/app/app.config.ts` (config / provider, request-response)

**Analog:** `apps/web/src/App.tsx` (lines 20-56) & `apps/web/src/lib/api/query-client.ts` (lines 25-36)

**Imports pattern**:
```typescript
import { ApplicationConfig, provideAppInitializer, inject, isDevMode } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideServiceWorker } from '@angular/service-worker';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { withPersistQueryClient } from '@tanstack/angular-query-persist-client';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
```

**Core provider configuration**:
```typescript
import { routes } from './app.routes';
import { registerMaterialSymbols } from './core/icons/icon-registry';
import { createCachePersister, PERSIST_MAX_AGE_MS } from './core/offline/query-persister';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideAnimationsAsync(),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideAppInitializer(() => {
      registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
    }),
    provideTanStackQuery(
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 24 * 60 * 60 * 1000,
            refetchOnWindowFocus: true,
            retry: 2,
          },
        },
      }),
      withPersistQueryClient(() => ({
        persistOptions: {
          persister: createCachePersister(),
          maxAge: PERSIST_MAX_AGE_MS,
          buster: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0',
        },
      }))
    ),
  ],
};
```

---

### `apps/web/src/app/app.routes.ts` (route, request-response)

**Analog:** `apps/web/src/routes.tsx` (lines 1-12)

**Core pattern**:
```typescript
import { Routes } from '@angular/router';

export const routes: Routes = [
  // Child pillar routes will be attached in subsequent phases
];
```

---

### `apps/web/src/app/app.component.ts` (component, request-response)

**Analog:** `apps/web/src/App.tsx` (lines 60-77)

**Core pattern** (standalone component hosting router outlet and initializing theme):
```typescript
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  // Eagerly inject ThemeService to attach html.dark-theme and prefers-color-scheme listener
  private readonly theme = inject(ThemeService);
}
```

---

### `apps/web/src/app/app.component.spec.ts` (test, request-response)

**Analog:** `apps/web/src/App.test.tsx` (lines 6-14)

**Core testing pattern**:
```typescript
import { render } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  it('mounts the application root cleanly', async () => {
    const { container } = await render(AppComponent);
    expect(container).toBeDefined();
  });
});
```

---

### `apps/web/src/app/core/config/config.ts` (config / utility, request-response)

**Analog:** `apps/web/src/lib/config.ts` (lines 1-25)

**Imports & schema validation**:
```typescript
import { parseClientConfig, type ClientConfig } from '@hestia/shared';

function readClientConfig(): ClientConfig {
  return parseClientConfig({
    HESTIA_PUBLIC_MAGIC_LINK_ENABLED: import.meta.env['HESTIA_PUBLIC_MAGIC_LINK_ENABLED'],
    HESTIA_PUBLIC_SUPABASE_ANON_KEY: import.meta.env['HESTIA_PUBLIC_SUPABASE_ANON_KEY'],
    HESTIA_PUBLIC_VAPID_KEY: import.meta.env['HESTIA_PUBLIC_VAPID_KEY'],
  });
}

export const config: ClientConfig = {
  get magicLinkEnabled(): boolean {
    return readClientConfig().magicLinkEnabled;
  },
  get supabaseAnonKey(): string {
    return readClientConfig().supabaseAnonKey;
  },
  get vapidPublicKey(): string {
    return readClientConfig().vapidPublicKey;
  },
};
```

---

### `apps/web/src/app/core/theme/theme.service.ts` (service / store, event-driven)

**Analog:** `apps/web/src/lib/use-install-prompt.ts` (lines 26-45: mediaQuery & event listener pattern)

**Core Signal service pattern**:
```typescript
import { Injectable, signal, effect, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type ThemePreference = 'light' | 'dark' | 'auto';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'hestia-theme';
  private readonly mediaQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  readonly preference = signal<ThemePreference>(this.getInitialPreference());
  readonly isDark = signal<boolean>(false);

  constructor() {
    this.updateResolvedTheme();

    if (this.mediaQuery) {
      this.mediaQuery.addEventListener('change', () => {
        if (this.preference() === 'auto') {
          this.updateResolvedTheme();
        }
      });
    }

    effect(() => {
      const dark = this.isDark();
      const html = this.document.documentElement;
      if (dark) {
        html.classList.add('dark-theme');
      } else {
        html.classList.remove('dark-theme');
      }
    });
  }

  setPreference(pref: ThemePreference): void {
    this.preference.set(pref);
    try {
      localStorage.setItem(this.storageKey, pref);
    } catch {
      // Storage access may fail in private browsing mode
    }
    this.updateResolvedTheme();
  }

  private getInitialPreference(): ThemePreference {
    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved === 'light' || saved === 'dark' || saved === 'auto' ? saved : 'auto';
    } catch {
      return 'auto';
    }
  }

  private updateResolvedTheme(): void {
    const pref = this.preference();
    const resolvedDark = pref === 'dark' || (pref === 'auto' && (this.mediaQuery?.matches ?? false));
    this.isDark.set(resolvedDark);
  }
}
```

---

### `apps/web/src/app/core/theme/theme.service.spec.ts` (test, event-driven)

**Analog:** `apps/web/src/lib/api/client.test.ts` (lines 32-50) & `apps/web/src/test-setup.ts` (lines 8-19)

**Core pattern**:
```typescript
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let mockHtml: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    mockHtml = document.createElement('html');
    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        { provide: DOCUMENT, useValue: { documentElement: mockHtml } },
      ],
    });
    service = TestBed.inject(ThemeService);
  });

  it('initializes with default auto preference', () => {
    expect(service.preference()).toBe('auto');
  });

  it('applies dark-theme class when preference is set to dark', () => {
    service.setPreference('dark');
    expect(service.isDark()).toBe(true);
    expect(mockHtml.classList.contains('dark-theme')).toBe(true);
    expect(localStorage.getItem('hestia-theme')).toBe('dark');
  });
});
```

---

### `apps/web/src/app/core/icons/icons.ts` (model / utility, transform)

**Analog:** `apps/web/src/lib/sections.ts` (lines 1, 21-60: typed literal dictionary)

**Core pattern**:
```typescript
export const ICONS = {
  // Navigation pairs (outlined / filled per D-18)
  dashboard: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M520-600v-240h320v240H520ZM120-480v-360h320v360H120Zm400 360v-360h320v360H520Zm-400 0v-240h320v240H120Zm80-440h160v-200H200v200Zm400 360h160v-200H600v200Zm0-440h160v-80H600v80Zm-400 440h160v-80H200v80Z"/></svg>`,
  dashboard_filled: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M520-600v-240h320v240H520ZM120-480v-360h320v360H120Zm400 360v-360h320v360H520Zm-400 0v-240h320v240H120Z"/></svg>`,
  checklist: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M280-600v-80h560v80H280Zm0 160v-80h560v80H280Zm0 160v-80h560v80H280ZM160-600q-17 0-28.5-11.5T120-640q0-17 11.5-28.5T160-680q17 0 28.5 11.5T200-640q0 17-11.5 28.5T160-600Zm0 160q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440Zm0 160q-17 0-28.5-11.5T120-320q0-17 11.5-28.5T160-360q17 0 28.5 11.5T200-320q0 17-11.5 28.5T160-280Z"/></svg>`,
  checklist_filled: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M280-600v-80h560v80H280Zm0 160v-80h560v80H280Zm0 160v-80h560v80H280ZM160-600q-17 0-28.5-11.5T120-640q0-17 11.5-28.5T160-680q17 0 28.5 11.5T200-640q0 17-11.5 28.5T160-600Zm0 160q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440Zm0 160q-17 0-28.5-11.5T120-320q0-17 11.5-28.5T160-360q17 0 28.5 11.5T200-320q0 17-11.5 28.5T160-280Z"/></svg>`,
  // Common action & status icons
  add: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z"/></svg>`,
  close: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"/></svg>`,
  check: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>`,
  undo: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24" fill="currentColor"><path d="M280-360 80-560l200-200 56 57-103 103h287q116 0 198 82t82 198q0 116-82 198t-198 82H280v-80h240q83 0 141.5-58.5T720-440q0-83-58.5-141.5T520-640H233l103 103-56 57Z"/></svg>`
} as const;

export type IconName = keyof typeof ICONS;
```

---

### `apps/web/src/app/core/icons/icon-registry.ts` (service / provider, transform)

**Analog:** `apps/web/src/lib/offline/chore-errand-writes.ts` (lines 27-34: upfront registration pattern)

**Registration implementation**:
```typescript
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONS } from './icons';

export function registerMaterialSymbols(registry: MatIconRegistry, sanitizer: DomSanitizer): void {
  for (const [name, svgContent] of Object.entries(ICONS)) {
    registry.addSvgIconLiteral(name, sanitizer.bypassSecurityTrustHtml(svgContent));
  }
}
```

---

### `apps/web/src/app/core/icons/icon-registry.spec.ts` (test, transform)

**Analog:** `apps/web/src/lib/api/client.test.ts` (lines 32-43)

**Core pattern**:
```typescript
import { describe, expect, it, vi } from 'vitest';
import type { MatIconRegistry } from '@angular/material/icon';
import type { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { registerMaterialSymbols } from './icon-registry';
import { ICONS } from './icons';

describe('registerMaterialSymbols', () => {
  it('registers all defined SVGs with bypassed security trust', () => {
    const addSvgIconLiteral = vi.fn();
    const bypassSecurityTrustHtml = vi.fn((svg: string): SafeHtml => svg as unknown as SafeHtml);

    const mockRegistry = { addSvgIconLiteral } as unknown as MatIconRegistry;
    const mockSanitizer = { bypassSecurityTrustHtml } as unknown as DomSanitizer;

    registerMaterialSymbols(mockRegistry, mockSanitizer);

    const iconCount = Object.keys(ICONS).length;
    expect(addSvgIconLiteral).toHaveBeenCalledTimes(iconCount);
    expect(bypassSecurityTrustHtml).toHaveBeenCalledTimes(iconCount);
    expect(addSvgIconLiteral).toHaveBeenCalledWith('dashboard', expect.anything());
  });
});
```

---

### `apps/web/src/app/core/offline/query-persister.ts` (service / utility, file-I/O)

**Analog:** `apps/web/src/lib/offline/persist.ts` (lines 1-55)

**Imports & core implementation**:
```typescript
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { AsyncStorage } from '@tanstack/query-async-storage-persister';
import { del, get, set } from 'idb-keyval';

export const PERSIST_KEY = 'hestia-query-cache';
export const PERSIST_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const indexedDbStorage: AsyncStorage = {
  getItem: async (key: string): Promise<string | null> => {
    const val = await get<string>(key);
    return val ?? null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await set(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await del(key);
  },
};

export function createCachePersister(
  storage: AsyncStorage = indexedDbStorage,
  throttleTime = 1000,
) {
  return createAsyncStoragePersister({
    storage,
    key: PERSIST_KEY,
    throttleTime,
  });
}
```

---

### `apps/web/src/app/core/offline/query-persister.spec.ts` (test, file-I/O)

**Analog:** `apps/web/src/lib/offline/chore-errand-writes.test.ts` (lines 1-30)

**Core pattern**:
```typescript
import { describe, expect, it, vi } from 'vitest';
import { createCachePersister, PERSIST_KEY, type AsyncStorage } from './query-persister';

describe('query-persister', () => {
  it('initializes persister wrapping provided async storage', async () => {
    const store = new Map<string, string>();
    const mockStorage: AsyncStorage = {
      getItem: vi.fn(async (key: string) => store.get(key) ?? null),
      setItem: vi.fn(async (key: string, val: string) => {
        store.set(key, val);
      }),
      removeItem: vi.fn(async (key: string) => {
        store.delete(key);
      }),
    };

    const persister = createCachePersister(mockStorage, 0);
    expect(persister).toBeDefined();

    await persister.persistClient({
      timestamp: Date.now(),
      buster: '1.0.0',
      clientState: { queries: [], mutations: [] },
    });

    expect(mockStorage.setItem).toHaveBeenCalledWith(PERSIST_KEY, expect.any(String));
  });
});
```

---

### `apps/web/src/styles/_theme-colors.scss` (config / style, batch)

**Analog:** `apps/web/scripts/generate-icons.mjs` (line 9: Warm Terracotta primary seed `#8e4c32`)

**Core pattern** (Material 3 Sass palette definitions compiled from `#8e4c32`):
```scss
// Compiled from Hestia Warm Terracotta primary seed (#8e4c32)
$primary-palette: (
  0: #000000,
  10: #380d00,
  20: #5c1e0b,
  25: #6e2713,
  30: #80311c,
  35: #8e4c32, // Primary seed
  40: #a1452e,
  50: #c25e44,
  60: #e3775c,
  70: #ff9175,
  80: #ffb5a0,
  90: #ffdbd1,
  95: #ffede8,
  98: #fff8f6,
  99: #fffbff,
  100: #ffffff,
);

$tertiary-palette: (
  0: #000000,
  10: #2b1700,
  20: #482900,
  30: #673d00,
  40: #885200,
  50: #aa6a00,
  60: #ce8300,
  70: #f39d1b,
  80: #ffba59,
  90: #ffddb3,
  95: #ffeedc,
  98: #fff8f5,
  99: #fffbff,
  100: #ffffff,
);
```

---

### `apps/web/src/styles/theme.scss` (style, batch)

**Analog:** `apps/web/src/styles/reset.css` (lines 1-25)

**Core M3 theming pattern**:
```scss
@use '@angular/material' as mat;
@use './theme-colors' as colors;

@include mat.core();

$light-theme: mat.define-theme((
  color: (
    theme-type: light,
    primary: colors.$primary-palette,
    tertiary: colors.$tertiary-palette,
    use-system-variables: true,
  ),
  typography: (
    plain-family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    brand-family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    use-system-variables: true,
  ),
  density: (
    scale: 0,
  ),
));

$dark-theme: mat.define-theme((
  color: (
    theme-type: dark,
    primary: colors.$primary-palette,
    tertiary: colors.$tertiary-palette,
    use-system-variables: true,
  ),
  typography: (
    plain-family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    brand-family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    use-system-variables: true,
  ),
  density: (
    scale: 0,
  ),
));

html {
  color-scheme: light;
  @include mat.theme($light-theme);
}

html.dark-theme {
  color-scheme: dark;
  @include mat.colors($dark-theme);
}

@include mat.button-overrides((
  shape: 9999px,
));

@include mat.card-overrides((
  elevated-container-shape: 16px,
  outlined-container-shape: 16px,
));

@media (forced-colors: active) {
  .mat-mdc-card,
  .mat-mdc-button,
  .mat-mdc-dialog-container {
    border: 1px solid CanvasText;
  }
}

body {
  margin: 0;
  height: 100%;
  background-color: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
```

---

### `apps/web/scripts/check-build.mjs` (utility / test, file-I/O)

**Analog:** `apps/web/scripts/check-build.mjs` (lines 17-20, 58-82, 108-118)

**Core verification pattern**:
```javascript
const WEB = resolve(import.meta.dirname, '..');
const DIST = join(WEB, 'dist');
const SHELL_BUDGET_BYTES = 200 * 1024;

const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const shell = [...html.matchAll(/(?:src|href)="\/([^"]+\.(?:js|css))"/g)].map(([, href]) =>
  join(DIST, href),
);
if (shell.length === 0) fail('index.html referenced no entry chunk; the build looks wrong.');

const shellBytes = shell.reduce(
  (total, path) => total + gzipSync(readFileSync(path)).byteLength,
  gzipSync(Buffer.from(html)).byteLength,
);
if (shellBytes > SHELL_BUDGET_BYTES) {
  fail(`App shell is ${(shellBytes / 1024).toFixed(1)} KB gzipped, over the ${SHELL_BUDGET_BYTES / 1024} KB budget.`);
}

const manifest = JSON.parse(readFileSync(join(DIST, 'manifest.webmanifest'), 'utf8'));
if (manifest.name !== 'Hestia') fail(`manifest name is ${manifest.name}, expected "Hestia"`);
if (manifest.short_name !== 'Hestia') fail(`manifest short_name is ${manifest.short_name}, expected "Hestia"`);
if (!html.includes('<title>Hestia</title>')) fail('index.html <title> is not Hestia');

const FORBIDDEN_EXTERNAL_HOSTS = ['cdn.jsdelivr.net'];
for (const [path, content] of contents) {
  if (!path.endsWith('.js')) continue;
  for (const host of FORBIDDEN_EXTERNAL_HOSTS) {
    if (content.includes(host)) {
      fail(`Built JS asset ${path} references external host "${host}".`);
    }
  }
}
```

---

## Shared Patterns

### Signal-Driven State
**Source:** `apps/web/src/app/core/theme/theme.service.ts`
**Apply to:** All services and components interacting with user preferences or responsive breakpoints
```typescript
readonly preference = signal<ThemePreference>(this.getInitialPreference());
readonly isDark = signal<boolean>(false);

effect(() => {
  const dark = this.isDark();
  // reactive DOM update
});
```

### Static Upfront Registration
**Source:** `apps/web/src/app/core/icons/icon-registry.ts`
**Apply to:** `app.config.ts` via `provideAppInitializer()`
```typescript
provideAppInitializer(() => {
  registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
})
```

### Async Storage Adapter Pattern
**Source:** `apps/web/src/app/core/offline/query-persister.ts`
**Apply to:** All offline persistent cache modules
```typescript
export const indexedDbStorage: AsyncStorage = {
  getItem: async (key: string): Promise<string | null> => {
    const val = await get<string>(key);
    return val ?? null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await set(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await del(key);
  },
};
```

### Environment Variable Accessor
**Source:** `apps/web/src/app/core/config/config.ts`
**Apply to:** Application configuration modules
```typescript
export const config: ClientConfig = {
  get magicLinkEnabled(): boolean {
    return readClientConfig().magicLinkEnabled;
  },
  get supabaseAnonKey(): string {
    return readClientConfig().supabaseAnonKey;
  },
  get vapidPublicKey(): string {
    return readClientConfig().vapidPublicKey;
  },
};
```

---

## No Analog Found

Files with no direct analog in the pre-existing codebase (planner should reference RESEARCH.md patterns):

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `apps/web/angular.json` | config | batch | Project previously used Vite directly; official `@angular/build:application` CLI configuration structure has no predecessor in monorepo. (Use RESEARCH.md Pattern 1 & Pitfall 1). |
| `apps/web/ngsw-config.json` | config | batch | Project previously used `vite-plugin-pwa` with `injectManifest`; Angular Service Worker declarative JSON rules have no prior analog in repo. (Use RESEARCH.md Pattern 1). |
| `apps/web/src/styles/_theme-colors.scss` | config / style | batch | Repository currently uses CSS and Tailwind; Dart Sass M3 map syntax has no prior Sass analog in repo. Seed `#8e4c32` is taken from `apps/web/scripts/generate-icons.mjs`. (Use RESEARCH.md Pattern 2). |

---

## Metadata

**Analog search scope:** `apps/web/**`, `packages/**`, `scripts/**`  
**Files scanned:** 68  
**Pattern extraction date:** 2026-11-24  
