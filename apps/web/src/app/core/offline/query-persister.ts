import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  PLATFORM_ID,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
  signal,
} from '@angular/core';
import { QueryClient, type QueryFeature } from '@tanstack/angular-query';
import { provideIsRestoring, queryFeature } from '@tanstack/angular-query/internal';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import {
  persistQueryClientRestore,
  persistQueryClientSubscribe,
  type PersistQueryClientOptions,
  type PersistedQueryClientRestoreOptions,
  type PersistedQueryClientSaveOptions,
} from '@tanstack/query-persist-client-core';
import { del, get, set } from 'idb-keyval';

export const PERSIST_KEY = 'hestia-query-cache';
export const PERSIST_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const DEFAULT_QUERY_OPTIONS = {
  staleTime: 5 * 60 * 1000, // 5 minutes (D-20)
  gcTime: 24 * 60 * 60 * 1000, // 24 hours (D-20)
  refetchOnWindowFocus: true, // (D-23)
  retry: 2,
} as const;

export interface AsyncStorage<T = string> {
  getItem: (key: string) => Promise<T | null>;
  setItem: (key: string, value: T) => Promise<unknown>;
  removeItem: (key: string) => Promise<void>;
}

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
): ReturnType<typeof createAsyncStoragePersister> {
  return createAsyncStoragePersister({
    storage,
    key: PERSIST_KEY,
    throttleTime,
  });
}

export interface PersistQueryClientUserOptions {
  persistOptions: Omit<PersistQueryClientOptions, 'queryClient'>;
  onSuccess?: () => unknown;
  onError?: () => unknown;
}

export type WithPersistQueryClientFn = () => PersistQueryClientUserOptions;

export function withPersistQueryClient(optionsFactory: WithPersistQueryClientFn): QueryFeature {
  const isRestoring = signal(true);

  return queryFeature(
    makeEnvironmentProviders([
      provideIsRestoring(() => isRestoring.asReadonly()),
      provideEnvironmentInitializer(() => {
        if (!isPlatformBrowser(inject(PLATFORM_ID))) {
          isRestoring.set(false);
          return;
        }
        const destroyRef = inject(DestroyRef);
        const queryClient = inject(QueryClient);
        const { onSuccess, onError, persistOptions } = optionsFactory();
        const options = {
          queryClient,
          ...persistOptions,
        };
        let isDestroyed = false;
        destroyRef.onDestroy(() => {
          isDestroyed = true;
        });
        persistQueryClientRestore(options as unknown as PersistedQueryClientRestoreOptions)
          .then(() => onSuccess?.())
          .catch(() => onError?.())
          .finally(() => {
            if (isDestroyed) return;
            isRestoring.set(false);
            const cleanup = persistQueryClientSubscribe(
              options as unknown as PersistedQueryClientSaveOptions,
            );
            destroyRef.onDestroy(cleanup);
          });
      }),
    ]),
  );
}
