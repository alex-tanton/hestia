import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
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
