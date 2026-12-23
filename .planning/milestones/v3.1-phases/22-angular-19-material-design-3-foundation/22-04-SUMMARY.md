---
phase: 22-angular-19-material-design-3-foundation
plan: "04"
subsystem: web
tags: [tanstack-query, angular-signals, indexeddb, idb-keyval, offline-cache, background-sync]
requires:
  - phase: 22-02
    provides: Angular 19 standalone application shell, ThemeService
provides:
  - IndexedDB query cache persister with createAsyncStoragePersister and idb-keyval
  - 5-minute staleTime and 24-hour gcTime QueryClient defaults
  - Domain query service architecture with injectDomainQuery and BaseDomainQueryService
  - Pure Angular Signals for query state (data, isLoading, isError, error)
  - Automatic background synchronization via onlineManager upon network reconnection
affects:
  - apps/web
tech-stack:
  added: []
  patterns:
    - AsyncStorage adapter wrapping idb-keyval with 'hestia-query-cache' key
    - Domain query encapsulation via injectDomainQuery returning native Angular Signals
    - OnlineManager and focusManager background query synchronization
key-files:
  created:
    - apps/web/src/app/core/offline/query-persister.spec.ts
    - apps/web/src/app/core/queries/base-query.ts
    - apps/web/src/app/core/queries/base-query.spec.ts
  modified:
    - apps/web/src/app/core/offline/query-persister.ts
decisions:
  - "Configured 5-minute staleTime and 24-hour gcTime defaults on TanStack Query to prevent premature cache eviction during offline sessions."
  - "Encapsulated injectQuery behind injectDomainQuery and BaseDomainQueryService, exposing typed Angular Signals for presentation components."
  - "Configured TanStack Query onlineManager and focusManager event listeners for automatic background synchronization when reconnecting to network."
metrics:
  duration: 14m
  completed_date: "2026-11-24T17:30:00Z"
status: complete
actuals:
  tokens: 3967
  tasks: 2
  commits: 2
plan_head_before: ebb80aaa68d1a03799641ac56771d638db6d0f04
plan_head_after: d9d6857b8be3a66507ee0771999a882bb8f92a77
---

# Phase 22 Plan 04: Query Persistence and Domain Architecture Summary

IndexedDB query cache persistence for TanStack Query using createAsyncStoragePersister and idb-keyval, configured with 5-minute staleTime and 24-hour gcTime defaults, paired with a dedicated domain query service architecture exposing reactive Angular Signals and automatic online reconnection synchronization.

## Key Deliverables Built & Verified

1. **IndexedDB Query Cache Persistence**:
   - Implemented `indexedDbStorage` wrapping `idb-keyval`'s `get`, `set`, and `del` in `AsyncStorage` interface with null fallback for missing items.
   - Preserved canonical cache key `PERSIST_KEY = 'hestia-query-cache'` and defined `PERSIST_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000` (7 days).
   - Exported `createCachePersister(storage, throttleTime)` initializing `createAsyncStoragePersister` with configurable throttle time.
   - Defined `DEFAULT_QUERY_OPTIONS` configuring `staleTime: 5 * 60 * 1000` (5 minutes) and `gcTime: 24 * 60 * 60 * 1000` (24 hours) to avoid premature cache eviction during offline cold starts.
   - Authored comprehensive unit tests in `apps/web/src/app/core/offline/query-persister.spec.ts` covering constants, storage methods, serialization, deserialization, and cache clearance.

2. **Domain Query Service Architecture & Online Sync**:
   - Created `apps/web/src/app/core/queries/base-query.ts` defining `DomainQueryResult<TData, TError>` exposing typed Angular Signals (`data`, `isLoading`, `isError`, `error`, `isFetching`, `isSuccess`) paired with a `refetch` action method.
   - Implemented `injectDomainQuery` (aliased as `createDomainQuery`) encapsulating `@tanstack/angular-query`'s `injectQuery` so components remain strictly presentation-focused without imperative RxJS subscriptions.
   - Created abstract `BaseDomainQueryService` for service-based domain query encapsulation with injection context delegation.
   - Configured `configureOnlineSync()` attaching `onlineManager` and `focusManager` event listeners to window events, guaranteeing automatic background refetching of stale queries when network re-establishes.
   - Authored unit tests in `apps/web/src/app/core/queries/base-query.spec.ts` verifying reactive Signal updates upon query resolution, error propagation without unhandled rejections, on-demand `refetch()` execution, and background online reconnection synchronization.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] TypeScript strict types for PersistedClient and DehydratedQuery in query persister tests**
- **Found during:** Task 1 commit hook
- **Issue:** Mocking `persistClient` payload required exact `PersistedClient` interface properties (`dehydratedAt`, `dataUpdatedAt`, `errorUpdatedAt`) to satisfy strict `tsc --noEmit`.
- **Fix:** Derived `PersistedClient` type directly from `Parameters<ReturnType<typeof createCachePersister>['persistClient']>[0]` and populated valid dehydrated state fields with deterministic clock timestamp.
- **Files modified:** `apps/web/src/app/core/offline/query-persister.spec.ts`
- **Commit:** `d1e59e1`

**2. [Rule 1 - Bug] Angular Component fixture change detection in query tests**
- **Found during:** Task 2 verification
- **Issue:** `TestQueryComponent` mounting in Vitest JSDOM environment required `fixture.detectChanges()` to initialize the query lifecycle.
- **Fix:** Added `fixture.detectChanges()` before asserting reactive Signal updates in component test case.
- **Files modified:** `apps/web/src/app/core/queries/base-query.spec.ts`
- **Commit:** `d9d6857`

## Known Stubs

None - persister and domain query base architecture are fully implemented and verified.

## Verification Results

- `pnpm --filter @hestia/web test src/app/core/offline/query-persister.spec.ts src/app/core/queries/base-query.spec.ts`: Passed (14 tests in 4.85s).
- `pnpm --filter @hestia/web test`: Passed (6 test files, 26 tests in 10.71s).
- `pnpm --filter @hestia/web typecheck`: 0 errors.
- `pnpm --filter @hestia/web build`: Succeeded in 6.1s. App shell weighs 105.3 KB gzipped (well under 200 KB budget).

## Self-Check: PASSED
- FOUND: apps/web/src/app/core/offline/query-persister.ts
- FOUND: apps/web/src/app/core/offline/query-persister.spec.ts
- FOUND: apps/web/src/app/core/queries/base-query.ts
- FOUND: apps/web/src/app/core/queries/base-query.spec.ts
- FOUND commit d1e59e1
- FOUND commit d9d6857
