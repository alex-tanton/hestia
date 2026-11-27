import { Injectable, Injector, Signal, inject, runInInjectionContext } from '@angular/core';
import { QueryClient, injectQuery, type CreateQueryResult } from '@tanstack/angular-query';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { ListsService } from '../../lists/services/lists.service';
import { queryKeys } from '../../../../lib/api/keys';
import {
  flyersResponseSchema,
  flyerItemsResponseSchema,
  dealSearchResponseSchema,
  merchantsResponseSchema,
  householdSchema,
  shoppingListDetailSchema,
  type Deal,
  type DealScope,
  type DealSort,
  type FlyersResponse,
  type FlyerItemsResponse,
  type DealSearchResponse,
  type MerchantsResponse,
  type Household,
  type ShoppingListDetail,
  type ListItem,
} from '@hestia/shared';

export type MaybeSignal<T> = Signal<T> | T;

@Injectable({ providedIn: 'root' })
export class DealsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly listsService = inject(ListsService);
  private readonly snackbar = inject(SnackbarService);
  private readonly queryClient = inject(QueryClient);
  private readonly injector = inject(Injector);

  private resolveValue<T>(val: MaybeSignal<T> | undefined): T | undefined {
    if (typeof val === 'function') {
      return (val as () => T)();
    }
    return val;
  }

  getFlyersQuery(scope: MaybeSignal<DealScope> = 'favorites'): CreateQueryResult<FlyersResponse> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        const currentScope = this.resolveValue(scope) ?? 'favorites';
        return {
          queryKey: hhId
            ? queryKeys.flyers(hhId, currentScope)
            : (['inactive-flyers', currentScope] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) {
              return { flyers: [], stale: false, refreshing: false, asOf: null };
            }
            return this.api.get(
              `/api/households/${hhId}/flyers?scope=${currentScope}`,
              flyersResponseSchema,
              signal,
            );
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  getFlyerItemsQuery(
    flyerId: MaybeSignal<string>,
    category?: MaybeSignal<string | undefined>,
    sort?: MaybeSignal<DealSort | undefined>,
    page?: MaybeSignal<number | undefined>,
  ): CreateQueryResult<FlyerItemsResponse> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        const id = this.resolveValue(flyerId);
        const cat = this.resolveValue(category);
        const s = this.resolveValue(sort) ?? 'relevance';
        const p = this.resolveValue(page) ?? 1;

        return {
          queryKey:
            hhId && id
              ? queryKeys.flyerItems(hhId, id, cat, s, p)
              : (['inactive-flyer-items', id ?? '', cat ?? 'all', s, String(p)] as const),
          queryFn: async ({ signal }) => {
            if (!hhId || !id) {
              return {
                deals: [],
                page: 1,
                pageSize: 50,
                total: 0,
                hasMore: false,
                stale: false,
                refreshing: false,
                asOf: null,
              };
            }
            const params = new URLSearchParams({ sort: s, page: String(p) });
            if (cat && cat !== 'All') {
              params.set('category', cat);
            }
            return this.api.get(
              `/api/households/${hhId}/flyers/${id}/items?${params.toString()}`,
              flyerItemsResponseSchema,
              signal,
            );
          },
          enabled: !!hhId && !!id,
        };
      }),
    );
  }

  getDealSearchQuery(
    query: MaybeSignal<string>,
    scope?: MaybeSignal<DealScope | undefined>,
    category?: MaybeSignal<string | undefined>,
    sort?: MaybeSignal<DealSort | undefined>,
    minPrice?: MaybeSignal<number | undefined>,
    maxPrice?: MaybeSignal<number | undefined>,
    page?: MaybeSignal<number | undefined>,
  ): CreateQueryResult<DealSearchResponse> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        const q = (this.resolveValue(query) ?? '').trim();
        const currentScope = this.resolveValue(scope) ?? 'favorites';
        const cat = this.resolveValue(category);
        const s = this.resolveValue(sort) ?? 'relevance';
        const minP = this.resolveValue(minPrice);
        const maxP = this.resolveValue(maxPrice);
        const p = this.resolveValue(page) ?? 1;

        return {
          queryKey: hhId
            ? queryKeys.dealSearch(hhId, q, currentScope, cat, s, p)
            : (['inactive-deal-search', q, currentScope, cat ?? 'all', s, String(p)] as const),
          queryFn: async ({ signal }) => {
            if (!hhId || !q) {
              return {
                deals: [],
                page: 1,
                pageSize: 50,
                total: 0,
                hasMore: false,
                stale: false,
                refreshing: false,
                asOf: null,
              };
            }
            const params = new URLSearchParams({
              q,
              scope: currentScope,
              sort: s,
              page: String(p),
            });
            if (cat && cat !== 'All') {
              params.set('category', cat);
            }
            if (minP !== undefined) {
              params.set('minPrice', String(minP));
            }
            if (maxP !== undefined) {
              params.set('maxPrice', String(maxP));
            }
            return this.api.get(
              `/api/households/${hhId}/deals/search?${params.toString()}`,
              dealSearchResponseSchema,
              signal,
            );
          },
          enabled: !!hhId && q.length > 0,
        };
      }),
    );
  }

  getMerchantsQuery(): CreateQueryResult<MerchantsResponse> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.merchants(hhId) : (['inactive-merchants'] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) {
              return { merchants: [], stale: false, refreshing: false, asOf: null };
            }
            return this.api.get(
              `/api/households/${hhId}/merchants`,
              merchantsResponseSchema,
              signal,
            );
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  getHouseholdQuery(): CreateQueryResult<Household | null> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.household(hhId) : (['inactive-household'] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) return null;
            return this.api.get(`/api/households/${hhId}`, householdSchema, signal);
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  getActiveListQuery(): CreateQueryResult<ShoppingListDetail> {
    return this.listsService.activeListQuery;
  }

  isDealOnActiveList(deal: Deal, listDetail: ShoppingListDetail | undefined | null): boolean {
    return !!this.findDealItemOnList(deal, listDetail);
  }

  findDealItemOnList(
    deal: Deal,
    listDetail: ShoppingListDetail | undefined | null,
  ): ListItem | undefined {
    if (!listDetail) return undefined;
    const allItems: ListItem[] = [
      ...listDetail.storeGroups.flatMap((g) => g.items),
      ...listDetail.bought,
    ];
    return allItems.find((item) => {
      if (item.source === 'from_deal' && item.dealExternalId === deal.externalId) {
        return true;
      }
      if (
        item.merchantId === deal.merchantId &&
        item.itemName.trim().toLowerCase() === deal.name.trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    });
  }

  async toggleDealOnActiveList(deal: Deal): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) return;

    const listId = await this.listsService.resolveActiveListId(hhId);
    if (!listId) return;

    const listKey = queryKeys.list(hhId, listId);
    let listDetail = this.queryClient.getQueryData<ShoppingListDetail>(listKey);
    if (!listDetail) {
      try {
        listDetail = await this.api.get(`/api/lists/${listId}`, shoppingListDetailSchema);
        this.queryClient.setQueryData(listKey, listDetail);
      } catch {
        // fallback if fetch fails
      }
    }

    const existingItem = this.findDealItemOnList(deal, listDetail);
    if (existingItem) {
      // Toggle Remove (D-12)
      await this.listsService.deleteItemMutation.mutateAsync({
        listId,
        itemId: existingItem.id,
      });

      this.snackbar.showUndo(
        `"${deal.name}" removed from shopping list. Tap "Undo" to restore.`,
        () => {
          void this.listsService.addItemMutation.mutateAsync({
            listId,
            item: { source: 'from_deal', dealId: deal.id },
          });
        },
      );
    } else {
      // Toggle Add (D-09, D-10)
      const updatedDetail = await this.listsService.addItemMutation.mutateAsync({
        listId,
        item: { source: 'from_deal', dealId: deal.id },
      });

      this.snackbar.showUndo(
        `"${deal.name}" added to ${deal.merchantName} list. Tap "Undo" to remove.`,
        () => {
          const addedItem = this.findDealItemOnList(deal, updatedDetail);
          if (addedItem) {
            void this.listsService.deleteItemMutation.mutateAsync({
              listId,
              itemId: addedItem.id,
            });
          }
        },
      );
    }
  }
}
