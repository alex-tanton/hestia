import {
  computed,
  inject,
  Injectable,
  Injector,
  runInInjectionContext,
  type Signal,
} from '@angular/core';
import {
  focusManager,
  injectQuery,
  onlineManager,
  type CreateQueryOptions,
  type CreateQueryResult,
  type InjectQueryOptions,
  type QueryKey,
} from '@tanstack/angular-query';

/**
 * Clean typed Signal interface returned by domain queries.
 * Exposes Angular Signals for data, isLoading, isError, and error,
 * paired with a refetch action method, keeping components presentation-focused.
 */
export interface DomainQueryResult<TData, TError = Error> {
  readonly data: Signal<TData | undefined>;
  readonly isLoading: Signal<boolean>;
  readonly isError: Signal<boolean>;
  readonly error: Signal<TError | null>;
  readonly isFetching: Signal<boolean>;
  readonly isSuccess: Signal<boolean>;
  readonly refetch: CreateQueryResult<TData, TError>['refetch'];
}

/**
 * Creates a domain query using injectQuery from @tanstack/angular-query,
 * exposing pure Angular Signals for state and an action method for refetch.
 *
 * @example
 * ```ts
 * @Injectable({ providedIn: 'root' })
 * export class HouseholdsQueryService {
 *   readonly households = injectDomainQuery(() => ({
 *     queryKey: ['households'],
 *     queryFn: fetchHouseholds,
 *   }));
 * }
 * ```
 */
export function injectDomainQuery<
  TQueryFnData = unknown,
  TError = Error,
  TData = TQueryFnData,
  TQueryKey extends QueryKey = QueryKey,
>(
  optionsFn: () => CreateQueryOptions<TQueryFnData, TError, TData, TQueryKey>,
  options?: InjectQueryOptions,
): DomainQueryResult<TData, TError> {
  const query = injectQuery(optionsFn, options);

  return {
    data: query.data as Signal<TData | undefined>,
    isLoading: query.isLoading,
    isError: computed((): boolean => query.isError()),
    error: query.error as Signal<TError | null>,
    isFetching: query.isFetching,
    isSuccess: computed((): boolean => query.isSuccess()),
    refetch: query.refetch,
  };
}

export const createDomainQuery = injectDomainQuery;

/**
 * Abstract base class for domain query services providing injection context
 * delegation and standard query creation helpers.
 */
@Injectable()
export abstract class BaseDomainQueryService {
  protected readonly injector = inject(Injector);

  protected createQuery<
    TQueryFnData = unknown,
    TError = Error,
    TData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey,
  >(
    optionsFn: () => CreateQueryOptions<TQueryFnData, TError, TData, TQueryKey>,
    options?: InjectQueryOptions,
  ): DomainQueryResult<TData, TError> {
    return runInInjectionContext(this.injector, () => injectDomainQuery(optionsFn, options));
  }
}

/**
 * Configures OnlineManager and window focus listeners to trigger automatic
 * background synchronization of stale queries upon network reconnection.
 */
export function configureOnlineSync(): void {
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    onlineManager.setEventListener((setOnline) => {
      const onlineHandler = () => {
        setOnline(true);
      };
      const offlineHandler = () => {
        setOnline(false);
      };

      window.addEventListener('online', onlineHandler, false);
      window.addEventListener('offline', offlineHandler, false);

      return () => {
        window.removeEventListener('online', onlineHandler);
        window.removeEventListener('offline', offlineHandler);
      };
    });

    focusManager.setEventListener((setFocused) => {
      const focusListener = () => {
        if (typeof document !== 'undefined') {
          setFocused(document.visibilityState !== 'hidden');
        }
      };

      window.addEventListener('visibilitychange', focusListener, false);
      window.addEventListener('focus', focusListener, false);

      return () => {
        window.removeEventListener('visibilitychange', focusListener);
        window.removeEventListener('focus', focusListener);
      };
    });
  }
}

// Automatically configure listeners upon module load
configureOnlineSync();

export { onlineManager, focusManager };
