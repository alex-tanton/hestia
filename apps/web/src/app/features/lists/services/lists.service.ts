import { Injectable, Injector, inject, runInInjectionContext, signal } from '@angular/core';
import {
  QueryClient,
  injectMutation,
  injectQuery,
  type CreateQueryResult,
} from '@tanstack/angular-query';
import { get as idbGet, set as idbSet } from 'idb-keyval';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';
import {
  shoppingListDetailSchema,
  shoppingListListSchema,
  shoppingListSchema,
  type ShoppingList,
  type ShoppingListDetail,
  type ListItem,
  type ListItemStatus,
  type CreateListItemRequest,
  type UpdateListItemRequest,
} from '@hestia/shared';

@Injectable({ providedIn: 'root' })
export class ListsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly queryClient = inject(QueryClient);
  private readonly snackbar = inject(SnackbarService);
  private readonly injector = inject(Injector);

  private readonly _activeListId = signal<string | null>(null);
  readonly activeListId = this._activeListId.asReadonly();

  // Storage key for client-side list persistence per household (D-03)
  private getStorageKey(householdId: string): string {
    return `hestia_active_list_${householdId}`;
  }

  async setActiveList(listId: string): Promise<void> {
    this._activeListId.set(listId);
    const hhId = this.household.activeHouseholdId();
    if (hhId) {
      try {
        await idbSet(this.getStorageKey(hhId), listId);
      } catch {
        // Safe fallback if IDB is unavailable (private mode/test environment)
      }
    }
  }

  async loadPersistedListId(householdId: string): Promise<string | null> {
    try {
      const persisted = await idbGet<string>(this.getStorageKey(householdId));
      return persisted ?? null;
    } catch {
      return null;
    }
  }

  async resolveActiveListId(householdId: string): Promise<string | null> {
    const persisted = await this.loadPersistedListId(householdId);
    if (persisted) {
      this._activeListId.set(persisted);
      return persisted;
    }

    try {
      const lists = await this.api.get(
        `/api/households/${householdId}/lists`,
        shoppingListListSchema,
      );
      if (lists.length > 0) {
        // Fallback: pick the most recently updated list (D-03)
        const sorted = [...lists].sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
        const chosenId = sorted[0]?.id;
        if (chosenId) {
          await this.setActiveList(chosenId);
          return chosenId;
        }
      }
    } catch {
      // Offline or network error fallback
    }
    return null;
  }

  getListsQuery(archived = false): CreateQueryResult<ShoppingList[]> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.lists(hhId, archived) : ['inactive-lists', archived],
          queryFn: async ({ signal }) => {
            if (!hhId) return [];
            const path = archived
              ? `/api/households/${hhId}/lists?archived=true`
              : `/api/households/${hhId}/lists`;
            return this.api.get(path, shoppingListListSchema, signal);
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  getListDetailQuery(listId: string): CreateQueryResult<ShoppingListDetail> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.list(hhId, listId) : ['inactive-list', listId],
          queryFn: async ({ signal }) => {
            if (!hhId) throw new Error('No active household');
            return this.api.get(`/api/lists/${listId}`, shoppingListDetailSchema, signal);
          },
          enabled: !!hhId && !!listId,
        };
      }),
    );
  }

  readonly householdListsQuery = injectQuery(() => {
    const hhId = this.household.activeHouseholdId();
    return {
      queryKey: hhId ? queryKeys.lists(hhId, false) : ['inactive-lists', false],
      queryFn: async ({ signal }) => {
        if (!hhId) return [];
        return this.api.get(`/api/households/${hhId}/lists`, shoppingListListSchema, signal);
      },
      enabled: !!hhId,
    };
  });

  readonly archivedListsQuery = injectQuery(() => {
    const hhId = this.household.activeHouseholdId();
    return {
      queryKey: hhId ? queryKeys.lists(hhId, true) : ['inactive-lists', true],
      queryFn: async ({ signal }) => {
        if (!hhId) return [];
        return this.api.get(
          `/api/households/${hhId}/lists?archived=true`,
          shoppingListListSchema,
          signal,
        );
      },
      enabled: !!hhId,
    };
  });

  readonly activeListQuery = injectQuery(() => {
    const hhId = this.household.activeHouseholdId();
    const listId = this.activeListId();
    return {
      queryKey: hhId && listId ? queryKeys.list(hhId, listId) : ['inactive-list'],
      queryFn: async ({ signal }) => {
        if (!hhId || !listId) throw new Error('No active list');
        return this.api.get(`/api/lists/${listId}`, shoppingListDetailSchema, signal);
      },
      enabled: !!hhId && !!listId,
    };
  });

  // Mutations
  readonly createListMutation = injectMutation(() => ({
    mutationFn: async (name: string) => {
      const hhId = this.household.activeHouseholdId();
      if (!hhId) throw new Error('No active household');
      return this.api.post(`/api/households/${hhId}/lists`, { name }, shoppingListDetailSchema);
    },
    onSuccess: (created) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, false),
        });
        this.queryClient.setQueryData(queryKeys.list(hhId, created.id), created);
      }
    },
  }));

  readonly renameListMutation = injectMutation(() => ({
    mutationFn: async ({ listId, name }: { listId: string; name: string }) => {
      return this.api.request({
        method: 'PATCH',
        path: `/api/lists/${listId}`,
        body: { name },
        schema: shoppingListSchema,
      });
    },
    onSuccess: (updated) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, false),
        });
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.list(hhId, updated.id),
        });
      }
    },
  }));

  readonly archiveListMutation = injectMutation(() => ({
    mutationFn: async (listId: string) => {
      return this.api.post(`/api/lists/${listId}/archive`, {}, shoppingListSchema);
    },
    onSuccess: (archived) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, false),
        });
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, true),
        });
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.list(hhId, archived.id),
        });
      }
    },
  }));

  readonly unarchiveListMutation = injectMutation(() => ({
    mutationFn: async (listId: string) => {
      return this.api.post(`/api/lists/${listId}/unarchive`, {}, shoppingListSchema);
    },
    onSuccess: (unarchived) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, false),
        });
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, true),
        });
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.list(hhId, unarchived.id),
        });
      }
    },
  }));

  readonly deleteListMutation = injectMutation(() => ({
    mutationFn: async (listId: string) => {
      return this.api.delete(`/api/lists/${listId}`);
    },
    onSuccess: (_, listId) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, false),
        });
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, true),
        });
        this.queryClient.removeQueries({
          queryKey: queryKeys.list(hhId, listId),
        });
      }
    },
  }));

  readonly clearBoughtItemsMutation = injectMutation(() => ({
    mutationFn: async (listId: string) => {
      return this.api.post(`/api/lists/${listId}/add-bought-to-pantry`, {});
    },
    onSuccess: (_, listId) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.list(hhId, listId),
        });
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.pantry(hhId),
        });
      }
    },
  }));

  readonly addItemMutation = injectMutation(() => ({
    mutationFn: async ({ listId, item }: { listId: string; item: CreateListItemRequest }) => {
      return this.api.post(`/api/lists/${listId}/items`, item, shoppingListDetailSchema);
    },
    retry: (failureCount, err) => {
      const isNetworkError =
        err instanceof TypeError || (typeof navigator !== 'undefined' && !navigator.onLine);
      return isNetworkError && failureCount < 3;
    },
    onSuccess: (updatedDetail, { listId }) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        this.queryClient.setQueryData(queryKeys.list(hhId, listId), updatedDetail);
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, false),
        });
      }
    },
  }));

  readonly updateItemMutation = injectMutation(() => ({
    mutationFn: async ({
      listId,
      itemId,
      body,
    }: {
      listId: string;
      itemId: string;
      body: UpdateListItemRequest;
    }) => {
      return this.api.request({
        method: 'PATCH',
        path: `/api/lists/${listId}/items/${itemId}`,
        body,
        schema: shoppingListDetailSchema,
      });
    },
    onSuccess: (updatedDetail, { listId }) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        this.queryClient.setQueryData(queryKeys.list(hhId, listId), updatedDetail);
      }
    },
  }));

  readonly deleteItemMutation = injectMutation(() => ({
    mutationFn: async ({ listId, itemId }: { listId: string; itemId: string }) => {
      return this.api.delete(`/api/lists/${listId}/items/${itemId}`);
    },
    onSuccess: (_, { listId }) => {
      const hhId = this.household.activeHouseholdId();
      if (hhId) {
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.list(hhId, listId),
        });
        void this.queryClient.invalidateQueries({
          queryKey: queryKeys.lists(hhId, false),
        });
      }
    },
  }));

  // Optimistic item check-off with FIFO undo toast (LIST-02, D-09, NAV-03)
  toggleItemBought(listId: string, item: ListItem): void {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) return;

    const listKey = queryKeys.list(hhId, listId);
    const previousDetail = this.queryClient.getQueryData<ShoppingListDetail>(listKey);
    const nextStatus: ListItemStatus = item.status === 'bought' ? 'needed' : 'bought';

    // 1. Optimistic update in-place (D-09)
    this.queryClient.setQueryData<ShoppingListDetail>(listKey, (old) => {
      if (!old) return old;
      return {
        ...old,
        storeGroups: old.storeGroups.map((group) => ({
          ...group,
          items: group.items.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)),
        })),
        bought:
          nextStatus === 'bought'
            ? [...old.bought, { ...item, status: nextStatus }]
            : old.bought.filter((b) => b.id !== item.id),
      };
    });

    // 2. Prioritized FIFO Undo action toast (D-09, NAV-03, 25-UI-SPEC)
    const toastMsg =
      nextStatus === 'bought'
        ? 'Item marked bought. Tap "Undo" to restore.'
        : 'Item marked needed. Tap "Undo" to restore.';

    this.snackbar.showUndo(toastMsg, () => {
      this.queryClient.setQueryData(listKey, previousDetail);
      this.updateItemMutation.mutate({
        listId,
        itemId: item.id,
        body: { status: item.status },
      });
    });

    // 3. Issue background mutation
    this.updateItemMutation.mutate({
      listId,
      itemId: item.id,
      body: { status: nextStatus },
    });
  }

  // Method-based action triggers
  async createList(name: string): Promise<ShoppingListDetail> {
    return this.createListMutation.mutateAsync(name);
  }

  async renameList(listId: string, name: string): Promise<ShoppingList> {
    return this.renameListMutation.mutateAsync({ listId, name });
  }

  async deleteList(listId: string): Promise<void> {
    return this.deleteListMutation.mutateAsync(listId);
  }

  async archiveList(listId: string): Promise<ShoppingList> {
    return this.archiveListMutation.mutateAsync(listId);
  }

  async unarchiveList(listId: string): Promise<ShoppingList> {
    return this.unarchiveListMutation.mutateAsync(listId);
  }

  async clearBoughtItems(listId: string): Promise<unknown> {
    return this.clearBoughtItemsMutation.mutateAsync(listId);
  }

  async addItem(listId: string, item: CreateListItemRequest): Promise<ShoppingListDetail> {
    const hhId = this.household.activeHouseholdId();
    const listKey = hhId ? queryKeys.list(hhId, listId) : null;
    const previousDetail = listKey
      ? this.queryClient.getQueryData<ShoppingListDetail>(listKey)
      : undefined;
    const tempId = `temp-${String(Date.now())}`;

    const itemName = item.source === 'manual' ? item.itemName : 'Grocery Item';
    const priceCents = item.source === 'manual' ? (item.priceCents ?? null) : null;
    const merchantId = item.source === 'manual' ? (item.merchantId ?? null) : null;
    const merchantName = item.source === 'manual' ? (item.merchantName ?? null) : null;
    const barcode = item.source === 'manual' && item.barcode ? item.barcode : null;
    const priceUnit = item.source === 'manual' ? (item.priceUnit ?? 'each') : 'each';

    // Optimistic cache update (LIST-03, D-15)
    if (listKey && previousDetail) {
      const optimisticItem: ListItem = {
        id: tempId,
        listId,
        itemName,
        normalizedName: itemName.toLowerCase(),
        quantity: item.quantity ?? null,
        quantityNote: item.quantityNote ?? null,
        status: 'needed',
        barcode,
        addedBy: 'optimistic',
        source: item.source,
        merchantId,
        merchantName,
        dealExternalId: item.source === 'from_deal' ? item.dealId : null,
        salePriceCents: null,
        regularPriceCents: priceCents,
        dealValidTo: null,
        priceUnit,
        conditionalPrice: false,
        priceCents,
        originalSalePriceCents: null,
        repricedAt: null,
        contributingRecipeIds: [],
        createdAt: new Date().toISOString(),
      };

      this.queryClient.setQueryData<ShoppingListDetail>(listKey, (old) => {
        if (!old) return old;
        const matchingGroupIndex = old.storeGroups.findIndex(
          (g) => (g.merchantId ?? null) === merchantId,
        );

        const newGroups = [...old.storeGroups];
        if (matchingGroupIndex >= 0) {
          const group = newGroups[matchingGroupIndex];
          if (group) {
            newGroups[matchingGroupIndex] = {
              ...group,
              subtotalCents: group.subtotalCents + (priceCents ?? 0),
              unpricedCount: group.unpricedCount + (priceCents !== null ? 0 : 1),
              items: [...group.items, optimisticItem],
            };
          }
        } else {
          newGroups.push({
            merchantId,
            merchantName,
            subtotalCents: priceCents ?? 0,
            unpricedCount: priceCents !== null ? 0 : 1,
            items: [optimisticItem],
          });
        }

        return {
          ...old,
          itemCount: old.itemCount + 1,
          outstandingCount: old.outstandingCount + 1,
          storeGroups: newGroups,
        };
      });
    }

    let createdId: string | null = null;
    const storeDisplayName = merchantName ?? 'Anywhere';

    // Prioritized Undo snackbar toast (LIST-03, D-15, UI-SPEC)
    this.snackbar.showUndo(`Item added to ${storeDisplayName}. Tap "Undo" to remove.`, () => {
      if (listKey && previousDetail) {
        this.queryClient.setQueryData(listKey, previousDetail);
      }
      const targetId = createdId ?? tempId;
      void this.deleteItem(listId, targetId);
    });

    try {
      const response = await this.addItemMutation.mutateAsync({ listId, item });
      const allItems = response.storeGroups.flatMap((g) => g.items);
      const confirmed = allItems.find((i) => i.itemName === itemName);
      if (confirmed) {
        createdId = confirmed.id;
      }
      return response;
    } catch (err) {
      const isOfflineOrNetwork =
        err instanceof TypeError || (typeof navigator !== 'undefined' && !navigator.onLine);
      if (!isOfflineOrNetwork && listKey && previousDetail) {
        this.queryClient.setQueryData(listKey, previousDetail);
      }
      throw err;
    }
  }

  async updateItem(
    listId: string,
    itemId: string,
    body: UpdateListItemRequest,
  ): Promise<ShoppingListDetail> {
    const hhId = this.household.activeHouseholdId();
    const listKey = hhId ? queryKeys.list(hhId, listId) : null;
    const previousDetail = listKey
      ? this.queryClient.getQueryData<ShoppingListDetail>(listKey)
      : undefined;

    // Optimistically update item fields in query cache
    if (listKey && previousDetail) {
      this.queryClient.setQueryData<ShoppingListDetail>(listKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          storeGroups: old.storeGroups.map((g) => ({
            ...g,
            items: g.items.map((it) => {
              if (it.id !== itemId) return it;
              return {
                ...it,
                itemName: body.itemName ?? it.itemName,
                quantityNote: body.quantityNote !== undefined ? body.quantityNote : it.quantityNote,
                priceCents: body.priceCents !== undefined ? body.priceCents : it.priceCents,
                merchantId: body.merchantId !== undefined ? body.merchantId : it.merchantId,
                merchantName: body.merchantName !== undefined ? body.merchantName : it.merchantName,
              };
            }),
          })),
        };
      });
    }

    try {
      return await this.updateItemMutation.mutateAsync({ listId, itemId, body });
    } catch (err) {
      const isOfflineOrNetwork =
        err instanceof TypeError || (typeof navigator !== 'undefined' && !navigator.onLine);
      if (!isOfflineOrNetwork && listKey && previousDetail) {
        this.queryClient.setQueryData(listKey, previousDetail);
      }
      throw err;
    }
  }

  async deleteItem(listId: string, itemId: string): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    const listKey = hhId ? queryKeys.list(hhId, listId) : null;
    const previousDetail = listKey
      ? this.queryClient.getQueryData<ShoppingListDetail>(listKey)
      : undefined;

    let deletedItem: ListItem | undefined;
    if (previousDetail) {
      for (const group of previousDetail.storeGroups) {
        const found = group.items.find((i) => i.id === itemId);
        if (found) {
          deletedItem = found;
          break;
        }
      }
    }

    // Optimistic removal from cache
    if (listKey && previousDetail) {
      this.queryClient.setQueryData<ShoppingListDetail>(listKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          itemCount: Math.max(0, old.itemCount - 1),
          outstandingCount: Math.max(0, old.outstandingCount - 1),
          storeGroups: old.storeGroups.map((g) => ({
            ...g,
            items: g.items.filter((it) => it.id !== itemId),
          })),
        };
      });
    }

    if (deletedItem) {
      const itemToRestore = deletedItem;
      this.snackbar.showUndo(`"${itemToRestore.itemName}" removed. Tap "Undo" to restore.`, () => {
        if (listKey && previousDetail) {
          this.queryClient.setQueryData(listKey, previousDetail);
        }
        const createReq: CreateListItemRequest =
          itemToRestore.source === 'from_deal' && itemToRestore.dealExternalId
            ? {
                source: 'from_deal',
                dealId: itemToRestore.dealExternalId,
                quantity: itemToRestore.quantity,
                quantityNote: itemToRestore.quantityNote,
              }
            : {
                source: 'manual',
                itemName: itemToRestore.itemName,
                quantity: itemToRestore.quantity,
                quantityNote: itemToRestore.quantityNote,
                priceCents: itemToRestore.priceCents,
                priceUnit: itemToRestore.priceUnit,
                merchantId: itemToRestore.merchantId,
                merchantName: itemToRestore.merchantName,
              };
        void this.addItem(listId, createReq);
      });
    }

    try {
      await this.deleteItemMutation.mutateAsync({ listId, itemId });
    } catch (err) {
      const isOfflineOrNetwork =
        err instanceof TypeError || (typeof navigator !== 'undefined' && !navigator.onLine);
      if (!isOfflineOrNetwork && listKey && previousDetail) {
        this.queryClient.setQueryData(listKey, previousDetail);
      }
      throw err;
    }
  }
}
