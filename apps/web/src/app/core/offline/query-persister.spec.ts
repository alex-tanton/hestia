import { expect, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { getQueryFeatureProviders } from '@tanstack/angular-query/internal';
import * as idb from 'idb-keyval';
import {
  createCachePersister,
  DEFAULT_QUERY_OPTIONS,
  indexedDbStorage,
  PERSIST_KEY,
  PERSIST_MAX_AGE_MS,
  withPersistQueryClient,
  type AsyncStorage,
} from './query-persister';

type PersistedClient = Parameters<ReturnType<typeof createCachePersister>['persistClient']>[0];

vi.mock('idb-keyval', () => ({
  get: vi.fn(),
  set: vi.fn(),
  del: vi.fn(),
}));

describe('query-persister', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('constants & defaults', () => {
    it('defines PERSIST_KEY as hestia-query-cache', () => {
      expect(PERSIST_KEY).toBe('hestia-query-cache');
    });

    it('defines PERSIST_MAX_AGE_MS as 7 days', () => {
      expect(PERSIST_MAX_AGE_MS).toBe(7 * 24 * 60 * 60 * 1000);
    });

    it('defines DEFAULT_QUERY_OPTIONS with 5-minute staleTime and 24-hour gcTime', () => {
      expect(DEFAULT_QUERY_OPTIONS.staleTime).toBe(5 * 60 * 1000);
      expect(DEFAULT_QUERY_OPTIONS.gcTime).toBe(24 * 60 * 60 * 1000);
      expect(DEFAULT_QUERY_OPTIONS.refetchOnWindowFocus).toBe(true);
      expect(DEFAULT_QUERY_OPTIONS.retry).toBe(2);
    });
  });

  describe('indexedDbStorage', () => {
    it('retrieves item from idb-keyval with null fallback on undefined', async () => {
      vi.mocked(idb.get).mockResolvedValueOnce('{"test": true}');
      const result = await indexedDbStorage.getItem('test-key');
      expect(idb.get).toHaveBeenCalledWith('test-key');
      expect(result).toBe('{"test": true}');

      vi.mocked(idb.get).mockResolvedValueOnce(undefined);
      const nullResult = await indexedDbStorage.getItem('missing-key');
      expect(nullResult).toBeNull();
    });

    it('sets item via idb-keyval', async () => {
      vi.mocked(idb.set).mockResolvedValueOnce();
      await indexedDbStorage.setItem('key1', 'value1');
      expect(idb.set).toHaveBeenCalledWith('key1', 'value1');
    });

    it('removes item via idb-keyval', async () => {
      vi.mocked(idb.del).mockResolvedValueOnce();
      await indexedDbStorage.removeItem('key1');
      expect(idb.del).toHaveBeenCalledWith('key1');
    });
  });

  describe('createCachePersister', () => {
    it('initializes persister and serializes client state into storage', async () => {
      const store = new Map<string, string>();
      const mockStorage: AsyncStorage = {
        getItem: vi.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
        setItem: vi.fn((key: string, val: string) => {
          store.set(key, val);
          return Promise.resolve();
        }),
        removeItem: vi.fn((key: string) => {
          store.delete(key);
          return Promise.resolve();
        }),
      };

      const persister = createCachePersister(mockStorage, 0);
      expect(persister).toBeDefined();

      const sampleClientState: PersistedClient = {
        timestamp: new Date('2026-11-24T12:00:00.000Z').getTime(),
        buster: 'v1.0.0',
        clientState: {
          queries: [
            {
              queryKey: ['households'],
              queryHash: '["households"]',
              dehydratedAt: 0,
              state: {
                data: [{ id: 'h1', name: 'Home' }],
                dataUpdateCount: 1,
                dataUpdatedAt: 0,
                error: null,
                errorUpdateCount: 0,
                errorUpdatedAt: 0,
                fetchFailureCount: 0,
                fetchFailureReason: null,
                fetchMeta: null,
                isInvalidated: false,
                status: 'success',
                fetchStatus: 'idle',
              },
            },
          ],
          mutations: [],
        },
      };

      await persister.persistClient(sampleClientState);

      expect(mockStorage.setItem).toHaveBeenCalledWith(
        PERSIST_KEY,
        expect.stringContaining('["households"]'),
      );

      // Verify deserialization
      const restored = await persister.restoreClient();
      expect(restored).toBeDefined();
      expect(restored?.buster).toBe('v1.0.0');
      expect(restored?.clientState.queries).toHaveLength(1);

      // Verify removeClient
      await persister.removeClient();
      expect(mockStorage.removeItem).toHaveBeenCalledWith(PERSIST_KEY);
    });

    it('defaults to indexedDbStorage and default throttleTime', () => {
      const persister = createCachePersister();
      expect(persister).toBeDefined();
      expect(typeof persister.persistClient).toBe('function');
      expect(typeof persister.restoreClient).toBe('function');
      expect(typeof persister.removeClient).toBe('function');
    });

    it('creates a PersistQueryClient feature with restoring provider', () => {
      const feature = withPersistQueryClient(() => ({
        persistOptions: {
          persister: createCachePersister(),
          maxAge: 1000,
        },
      }));
      expect(feature).toBeDefined();
      expect(getQueryFeatureProviders(feature)).toBeDefined();
    });

    it('runs withPersistQueryClient environment initializer on browser and server platforms', async () => {
      const onSuccess = vi.fn();
      TestBed.configureTestingModule({
        providers: [
          provideTanStackQuery(
            () => new QueryClient(),
            withPersistQueryClient(() => ({
              persistOptions: { persister: createCachePersister(), maxAge: 1000 },
              onSuccess,
            })),
          ),
        ],
      });
      TestBed.inject(QueryClient);
      await vi.waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          provideTanStackQuery(
            () => new QueryClient(),
            withPersistQueryClient(() => ({
              persistOptions: { persister: createCachePersister(), maxAge: 1000 },
            })),
          ),
        ],
      });
      expect(TestBed.inject(QueryClient)).toBeDefined();
    });
  });
});
