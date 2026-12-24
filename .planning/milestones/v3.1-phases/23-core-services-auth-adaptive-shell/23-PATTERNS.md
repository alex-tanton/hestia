# Phase 23: Core Services, Auth & Adaptive Shell - Pattern Map

**Mapped:** 2026-11-24  
**Files analyzed:** 28  
**Analogs found:** 28 / 28  

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `apps/web/src/app/core/auth/auth.service.ts` | service | request-response | `apps/web/src/app/core/theme/theme.service.ts` & `apps/web/src/lib/auth/auth-client.ts` | exact |
| `apps/web/src/app/core/auth/auth.service.spec.ts` | test | request-response | `apps/web/src/app/core/theme/theme.service.spec.ts` & `apps/web/src/lib/auth/auth-client.test.ts` | exact |
| `apps/web/src/app/core/auth/auth.guard.ts` | middleware | request-response | `apps/web/src/app/core/theme/theme.service.ts` | role-match |
| `apps/web/src/app/core/auth/auth.guard.spec.ts` | test | request-response | `apps/web/src/app/core/theme/theme.service.spec.ts` | role-match |
| `apps/web/src/app/core/api/api-client.service.ts` | service | request-response | `apps/web/src/lib/api/client.ts` & `apps/web/src/app/core/theme/theme.service.ts` | exact |
| `apps/web/src/app/core/api/api-client.service.spec.ts` | test | request-response | `apps/web/src/lib/api/client.test.ts` | exact |
| `apps/web/src/app/core/feedback/snackbar.service.ts` | service | event-driven | `apps/web/src/app/core/theme/theme.service.ts` | role-match |
| `apps/web/src/app/core/feedback/snackbar.service.spec.ts` | test | event-driven | `apps/web/src/app/core/theme/theme.service.spec.ts` | role-match |
| `apps/web/src/app/core/household/active-household.service.ts` | service | request-response | `apps/web/src/app/core/theme/theme.service.ts` & `apps/web/src/lib/api/keys.ts` | exact |
| `apps/web/src/app/core/household/active-household.service.spec.ts` | test | request-response | `apps/web/src/app/core/theme/theme.service.spec.ts` | exact |
| `apps/web/src/app/core/offline/offline-queue.service.ts` | service | event-driven | `apps/web/src/app/core/queries/base-query.ts` & `apps/web/src/app/core/theme/theme.service.ts` | exact |
| `apps/web/src/app/core/offline/offline-queue.service.spec.ts` | test | event-driven | `apps/web/src/app/core/offline/query-persister.spec.ts` | exact |
| `apps/web/src/app/shell/shell.component.ts` | component | event-driven | `apps/web/src/app/app.component.ts` | exact |
| `apps/web/src/app/shell/shell.component.html` | component | layout | `apps/web/src/app/app.component.ts` | role-match |
| `apps/web/src/app/shell/shell.component.scss` | style | static | `apps/web/src/styles/theme.scss` | role-match |
| `apps/web/src/app/shell/shell.component.spec.ts` | test | layout | `apps/web/src/app/app.component.spec.ts` | exact |
| `apps/web/src/app/shell/top-bar/top-bar.component.ts` | component | request-response | `apps/web/src/app/app.component.ts` | exact |
| `apps/web/src/app/shell/top-bar/top-bar.component.html` | component | layout | `apps/web/src/app/app.component.ts` | role-match |
| `apps/web/src/app/shell/top-bar/top-bar.component.scss` | style | static | `apps/web/src/styles/theme.scss` | role-match |
| `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts` | test | request-response | `apps/web/src/app/app.component.spec.ts` | exact |
| `apps/web/src/app/shell/top-bar/household-switcher-sheet.component.ts` | component | request-response | `apps/web/src/app/app.component.ts` | role-match |
| `apps/web/src/app/shell/top-bar/offline-status-sheet.component.ts` | component | request-response | `apps/web/src/app/app.component.ts` | role-match |
| `apps/web/src/app/shell/navigation/nav-destinations.ts` | config | transform | `apps/web/src/app/core/icons/icons.ts` & `apps/web/src/app/core/offline/query-persister.ts` | role-match |
| `apps/web/src/app/app.component.ts` | component | layout | `apps/web/src/app/app.component.ts` | exact |
| `apps/web/src/app/app.routes.ts` | route | request-response | `apps/web/src/app/app.routes.ts` | exact |
| `apps/web/src/app/features/hub/hub.component.ts` | component | presentation | `apps/web/src/app/app.component.ts` | role-match |
| `apps/web/src/app/features/dashboard/dashboard.component.ts` | component | presentation | `apps/web/src/app/app.component.ts` | role-match |
| `apps/web/src/app/features/auth/auth.component.ts` | component | presentation | `apps/web/src/app/app.component.ts` | role-match |

---

## Pattern Assignments

### 1. `apps/web/src/app/core/auth/auth.service.ts` (service, request-response)

**Analog:** `apps/web/src/app/core/theme/theme.service.ts` (Angular 19 Signal architecture) & `apps/web/src/lib/auth/auth-client.ts` (Supabase client lifecycle)

**Imports pattern** (copy from `theme.service.ts` lines 1-3 & `auth-client.ts` lines 1-5):
```typescript
import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query';
import { del } from 'idb-keyval';
import { config } from '../config/config';
import { PERSIST_KEY } from '../offline/query-persister';
import { SnackbarService } from '../feedback/snackbar.service';
import {
  loadSupabaseClient,
  createAuthClient,
  type AuthClient,
  type AuthState,
} from '../../../lib/auth/auth-client';
```

**Core Service & State Pattern** (copy from `theme.service.ts` lines 6-20):
```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly queryClient = inject(QueryClient);
  private readonly snackbar = inject(SnackbarService);

  private readonly _state = signal<AuthState>({ status: 'loading', userId: null });
  readonly state = this._state.asReadonly();
  readonly status = computed(() => this._state().status);
  readonly userId = computed(() => this._state().userId);
  readonly isAuthenticated = computed(() => this.status() === 'signed-in');
  readonly isInitialized = computed(() => this.status() !== 'loading');
```

**Session Initialization & Offline Trust** (copy pattern from `auth-client.ts` lines 72-96 & 23-CONTEXT.md D-23):
```typescript
  private client: AuthClient | null = null;

  constructor() {
    this.init();
  }

  private async init(): Promise<void> {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const supabasePromise = loadSupabaseClient(origin, config.supabaseAnonKey);
    this.client = createAuthClient(supabasePromise);

    this.client.subscribe((next) => {
      this._state.set(next);
    });

    // D-23: Instant offline session check from local storage without network stall
    this._state.set(this.client.getState());
  }
```

**Cache Wipe & Logout Pattern** (copy from 23-CONTEXT.md D-24 & `query-persister.ts` lines 24-26):
```typescript
  async purgeAndSignOut(): Promise<void> {
    // D-24: Purge QueryClient memory and IDB cache, reset signals, sign out and redirect
    this.queryClient.clear();
    await del(PERSIST_KEY);
    await this.client?.signOut();
    this._state.set({ status: 'signed-out', userId: null });
    this.snackbar.show('Signed out successfully.');
    await this.router.navigate(['/auth']);
  }
```

---

### 2. `apps/web/src/app/core/auth/auth.service.spec.ts` (test, request-response)

**Analog:** `apps/web/src/app/core/theme/theme.service.spec.ts` (TestBed + Signals) & `apps/web/src/lib/auth/auth-client.test.ts` (Fake Supabase Auth)

**Test Setup & Mocking Pattern** (copy from `theme.service.spec.ts` lines 1-21 & `auth-client.test.ts` lines 9-27):
```typescript
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query';
import * as idb from 'idb-keyval';
import { AuthService } from './auth.service';
import { SnackbarService } from '../feedback/snackbar.service';

vi.mock('idb-keyval', () => ({
  del: vi.fn(),
  get: vi.fn(),
  set: vi.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockQueryClient: { clear: ReturnType<typeof vi.fn> };
  let mockSnackbar: { show: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockRouter = { navigate: vi.fn(() => Promise.resolve(true)) };
    mockQueryClient = { clear: vi.fn() };
    mockSnackbar = { show: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: Router, useValue: mockRouter },
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });
```

**Assertion Pattern for D-23 and D-24** (copy from `theme.service.spec.ts` lines 41-63):
```typescript
  it('purges memory cache, clears IDB cache, and redirects to /auth on purgeAndSignOut', async () => {
    service = TestBed.inject(AuthService);
    await service.purgeAndSignOut();

    expect(mockQueryClient.clear).toHaveBeenCalledTimes(1);
    expect(idb.del).toHaveBeenCalledWith('hestia-query-cache');
    expect(mockSnackbar.show).toHaveBeenCalledWith('Signed out successfully.');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/auth']);
    expect(service.isAuthenticated()).toBe(false);
  });
```

---

### 3. `apps/web/src/app/core/auth/auth.guard.ts` (middleware, request-response)

**Analog:** `apps/web/src/app/core/theme/theme.service.ts` (`inject()` helper pattern)

**Functional Guard Pattern** (canonical Angular 19 `CanActivateFn` with DI):
```typescript
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Functional route guard enforcing authentication for protected routes.
 * D-22: Direct redirect to /auth with clean URL on unauthenticated access.
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/auth']);
};
```

---

### 4. `apps/web/src/app/core/auth/auth.guard.spec.ts` (test, request-response)

**Analog:** `apps/web/src/app/core/theme/theme.service.spec.ts` lines 10-21

**Execution Pattern with `TestBed.runInInjectionContext`**:
```typescript
import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  it('returns true when user is authenticated', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { isAuthenticated: () => true },
        },
        {
          provide: Router,
          useValue: { createUrlTree: vi.fn() },
        },
      ],
    });

    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));
    expect(result).toBe(true);
  });

  it('redirects to /auth when user is unauthenticated', () => {
    const fakeUrlTree = {} as UrlTree;
    const createUrlTreeSpy = vi.fn(() => fakeUrlTree);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { isAuthenticated: () => false },
        },
        {
          provide: Router,
          useValue: { createUrlTree: createUrlTreeSpy },
        },
      ],
    });

    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));
    expect(createUrlTreeSpy).toHaveBeenCalledWith(['/auth']);
    expect(result).toBe(fakeUrlTree);
  });
});
```

---

### 5. `apps/web/src/app/core/api/api-client.service.ts` (service, request-response)

**Analog:** `apps/web/src/lib/api/client.ts` (401 retry, token injection, problem parsing) & `apps/web/src/app/core/theme/theme.service.ts` (`@Injectable({ providedIn: 'root' })`)

**Imports & Service Wrapper Pattern** (copy from `client.ts` lines 1-15 & `theme.service.ts` lines 6-8):
```typescript
import { Injectable, inject } from '@angular/core';
import type { z } from 'zod';
import { createApiClient, type ApiClient, type HttpMethod } from '../../../lib/api/client';
import { AuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly auth = inject(AuthService);
  private readonly client: ApiClient;

  constructor() {
    this.client = createApiClient({
      getAccessToken: () => this.auth.getAccessToken(),
      refreshAccessToken: () => this.auth.refreshAccessToken(),
      onUnauthorized: () => this.auth.purgeAndSignOut(),
    });
  }

  request<S extends z.ZodType>(params: {
    method: HttpMethod;
    path: string;
    schema: S;
    body?: unknown;
    signal?: AbortSignal;
  }): Promise<z.infer<S>> {
    return this.client.request(params);
  }

  send(params: {
    method: HttpMethod;
    path: string;
    body?: unknown;
    signal?: AbortSignal;
  }): Promise<void> {
    return this.client.send(params);
  }
}
```

---

### 6. `apps/web/src/app/core/api/api-client.service.spec.ts` (test, request-response)

**Analog:** `apps/web/src/lib/api/client.test.ts` lines 32-102

**Mocking & Execution Pattern**:
```typescript
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { z } from 'zod';
import { ApiClientService } from './api-client.service';
import { AuthService } from '../auth/auth.service';

describe('ApiClientService', () => {
  let service: ApiClientService;
  let mockAuth: {
    getAccessToken: ReturnType<typeof vi.fn>;
    refreshAccessToken: ReturnType<typeof vi.fn>;
    purgeAndSignOut: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockAuth = {
      getAccessToken: vi.fn(() => Promise.resolve('valid-token')),
      refreshAccessToken: vi.fn(() => Promise.resolve('new-token')),
      purgeAndSignOut: vi.fn(() => Promise.resolve()),
    };

    TestBed.configureTestingModule({
      providers: [ApiClientService, { provide: AuthService, useValue: mockAuth }],
    });

    service = TestBed.inject(ApiClientService);
  });
```

---

### 7. `apps/web/src/app/core/feedback/snackbar.service.ts` (service, event-driven)

**Analog:** `apps/web/src/app/core/theme/theme.service.ts` (Singleton service structure) & 23-RESEARCH.md Pattern 2

**Imports Pattern**:
```typescript
import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';

export interface SnackbarRequest {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration: number;
  isAction: boolean;
}
```

**FIFO Queue & Precedence Pattern** (copy from 23-CONTEXT.md D-16 & 23-RESEARCH.md lines 292-334):
```typescript
@Injectable({ providedIn: 'root' })
export class SnackbarService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly queue: SnackbarRequest[] = [];
  private isShowing = false;

  show(message: string, duration = 4000): void {
    this.enqueue({ message, duration, isAction: false });
  }

  showUndo(message: string, onUndo: () => void): void {
    // Action toasts take precedence and hold until action/dismiss (duration: 0) (D-16, NAV-03)
    this.enqueue(
      { message, actionLabel: 'Undo', onAction: onUndo, duration: 0, isAction: true },
      true
    );
  }

  private enqueue(req: SnackbarRequest, priority = false): void {
    if (priority) {
      this.queue.unshift(req);
    } else {
      this.queue.push(req);
    }
    this.processQueue();
  }

  private processQueue(): void {
    if (this.isShowing || this.queue.length === 0) return;
    const current = this.queue.shift()!;
    this.isShowing = true;

    const ref = this.snackBar.open(current.message, current.actionLabel, {
      duration: current.duration,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });

    if (current.onAction) {
      ref.onAction().subscribe(() => current.onAction?.());
    }

    ref.afterDismissed().subscribe(() => {
      this.isShowing = false;
      this.processQueue();
    });
  }
}
```

---

### 8. `apps/web/src/app/core/feedback/snackbar.service.spec.ts` (test, event-driven)

**Analog:** `apps/web/src/app/core/theme/theme.service.spec.ts`

**MatSnackBar Mocking & Verification Pattern**:
```typescript
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { SnackbarService } from './snackbar.service';

describe('SnackbarService', () => {
  let service: SnackbarService;
  let snackBarMock: { open: ReturnType<typeof vi.fn> };
  let actionSubject: Subject<void>;
  let dismissedSubject: Subject<void>;

  beforeEach(() => {
    actionSubject = new Subject();
    dismissedSubject = new Subject();
    snackBarMock = {
      open: vi.fn(() => ({
        onAction: () => actionSubject.asObservable(),
        afterDismissed: () => dismissedSubject.asObservable(),
      })),
    };

    TestBed.configureTestingModule({
      providers: [SnackbarService, { provide: MatSnackBar, useValue: snackBarMock }],
    });
    service = TestBed.inject(SnackbarService);
  });

  it('displays transient notifications with 4000ms duration', () => {
    service.show('Item added');
    expect(snackBarMock.open).toHaveBeenCalledWith('Item added', undefined, {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });
  });

  it('prioritizes Undo action notifications to front of queue with duration 0 (D-16)', () => {
    service.show('Transient 1');
    service.show('Transient 2');
    const onUndo = vi.fn();
    service.showUndo('Item deleted', onUndo);

    // Dismiss first toast to let next queue item pop
    dismissedSubject.next();

    expect(snackBarMock.open).toHaveBeenLastCalledWith('Item deleted', 'Undo', {
      duration: 0,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });
  });
});
```

---

### 9. `apps/web/src/app/core/household/active-household.service.ts` (service, request-response)

**Analog:** `apps/web/src/app/core/theme/theme.service.ts` (localStorage signal state) & `apps/web/src/lib/api/keys.ts` (`HOUSEHOLD_SCOPE` cache eviction)

**Imports & Service Implementation**:
```typescript
import { Injectable, signal, inject } from '@angular/core';
import { QueryClient } from '@tanstack/angular-query';
import { HOUSEHOLD_SCOPE } from '../../../lib/api/keys';

export interface ActiveHousehold {
  id: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class ActiveHouseholdService {
  private readonly queryClient = inject(QueryClient);
  private readonly storageKey = 'hestia-active-household';

  private readonly _activeHousehold = signal<ActiveHousehold | null>(this.getInitialHousehold());
  readonly activeHousehold = this._activeHousehold.asReadonly();

  switchHousehold(household: ActiveHousehold): void {
    // Evict all household-scoped queries to guarantee strict isolation between households
    this.queryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE });
    this._activeHousehold.set(household);
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(household));
    } catch {
      // Handle storage quota or private browsing mode
    }
  }

  private getInitialHousehold(): ActiveHousehold | null {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
```

---

### 10. `apps/web/src/app/core/household/active-household.service.spec.ts` (test, request-response)

**Analog:** `apps/web/src/app/core/theme/theme.service.spec.ts` lines 23-49

**Test Pattern**:
```typescript
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { ActiveHouseholdService } from './active-household.service';
import { HOUSEHOLD_SCOPE } from '../../../lib/api/keys';

describe('ActiveHouseholdService', () => {
  let service: ActiveHouseholdService;
  let mockQueryClient: { removeQueries: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    localStorage.clear();
    mockQueryClient = { removeQueries: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        ActiveHouseholdService,
        { provide: QueryClient, useValue: mockQueryClient },
      ],
    });
    service = TestBed.inject(ActiveHouseholdService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('evicts HOUSEHOLD_SCOPE queries upon switching household', () => {
    service.switchHousehold({ id: 'h-2', name: 'Mountain Cabin' });

    expect(mockQueryClient.removeQueries).toHaveBeenCalledWith({ queryKey: HOUSEHOLD_SCOPE });
    expect(service.activeHousehold()).toEqual({ id: 'h-2', name: 'Mountain Cabin' });
  });
});
```

---

### 11. `apps/web/src/app/core/offline/offline-queue.service.ts` (service, event-driven)

**Analog:** `apps/web/src/app/core/queries/base-query.ts` lines 98-115 (Network event hooks) & 23-RESEARCH.md Pattern 3

**Network & Sync Transition Pattern** (copy from 23-CONTEXT.md D-13, D-14, D-15):
```typescript
import { Injectable, signal, inject } from '@angular/core';
import { QueryClient } from '@tanstack/angular-query';

export type SyncStatus = 'idle' | 'offline' | 'syncing' | 'synced';

@Injectable({ providedIn: 'root' })
export class OfflineQueueService {
  private readonly queryClient = inject(QueryClient);

  readonly isOnline = signal<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  readonly syncStatus = signal<SyncStatus>(this.isOnline() ? 'idle' : 'offline');
  readonly pendingMutationCount = signal<number>(0);

  constructor() {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('online', () => this.handleNetworkChange(true));
      window.addEventListener('offline', () => this.handleNetworkChange(false));
    }
  }

  handleNetworkChange(online: boolean): void {
    this.isOnline.set(online);
    if (!online) {
      this.syncStatus.set('offline');
    } else {
      this.triggerSync();
    }
  }

  async triggerSync(): Promise<void> {
    this.syncStatus.set('syncing');
    try {
      await this.queryClient.resumePausedMutations();
      // D-15: Gentle 3s transition to check_circle / 'synced' upon reconnect
      this.syncStatus.set('synced');
      setTimeout(() => {
        if (this.syncStatus() === 'synced') {
          this.syncStatus.set('idle');
        }
      }, 3000);
    } catch {
      this.syncStatus.set('idle');
    }
  }
}
```

---

### 12. `apps/web/src/app/core/offline/offline-queue.service.spec.ts` (test, event-driven)

**Analog:** `apps/web/src/app/core/offline/query-persister.spec.ts` lines 1-24 & `apps/web/src/app/core/theme/theme.service.spec.ts`

**Fake Timer & Transition Test Pattern**:
```typescript
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { OfflineQueueService } from './offline-queue.service';

describe('OfflineQueueService', () => {
  let service: OfflineQueueService;
  let mockQueryClient: { resumePausedMutations: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    vi.useFakeTimers();
    mockQueryClient = { resumePausedMutations: vi.fn(() => Promise.resolve()) };
    TestBed.configureTestingModule({
      providers: [OfflineQueueService, { provide: QueryClient, useValue: mockQueryClient }],
    });
    service = TestBed.inject(OfflineQueueService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('transitions through syncing -> synced (3000ms) -> idle upon reconnect (D-15)', async () => {
    service.handleNetworkChange(false);
    expect(service.syncStatus()).toBe('offline');

    const syncPromise = service.triggerSync();
    expect(service.syncStatus()).toBe('syncing');

    await syncPromise;
    expect(service.syncStatus()).toBe('synced');

    vi.advanceTimersByTime(3000);
    expect(service.syncStatus()).toBe('idle');
  });
});
```

---

### 13. `apps/web/src/app/shell/shell.component.ts` (component, event-driven / layout)

**Analog:** `apps/web/src/app/app.component.ts` lines 1-35

**CDK BreakpointObserver & Standalone Imports Pattern** (copy from 23-RESEARCH.md Pattern 1):
```typescript
import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { filter, map } from 'rxjs/operators';
import { TopBarComponent } from './top-bar/top-bar.component';
import { NAV_DESTINATIONS } from './navigation/nav-destinations';
import { ActiveHouseholdService } from '../core/household/active-household.service';

export const COMPACT_BREAKPOINT = '(max-width: 599.98px)';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatDividerModule,
    TopBarComponent,
  ],
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);
  readonly householdService = inject(ActiveHouseholdService);

  readonly isMobile = toSignal(
    this.breakpointObserver.observe(COMPACT_BREAKPOINT).pipe(map((r) => r.matches)),
    { initialValue: false }
  );

  readonly destinations = NAV_DESTINATIONS;
  readonly pageTitle = signal<string>('Dashboard');

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => {
        // D-06: Reset scroll to top immediately on navigation
        if (typeof window !== 'undefined') {
          window.scrollTo(0, 0);
        }
      });
  }
}
```

---

### 14. `apps/web/src/app/shell/shell.component.html` (component, layout)

**Analog:** `apps/web/src/app/app.component.ts` lines 11-21

**MD3 Template Pattern with Angular Modern Control Flow** (`@if` / `@for`):
```html
<div class="shell-container" [class.mobile-layout]="isMobile()">
  @if (!isMobile()) {
    <!-- Desktop 80px Compact Navigation Rail (D-17, D-18, D-19) -->
    <nav class="nav-rail" aria-label="Desktop Navigation">
      <div class="nav-rail-destinations">
        @for (item of destinations; track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="active"
            class="nav-rail-item"
            [attr.aria-label]="item.label"
          >
            <div class="active-indicator">
              <mat-icon [svgIcon]="isActive(item.route) ? item.iconFilled : item.icon"></mat-icon>
            </div>
            <span class="nav-rail-label">{{ item.label }}</span>
          </a>
        }
      </div>
      <div class="nav-rail-footer">
        <a routerLink="/settings" routerLinkActive="active" class="nav-rail-item" aria-label="Settings">
          <mat-icon svgIcon="settings"></mat-icon>
          <span class="nav-rail-label">Settings</span>
        </a>
      </div>
    </nav>
    <mat-divider [vertical]="true"></mat-divider>
  }

  <div class="main-canvas">
    <app-top-bar
      [title]="pageTitle()"
      [householdName]="householdService.activeHousehold()?.name ?? 'No household'"
      [isMobile]="isMobile()!"
    ></app-top-bar>

    <main class="content-container">
      <router-outlet></router-outlet>
    </main>
  </div>

  @if (isMobile()) {
    <!-- Mobile 5-destination Bottom Navigation Bar (D-01, D-04, D-05) -->
    <nav class="bottom-nav-bar" aria-label="Mobile Navigation">
      @for (item of destinations; track item.route) {
        <a
          [routerLink]="item.route"
          routerLinkActive="active"
          class="bottom-nav-item"
          [attr.aria-label]="item.label"
        >
          <div class="active-indicator">
            <mat-icon [svgIcon]="isActive(item.route) ? item.iconFilled : item.icon"></mat-icon>
          </div>
          <span class="bottom-nav-label">{{ item.label }}</span>
        </a>
      }
    </nav>
  }
</div>
```

---

### 15. `apps/web/src/app/shell/shell.component.scss` (style, static)

**Analog:** `apps/web/src/styles/theme.scss` lines 78-84 & MD3 token conventions

**M3 Token Styling Pattern** (Zero custom classes, 100% token-driven, zero `::ng-deep`):
```scss
:host {
  display: block;
  height: 100vh;
  overflow: hidden;
}

.shell-container {
  display: flex;
  height: 100%;
  width: 100%;
  background-color: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);

  &.mobile-layout {
    flex-direction: column;
  }
}

.nav-rail {
  width: 80px; // D-17
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 12px 0;
  background-color: var(--mat-sys-surface-container);
}

.main-canvas {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.content-container {
  max-width: 1200px; // D-20
  width: 100%;
  margin: 0 auto;
  padding: 24px;
  box-sizing: border-box;
}

.bottom-nav-bar {
  height: 80px;
  display: flex;
  background-color: var(--mat-sys-surface-container);
  border-top: 1px solid var(--mat-sys-outline-variant);
}

.active-indicator {
  border-radius: 9999px;
  transition: background-color 200ms ease;

  .active & {
    background-color: var(--mat-sys-secondary-container); // D-04
    color: var(--mat-sys-on-secondary-container);
  }
}
```

---

### 16. `apps/web/src/app/shell/shell.component.spec.ts` (test, layout)

**Analog:** `apps/web/src/app/app.component.spec.ts` lines 1-23

**Breakpoint & Rendering Test Pattern**:
```typescript
import { TestBed } from '@angular/core/testing';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { provideRouter } from '@angular/router';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { render, screen } from '@testing-library/angular';
import { describe, expect, it, vi } from 'vitest';
import { BehaviorSubject } from 'rxjs';
import { ShellComponent, COMPACT_BREAKPOINT } from './shell.component';
import { registerMaterialSymbols } from '../core/icons/icon-registry';
import { ActiveHouseholdService } from '../core/household/active-household.service';
import { OfflineQueueService } from '../core/offline/offline-queue.service';

describe('ShellComponent', () => {
  it('renders bottom Navigation Bar on mobile (<600px) and hides Navigation Rail (NAV-01, D-01)', async () => {
    const breakpoint$ = new BehaviorSubject<BreakpointState>({ matches: true, breakpoints: {} });

    await render(ShellComponent, {
      providers: [
        provideRouter([]),
        {
          provide: BreakpointObserver,
          useValue: { observe: () => breakpoint$.asObservable() },
        },
        {
          provide: ActiveHouseholdService,
          useValue: { activeHousehold: () => ({ id: '1', name: 'Home' }) },
        },
        {
          provide: OfflineQueueService,
          useValue: { syncStatus: () => 'idle', isOnline: () => true },
        },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    expect(screen.getByLabelText('Mobile Navigation')).toBeInTheDocument();
    expect(screen.queryByLabelText('Desktop Navigation')).toBeNull();
  });
});
```

---

### 17. `apps/web/src/app/shell/top-bar/top-bar.component.ts` (component, request-response)

**Analog:** `apps/web/src/app/app.component.ts` lines 1-10 & 23-RESEARCH.md Pattern 3

**TopBar Component Definition**:
```typescript
import { Component, ChangeDetectionStrategy, inject, input } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { RouterLink } from '@angular/router';
import { HouseholdSwitcherSheetComponent } from './household-switcher-sheet.component';
import { OfflineStatusSheetComponent } from './offline-status-sheet.component';
import { OfflineQueueService } from '../../core/offline/offline-queue.service';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    RouterLink,
  ],
  templateUrl: './top-bar.component.html',
  styleUrls: ['./top-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBarComponent {
  private readonly bottomSheet = inject(MatBottomSheet);
  readonly offlineQueue = inject(OfflineQueueService);

  readonly title = input.required<string>();
  readonly householdName = input.required<string>();
  readonly isMobile = input.required<boolean>();
  readonly isElevated = input<boolean>(false);

  openHouseholdSwitcher(): void {
    if (this.isMobile()) {
      // D-03: BottomSheet on mobile (<600px)
      this.bottomSheet.open(HouseholdSwitcherSheetComponent);
    }
  }

  openStatusSheet(): void {
    // D-14: Detailed offline queue summary popover
    this.bottomSheet.open(OfflineStatusSheetComponent);
  }
}
```

---

### 18. `apps/web/src/app/shell/top-bar/top-bar.component.html` (component, layout)

**Analog:** `apps/web/src/app/app.component.ts` lines 11-17 & 23-CONTEXT.md D-02, D-09, D-10, D-13

**Single-`<h1>` & Toolbar Actions Template**:
```html
<mat-toolbar [class.elevated]="isElevated()" class="top-bar">
  <!-- Strict single <h1> accessibility standard (D-10, NAV-02) -->
  <h1 class="mat-title-large page-title">{{ title() }}</h1>

  <span class="spacer"></span>

  <!-- Offline Status Chip (D-13, D-15) -->
  @if (offlineQueue.syncStatus() !== 'idle') {
    <button
      mat-button
      class="status-chip"
      (click)="openStatusSheet()"
      [attr.aria-label]="'Connection status: ' + offlineQueue.syncStatus()"
    >
      <mat-icon
        [svgIcon]="
          offlineQueue.syncStatus() === 'synced'
            ? 'check_circle'
            : offlineQueue.syncStatus() === 'offline'
              ? 'cloud_off'
              : 'sync'
        "
      ></mat-icon>
      @if (!isMobile()) {
        <span>{{ offlineQueue.syncStatus() }}</span>
      }
    </button>
  }

  <!-- Household Switcher (D-02, D-03) -->
  @if (!isMobile()) {
    <button mat-button [matMenuTriggerFor]="householdMenu" class="household-chip">
      <mat-icon svgIcon="group"></mat-icon>
      <span>{{ householdName() }}</span>
      <mat-icon svgIcon="expand_more"></mat-icon>
    </button>
    <mat-menu #householdMenu="matMenu">
      <button mat-menu-item disabled>
        <span>No other households</span>
      </button>
      <a mat-menu-item routerLink="/settings">
        <mat-icon svgIcon="settings"></mat-icon>
        <span>Manage Households</span>
      </a>
    </mat-menu>
  } @else {
    <button mat-button (click)="openHouseholdSwitcher()" class="household-chip">
      <mat-icon svgIcon="group"></mat-icon>
      <span>{{ householdName() }}</span>
      <mat-icon svgIcon="expand_more"></mat-icon>
    </button>
    <!-- Mobile Settings shortcut icon in TopBar (D-01, D-11) -->
    <a mat-icon-button routerLink="/settings" aria-label="Settings">
      <mat-icon svgIcon="settings"></mat-icon>
    </a>
  }
</mat-toolbar>
```

---

### 19. `apps/web/src/app/shell/top-bar/top-bar.component.spec.ts` (test, request-response)

**Analog:** `apps/web/src/app/app.component.spec.ts` lines 10-23

**Verification Pattern for Single-`<h1>` (NAV-02, D-10)**:
```typescript
import { render, screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { TopBarComponent } from './top-bar.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { OfflineQueueService } from '../../core/offline/offline-queue.service';

describe('TopBarComponent', () => {
  it('enforces single <h1> level heading displaying the active screen title (NAV-02, D-10)', async () => {
    await render(TopBarComponent, {
      componentInputs: {
        title: 'Meal Planner',
        householdName: 'Our Family',
        isMobile: false,
      },
      providers: [
        {
          provide: OfflineQueueService,
          useValue: { syncStatus: () => 'idle' },
        },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Meal Planner');
  });
});
```

---

### 20. `apps/web/src/app/shell/navigation/nav-destinations.ts` (config, transform)

**Analog:** `apps/web/src/app/core/icons/icons.ts` lines 5-29 & `apps/web/src/app/core/offline/query-persister.ts`

**Destination Metadata Definition** (copy from 23-CONTEXT.md D-01, D-04, D-05, D-07):
```typescript
import { type IconName } from '../core/icons/icons';

export interface NavDestination {
  readonly route: string;
  readonly label: string;
  readonly icon: IconName;
  readonly iconFilled: IconName;
  readonly badgeKey?: 'lists' | 'hub';
}

export const NAV_DESTINATIONS: readonly NavDestination[] = [
  {
    route: '/dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    iconFilled: 'dashboard_filled',
  },
  {
    route: '/lists',
    label: 'Lists',
    icon: 'checklist',
    iconFilled: 'checklist_filled',
    badgeKey: 'lists',
  },
  {
    route: '/deals',
    label: 'Deals',
    icon: 'receipt_long',
    iconFilled: 'receipt_long_filled',
  },
  {
    route: '/meals',
    label: 'Meals',
    icon: 'restaurant',
    iconFilled: 'restaurant_filled',
  },
  {
    route: '/hub',
    label: 'Hub',
    icon: 'cleaning_services',
    iconFilled: 'cleaning_services_filled',
    badgeKey: 'hub',
  },
] as const;
```

---

### 21. `apps/web/src/app/features/hub/hub.component.ts` (component, presentation)

**Analog:** `apps/web/src/app/app.component.ts` lines 7-32 & 23-CONTEXT.md D-08

**Card Hub Component Definition**:
```typescript
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-hub',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule, RouterLink],
  template: `
    <div class="hub-grid">
      <!-- Inner screen views strictly demoted to <h2> per D-10 -->
      <mat-card appearance="outlined" class="hub-card">
        <mat-card-header>
          <mat-icon mat-card-avatar svgIcon="receipt_long"></mat-icon>
          <mat-card-title>
            <h2 class="mat-title-medium">Bills & Payments</h2>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="mat-body-medium">Track shared recurring expenses and upcoming due dates.</p>
        </mat-card-content>
      </mat-card>

      <mat-card appearance="outlined" class="hub-card">
        <mat-card-header>
          <mat-icon mat-card-avatar svgIcon="cleaning_services"></mat-icon>
          <mat-card-title>
            <h2 class="mat-title-medium">Chores & Rotation</h2>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="mat-body-medium">Assign and rotate recurring household duties.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .hub-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HubComponent {}
```

---

### 22. `apps/web/src/app/app.component.ts` (component, layout)

**Analog:** `apps/web/src/app/app.component.ts` (itself, modified to add Session Boot Splash D-21)

**Boot Splash & Shell Integration Pattern** (copy from 23-CONTEXT.md D-21 & `theme.service.ts` line 33):
```typescript
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from './core/theme/theme.service';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MatProgressSpinnerModule, MatIconModule],
  template: `
    @if (!auth.isInitialized()) {
      <!-- Branded splash screen (D-21) -->
      <div class="boot-splash" role="status" aria-label="Loading application">
        <mat-icon svgIcon="dashboard" class="brand-logo"></mat-icon>
        <mat-progress-spinner mode="indeterminate" diameter="36"></mat-progress-spinner>
      </div>
    } @else {
      <router-outlet></router-outlet>
    }
  `,
  styles: [
    `
      .boot-splash {
        height: 100vh;
        width: 100vw;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 24px;
        background-color: var(--mat-sys-surface-container-lowest);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly themeService = inject(ThemeService);
  readonly auth = inject(AuthService);
}
```

---

### 23. `apps/web/src/app/app.routes.ts` (route, request-response)

**Analog:** `apps/web/src/app/app.routes.ts` lines 1-3

**Protected Child Routes & Route Titles Pattern** (copy from 23-CONTEXT.md D-10, D-22):
```typescript
import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { ShellComponent } from './shell/shell.component';

export const routes: Routes = [
  {
    path: 'auth',
    loadComponent: () =>
      import('./features/auth/auth.component').then((m) => m.AuthComponent),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'hub',
        data: { title: 'Hub' },
        loadComponent: () =>
          import('./features/hub/hub.component').then((m) => m.HubComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
```

---

## Shared Patterns

### 1. Angular Standalone OnPush Component Pattern
**Source:** `apps/web/src/app/app.component.ts` (lines 7-32)  
**Apply to:** All component files (`ShellComponent`, `TopBarComponent`, `HouseholdSwitcherSheetComponent`, `OfflineStatusSheetComponent`, `HubComponent`)
```typescript
@Component({
  selector: 'app-[name]',
  standalone: true,
  imports: [/* strict explicit module imports */],
  templateUrl: './[name].component.html',
  styleUrls: ['./[name].component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class [Name]Component {
  // Use inject() for DI, input() / output() for component communication
}
```

### 2. Angular Signals Singleton Service Pattern
**Source:** `apps/web/src/app/core/theme/theme.service.ts` (lines 6-20)  
**Apply to:** All core singleton services (`AuthService`, `ActiveHouseholdService`, `OfflineQueueService`, `SnackbarService`)
```typescript
@Injectable({ providedIn: 'root' })
export class [Name]Service {
  private readonly _state = signal<State>(initialState);
  readonly state = this._state.asReadonly();
  readonly derived = computed(() => transform(this._state()));
}
```

### 3. Safe LocalStorage Access with Graceful Degradation
**Source:** `apps/web/src/app/core/theme/theme.service.ts` (lines 47-51, 55-61)  
**Apply to:** `ActiveHouseholdService`, `ThemeService`, `AuthService`
```typescript
try {
  localStorage.setItem(storageKey, value);
} catch {
  // Graceful degradation for private browsing / sandboxed quota errors
}
```

### 4. TanStack Cache Eviction & Partitioning
**Source:** `apps/web/src/lib/api/keys.ts` (lines 1-6) & `apps/web/src/app/core/offline/query-persister.ts` (line 26)  
**Apply to:** `ActiveHouseholdService` (household switch) and `AuthService` (sign out)
```typescript
// On household switch:
this.queryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE });

// On sign-out (D-24):
this.queryClient.clear();
await del(PERSIST_KEY);
```

### 5. Component DOM Testing with Testing-Library and Vitest
**Source:** `apps/web/src/app/app.component.spec.ts` (lines 1-23)  
**Apply to:** All component test files
```typescript
import { render, screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { registerMaterialSymbols } from '../core/icons/icon-registry';

const { container } = await render(TargetComponent, {
  providers: [
    provideAppInitializer(() => {
      registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
    }),
  ],
});
```

---

## No Analog Found

Every file to be created or modified has an exact or role-match analog in the existing codebase.

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| *None* | — | — | Full codebase coverage achieved across Angular 19 services, components, and tests. |

---

## Metadata

**Analog search scope:** `apps/web/src/app/**/*`, `apps/web/src/lib/**/*`, `apps/web/src/styles/**/*`  
**Files scanned:** 64 tracked codebase files  
**Pattern extraction date:** 2026-11-24  
