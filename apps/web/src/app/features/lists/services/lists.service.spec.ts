import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { signal } from '@angular/core';
import { ListsService } from './lists.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';
import type { ListItem, ShoppingListDetail } from '@hestia/shared';

// Mock idb-keyval in-memory
const mockIdbStore = new Map<string, unknown>();
vi.mock('idb-keyval', () => ({
  get: vi.fn((key: string) => Promise.resolve(mockIdbStore.get(key))),
  set: vi.fn((key: string, val: unknown) => {
    mockIdbStore.set(key, val);
    return Promise.resolve();
  }),
  del: vi.fn((key: string) => {
    mockIdbStore.delete(key);
    return Promise.resolve();
  }),
}));

describe('ListsService', () => {
  let service: ListsService;
  let queryClient: QueryClient;
  const activeHouseholdIdSignal = signal<string | null>('hh-1');
  let mockApiClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    request: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let mockSnackbar: {
    showUndo: ReturnType<typeof vi.fn>;
    show: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockIdbStore.clear();
    activeHouseholdIdSignal.set('hh-1');

    mockApiClient = {
      get: vi.fn().mockResolvedValue([]),
      post: vi.fn(),
      request: vi.fn(),
      delete: vi.fn(),
    };

    mockSnackbar = {
      showUndo: vi.fn(),
      show: vi.fn(),
    };

    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });

    const mockHouseholdService = {
      activeHouseholdId: activeHouseholdIdSignal.asReadonly(),
      activeHouseholdName: signal('Sunny Home').asReadonly(),
    };

    TestBed.configureTestingModule({
      providers: [
        ListsService,
        { provide: QueryClient, useValue: queryClient },
        { provide: ApiClientService, useValue: mockApiClient },
        { provide: ActiveHouseholdService, useValue: mockHouseholdService },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    service = TestBed.inject(ListsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });

  it('initializes with null activeListId and updates via setActiveList (D-03)', async () => {
    expect(service.activeListId()).toBeNull();

    await service.setActiveList('list-123');

    expect(service.activeListId()).toBe('list-123');
    expect(mockIdbStore.get('hestia_active_list_hh-1')).toBe('list-123');
  });

  it('loads persisted listId from idb-keyval', async () => {
    mockIdbStore.set('hestia_active_list_hh-1', 'persisted-list-999');

    const loaded = await service.loadPersistedListId('hh-1');
    expect(loaded).toBe('persisted-list-999');
  });

  it('resolves active list ID falling back to most recently updated list when unpersisted (D-03)', async () => {
    mockApiClient.get.mockResolvedValueOnce([
      {
        id: 'list-old',
        name: 'Old List',
        householdId: 'hh-1',
        archivedAt: null,
        createdBy: 'user-1',
        createdAt: '2026-11-01T00:00:00Z',
        updatedAt: '2026-11-01T00:00:00Z',
        itemCount: 2,
        outstandingCount: 1,
      },
      {
        id: 'list-recent',
        name: 'Recent List',
        householdId: 'hh-1',
        archivedAt: null,
        createdBy: 'user-1',
        createdAt: '2026-11-20T00:00:00Z',
        updatedAt: '2026-11-25T12:00:00Z',
        itemCount: 5,
        outstandingCount: 3,
      },
    ]);

    const resolved = await service.resolveActiveListId('hh-1');

    expect(resolved).toBe('list-recent');
    expect(service.activeListId()).toBe('list-recent');
    expect(mockIdbStore.get('hestia_active_list_hh-1')).toBe('list-recent');
  });

  it('optimistically marks item bought with strikethrough in-place and triggers Undo snackbar (LIST-02, D-09)', () => {
    const listId = 'list-100';
    const testItem: ListItem = {
      id: 'item-1',
      listId,
      itemName: 'Organic Whole Milk',
      normalizedName: 'organic whole milk',
      quantity: 1,
      quantityNote: '1 gal',
      status: 'needed',
      addedBy: 'user-1',
      source: 'manual',
      merchantId: 'm-trader-joes',
      merchantName: "Trader Joe's",
      dealExternalId: null,
      salePriceCents: null,
      regularPriceCents: 499,
      dealValidTo: null,
      priceUnit: 'each',
      conditionalPrice: false,
      priceCents: 499,
      originalSalePriceCents: null,
      repricedAt: null,
      contributingRecipeIds: [],
      createdAt: '2026-11-26T00:00:00Z',
    };

    const initialDetail: ShoppingListDetail = {
      id: listId,
      householdId: 'hh-1',
      name: 'Weekly Groceries',
      archivedAt: null,
      createdBy: 'user-1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 1,
      outstandingCount: 1,
      storeGroups: [
        {
          merchantId: 'm-trader-joes',
          merchantName: "Trader Joe's",
          subtotalCents: 499,
          unpricedCount: 0,
          items: [testItem],
        },
      ],
      bought: [],
    };

    // Pre-seed cache
    const cacheKey = queryKeys.list('hh-1', listId);
    queryClient.setQueryData(cacheKey, initialDetail);

    // Call toggleItemBought
    service.toggleItemBought(listId, testItem);

    // Verify cache updated optimistically in-place (status: bought)
    const updated = queryClient.getQueryData<ShoppingListDetail>(cacheKey);
    expect(updated?.storeGroups[0]?.items[0]?.status).toBe('bought');
    expect(updated?.bought).toHaveLength(1);
    expect(updated?.bought[0]?.id).toBe('item-1');

    // Verify Undo snackbar was shown with exact copywriting
    expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
      'Item marked bought. Tap "Undo" to restore.',
      expect.any(Function),
    );

    // Trigger Undo callback
    const undoCallback = mockSnackbar.showUndo.mock.calls[0]?.[1] as (() => void) | undefined;
    expect(undoCallback).toBeDefined();
    undoCallback!();

    // Verify cache reverted to initial state
    const reverted = queryClient.getQueryData<ShoppingListDetail>(cacheKey);
    expect(reverted?.storeGroups[0]?.items[0]?.status).toBe('needed');
    expect(reverted?.bought).toHaveLength(0);
  });

  it('optimistically appends item on addItem, triggers Undo snackbar, and deletes item on Undo (LIST-03, D-15)', async () => {
    const listId = 'list-add-test';
    const initialDetail: ShoppingListDetail = {
      id: listId,
      householdId: 'hh-1',
      name: 'Groceries',
      archivedAt: null,
      createdBy: 'user-1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 0,
      outstandingCount: 0,
      storeGroups: [],
      bought: [],
    };

    const cacheKey = queryKeys.list('hh-1', listId);
    queryClient.setQueryData(cacheKey, initialDetail);

    mockApiClient.post.mockResolvedValueOnce({
      ...initialDetail,
      itemCount: 1,
      outstandingCount: 1,
      storeGroups: [
        {
          merchantId: 'm-walmart',
          merchantName: 'Walmart',
          subtotalCents: 250,
          unpricedCount: 0,
          items: [
            {
              id: 'item-server-1',
              listId,
              itemName: 'Bananas',
              normalizedName: 'bananas',
              quantity: 1,
              quantityNote: '1 bunch',
              status: 'needed' as const,
              barcode: null,
              addedBy: 'user-1',
              source: 'manual' as const,
              merchantId: 'm-walmart',
              merchantName: 'Walmart',
              dealExternalId: null,
              salePriceCents: null,
              regularPriceCents: 250,
              dealValidTo: null,
              priceUnit: 'each' as const,
              conditionalPrice: false,
              priceCents: 250,
              originalSalePriceCents: null,
              repricedAt: null,
              contributingRecipeIds: [],
              createdAt: '2026-11-26T00:00:00Z',
            },
          ],
        },
      ],
    });

    const addPromise = service.addItem(listId, {
      source: 'manual',
      itemName: 'Bananas',
      quantity: 1,
      quantityNote: '1 bunch',
      priceCents: 250,
      priceUnit: 'each',
      merchantId: 'm-walmart',
      merchantName: 'Walmart',
    });

    // Check optimistic update before server returns
    const optimistic = queryClient.getQueryData<ShoppingListDetail>(cacheKey);
    expect(optimistic?.itemCount).toBe(1);
    expect(optimistic?.storeGroups[0]?.merchantName).toBe('Walmart');
    expect(optimistic?.storeGroups[0]?.items[0]?.itemName).toBe('Bananas');

    // Check Undo snackbar shown
    expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
      'Item added to Walmart. Tap "Undo" to remove.',
      expect.any(Function),
    );

    await addPromise;

    // Trigger Undo callback and verify deleteItem is called
    const deleteSpy = vi.spyOn(service, 'deleteItem').mockResolvedValueOnce();
    const undoCallback = mockSnackbar.showUndo.mock.calls[0]?.[1] as (() => void) | undefined;
    expect(undoCallback).toBeDefined();
    undoCallback!();

    expect(deleteSpy).toHaveBeenCalledWith(listId, 'item-server-1');
  });

  it('optimistically updates item in cache and executes PATCH on updateItem', async () => {
    const listId = 'list-update-test';
    const initialItem: ListItem = {
      id: 'item-to-update',
      listId,
      itemName: 'Eggs',
      normalizedName: 'eggs',
      quantity: 1,
      quantityNote: '1 dozen',
      status: 'needed',
      addedBy: 'user-1',
      source: 'manual',
      merchantId: null,
      merchantName: null,
      dealExternalId: null,
      salePriceCents: null,
      regularPriceCents: 350,
      dealValidTo: null,
      priceUnit: 'each',
      conditionalPrice: false,
      priceCents: 350,
      originalSalePriceCents: null,
      repricedAt: null,
      contributingRecipeIds: [],
      createdAt: '2026-11-26T00:00:00Z',
    };

    const initialDetail: ShoppingListDetail = {
      id: listId,
      householdId: 'hh-1',
      name: 'Groceries',
      archivedAt: null,
      createdBy: 'user-1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 1,
      outstandingCount: 1,
      storeGroups: [
        {
          merchantId: null,
          merchantName: null,
          subtotalCents: 350,
          unpricedCount: 0,
          items: [initialItem],
        },
      ],
      bought: [],
    };

    const cacheKey = queryKeys.list('hh-1', listId);
    queryClient.setQueryData(cacheKey, initialDetail);

    mockApiClient.request.mockResolvedValueOnce({
      ...initialDetail,
      storeGroups: [
        {
          merchantId: null,
          merchantName: null,
          subtotalCents: 450,
          unpricedCount: 0,
          items: [{ ...initialItem, itemName: 'Pasture Raised Eggs', priceCents: 450 }],
        },
      ],
    });

    await service.updateItem(listId, 'item-to-update', {
      itemName: 'Pasture Raised Eggs',
      priceCents: 450,
    });

    expect(mockApiClient.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'PATCH',
        path: `/api/lists/${listId}/items/item-to-update`,
        body: { itemName: 'Pasture Raised Eggs', priceCents: 450 },
      }),
    );
  });

  it('optimistically removes item and triggers Undo snackbar on deleteItem', async () => {
    const listId = 'list-delete-test';
    const itemToDelete: ListItem = {
      id: 'item-del-9',
      listId,
      itemName: 'Butter',
      normalizedName: 'butter',
      quantity: 1,
      quantityNote: null,
      status: 'needed',
      addedBy: 'user-1',
      source: 'manual',
      merchantId: null,
      merchantName: null,
      dealExternalId: null,
      salePriceCents: null,
      regularPriceCents: 399,
      dealValidTo: null,
      priceUnit: 'each',
      conditionalPrice: false,
      priceCents: 399,
      originalSalePriceCents: null,
      repricedAt: null,
      contributingRecipeIds: [],
      createdAt: '2026-11-26T00:00:00Z',
    };

    const initialDetail: ShoppingListDetail = {
      id: listId,
      householdId: 'hh-1',
      name: 'Groceries',
      archivedAt: null,
      createdBy: 'user-1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 1,
      outstandingCount: 1,
      storeGroups: [
        {
          merchantId: null,
          merchantName: null,
          subtotalCents: 399,
          unpricedCount: 0,
          items: [itemToDelete],
        },
      ],
      bought: [],
    };

    const cacheKey = queryKeys.list('hh-1', listId);
    queryClient.setQueryData(cacheKey, initialDetail);

    mockApiClient.delete.mockResolvedValueOnce({ success: true });

    await service.deleteItem(listId, 'item-del-9');

    // Check optimistic removal
    const updated = queryClient.getQueryData<ShoppingListDetail>(cacheKey);
    expect(updated?.storeGroups[0]?.items).toHaveLength(0);
    expect(updated?.itemCount).toBe(0);

    // Check Undo snackbar shown
    expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
      '"Butter" removed. Tap "Undo" to restore.',
      expect.any(Function),
    );
    expect(mockApiClient.delete).toHaveBeenCalledWith(`/api/lists/${listId}/items/item-del-9`);
  });

  it('creates, renames, archives, unarchives, deletes, and clears bought items on lists', async () => {
    const mockList = {
      id: 'list-new',
      householdId: 'hh-1',
      name: 'Weekly',
      archivedAt: null,
      createdBy: 'u1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 0,
      outstandingCount: 0,
    };
    const mockDetail: ShoppingListDetail = { ...mockList, storeGroups: [], bought: [] };

    mockApiClient.post.mockResolvedValueOnce(mockDetail);
    expect(await service.createList('Weekly')).toEqual(mockDetail);

    mockApiClient.request.mockResolvedValueOnce({ ...mockList, name: 'Renamed' });
    expect((await service.renameList('list-new', 'Renamed')).name).toBe('Renamed');

    mockApiClient.post.mockResolvedValueOnce({ ...mockList, archivedAt: '2026-11-27T00:00:00Z' });
    await service.archiveList('list-new');

    mockApiClient.post.mockResolvedValueOnce(mockList);
    await service.unarchiveList('list-new');

    mockApiClient.post.mockResolvedValueOnce({ ok: true });
    await service.clearBoughtItems('list-new');

    mockApiClient.delete.mockResolvedValueOnce(undefined);
    await service.deleteList('list-new');

    expect(mockApiClient.delete).toHaveBeenCalledWith('/api/lists/list-new');
  });

  it('handles resolveActiveListId persisted, empty, and error cases', async () => {
    mockIdbStore.set('hestia_active_list_hh-1', 'already-saved');
    expect(await service.resolveActiveListId('hh-1')).toBe('already-saved');

    mockIdbStore.clear();
    mockApiClient.get.mockResolvedValueOnce([]);
    expect(await service.resolveActiveListId('hh-1')).toBeNull();

    mockApiClient.get.mockRejectedValueOnce(new Error('offline'));
    expect(await service.resolveActiveListId('hh-1')).toBeNull();
  });

  it('adds items to new store group, supports from_deal, undo, and error rollback', async () => {
    const listId = 'list-add-extra';
    const initialDetail: ShoppingListDetail = {
      id: listId,
      householdId: 'hh-1',
      name: 'Main',
      archivedAt: null,
      createdBy: 'u1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 0,
      outstandingCount: 0,
      storeGroups: [],
      bought: [],
    };
    const cacheKey = queryKeys.list('hh-1', listId);
    queryClient.setQueryData(cacheKey, initialDetail);

    const serverDetail: ShoppingListDetail = {
      ...initialDetail,
      itemCount: 1,
      outstandingCount: 1,
      storeGroups: [
        {
          merchantId: 'm-1',
          merchantName: 'Aldi',
          subtotalCents: 0,
          unpricedCount: 1,
          items: [
            {
              id: 'server-id-1',
              listId,
              itemName: 'Apples',
              normalizedName: 'apples',
              quantity: 1,
              quantityNote: null,
              status: 'needed',
              addedBy: 'u1',
              source: 'manual',
              merchantId: 'm-1',
              merchantName: 'Aldi',
              dealExternalId: null,
              salePriceCents: null,
              regularPriceCents: null,
              dealValidTo: null,
              priceUnit: 'each',
              conditionalPrice: false,
              priceCents: null,
              originalSalePriceCents: null,
              repricedAt: null,
              contributingRecipeIds: [],
              createdAt: '2026-11-26T00:00:00Z',
            },
          ],
        },
      ],
    };

    mockApiClient.post.mockResolvedValueOnce(serverDetail);
    await service.addItem(listId, {
      source: 'manual',
      itemName: 'Apples',
      merchantId: 'm-1',
      merchantName: 'Aldi',
      barcode: '123456',
    });

    // Trigger undo callback on addItem
    const undoFn = mockSnackbar.showUndo.mock.calls[0]?.[1] as (() => void) | undefined;
    mockApiClient.delete.mockResolvedValueOnce(undefined);
    undoFn?.();
    await vi.waitFor(() => {
      expect(mockApiClient.delete).toHaveBeenCalledWith(`/api/lists/${listId}/items/server-id-1`);
    });

    // Rollback on addItem error with from_deal
    queryClient.setQueryData(cacheKey, initialDetail);
    mockApiClient.post.mockRejectedValueOnce(new Error('network fail'));
    await expect(
      service.addItem(listId, { source: 'from_deal', dealId: 'deal-99' }),
    ).rejects.toThrow('network fail');
    expect(queryClient.getQueryData(cacheKey)).toEqual(initialDetail);
  });

  it('rolls back updateItem and deleteItem on API failure and restores from_deal via undo', async () => {
    const listId = 'list-rollback';
    const dealItem: ListItem = {
      id: 'item-deal-1',
      listId,
      itemName: 'Sale Cheese',
      normalizedName: 'sale cheese',
      quantity: 1,
      quantityNote: null,
      status: 'bought',
      addedBy: 'u1',
      source: 'from_deal',
      merchantId: null,
      merchantName: null,
      dealExternalId: 'deal-1',
      salePriceCents: 299,
      regularPriceCents: 499,
      dealValidTo: null,
      priceUnit: 'each',
      conditionalPrice: false,
      priceCents: 299,
      originalSalePriceCents: null,
      repricedAt: null,
      contributingRecipeIds: [],
      createdAt: '2026-11-26T00:00:00Z',
    };
    const detail: ShoppingListDetail = {
      id: listId,
      householdId: 'hh-1',
      name: 'Main',
      archivedAt: null,
      createdBy: 'u1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 1,
      outstandingCount: 0,
      storeGroups: [
        {
          merchantId: null,
          merchantName: null,
          subtotalCents: 299,
          unpricedCount: 0,
          items: [dealItem],
        },
      ],
      bought: [dealItem],
    };
    const cacheKey = queryKeys.list('hh-1', listId);
    queryClient.setQueryData(cacheKey, detail);

    // toggleItemBought from bought -> needed + undo
    mockApiClient.request.mockResolvedValue(detail);
    service.toggleItemBought(listId, dealItem);
    const toggleUndo = mockSnackbar.showUndo.mock.calls[0]?.[1] as (() => void) | undefined;
    toggleUndo?.();
    await new Promise((r) => setTimeout(r, 10));

    // updateItem rollback
    mockApiClient.request.mockRejectedValueOnce(new Error('patch fail'));
    await expect(
      service.updateItem(listId, 'item-deal-1', { itemName: 'Updated' }),
    ).rejects.toThrow('patch fail');
    expect(queryClient.getQueryData(cacheKey)).toEqual(detail);

    // deleteItem undo for from_deal and rollback on error
    mockApiClient.delete.mockRejectedValueOnce(new Error('del fail'));
    await expect(service.deleteItem(listId, 'item-deal-1')).rejects.toThrow('del fail');
    expect(queryClient.getQueryData(cacheKey)).toEqual(detail);
    const delUndo = mockSnackbar.showUndo.mock.calls[1]?.[1] as (() => void) | undefined;
    mockApiClient.post.mockResolvedValueOnce(detail);
    delUndo?.();
  });

  it('covers list CRUD mutations, queries, IDB fallbacks, and null household branches', async () => {
    const listSummary = {
      id: 'list-crud',
      householdId: 'hh-1',
      name: 'Costco',
      archivedAt: null,
      createdBy: 'u1',
      createdAt: '2026-11-26T00:00:00Z',
      updatedAt: '2026-11-26T00:00:00Z',
      itemCount: 0,
      outstandingCount: 0,
    };
    const listDetail: ShoppingListDetail = {
      ...listSummary,
      storeGroups: [],
      bought: [],
    };

    mockApiClient.post.mockResolvedValueOnce(listDetail);
    await expect(service.createList('Costco')).resolves.toEqual(listDetail);

    mockApiClient.request.mockResolvedValueOnce({ ...listSummary, name: 'Costco 2' });
    await expect(service.renameList('list-crud', 'Costco 2')).resolves.toMatchObject({
      name: 'Costco 2',
    });

    mockApiClient.post.mockResolvedValueOnce({
      ...listSummary,
      archivedAt: '2026-11-27T00:00:00Z',
    });
    await expect(service.archiveList('list-crud')).resolves.toMatchObject({ id: 'list-crud' });

    mockApiClient.post.mockResolvedValueOnce(listSummary);
    await expect(service.unarchiveList('list-crud')).resolves.toMatchObject({ id: 'list-crud' });

    mockApiClient.post.mockResolvedValueOnce({ moved: 2 });
    await expect(service.clearBoughtItems('list-crud')).resolves.toEqual({ moved: 2 });

    mockApiClient.delete.mockResolvedValueOnce(undefined);
    await expect(service.deleteList('list-crud')).resolves.toBeUndefined();

    // Queries
    mockApiClient.get.mockResolvedValue([]);
    const archivedQ = service.getListsQuery(true);
    const activeQ = service.getListsQuery(false);
    await archivedQ.refetch();
    await activeQ.refetch();
    await service.householdListsQuery.refetch();
    await service.archivedListsQuery.refetch();
    mockApiClient.get.mockResolvedValue(listDetail);
    const detailQ = service.getListDetailQuery('list-crud');
    await detailQ.refetch();
    await service.setActiveList('list-crud');
    await service.activeListQuery.refetch();

    // Uncached addItem + matching group unpriced item + updateItem full fields + deleteItem manual undo
    const cacheKey = queryKeys.list('hh-1', 'list-crud');
    queryClient.setQueryData(cacheKey, {
      ...listDetail,
      itemCount: 1,
      outstandingCount: 1,
      storeGroups: [
        {
          merchantId: 'm1',
          merchantName: 'No Frills',
          subtotalCents: 100,
          unpricedCount: 0,
          items: [
            {
              id: 'i-manual',
              listId: 'list-crud',
              itemName: 'Salt',
              normalizedName: 'salt',
              quantity: 1,
              quantityNote: '1 box',
              status: 'needed',
              addedBy: 'u1',
              source: 'manual',
              merchantId: 'm1',
              merchantName: 'No Frills',
              dealExternalId: null,
              salePriceCents: null,
              regularPriceCents: null,
              dealValidTo: null,
              priceUnit: 'each',
              conditionalPrice: false,
              priceCents: 100,
              originalSalePriceCents: null,
              repricedAt: null,
              contributingRecipeIds: [],
              createdAt: '2026-11-26T00:00:00Z',
            },
          ],
        },
      ],
    });
    mockApiClient.post.mockResolvedValue(listDetail);
    await service.addItem('list-crud', {
      source: 'manual',
      itemName: 'Pepper',
      merchantId: 'm1',
      merchantName: 'No Frills',
      priceCents: null,
    });
    mockApiClient.request.mockResolvedValue(listDetail);
    await service.updateItem('list-crud', 'i-manual', {
      quantityNote: null,
      priceCents: 200,
      merchantId: 'm2',
      merchantName: 'Metro',
    });
    mockApiClient.delete.mockResolvedValue(undefined);
    await service.deleteItem('list-crud', 'i-manual');
    const delManualUndo = mockSnackbar.showUndo.mock.calls.at(-1)?.[1] as (() => void) | undefined;
    delManualUndo?.();
    await service.deleteItem('list-crud', 'non-existent-id');

    // IDB error fallbacks and empty resolveActiveListId
    mockIdbStore.clear();
    const idb = await import('idb-keyval');
    vi.mocked(idb.set).mockRejectedValueOnce(new Error('idb write fail'));
    await service.setActiveList('list-x');
    vi.mocked(idb.get).mockRejectedValueOnce(new Error('idb read fail'));
    await expect(service.loadPersistedListId('hh-1')).resolves.toBeNull();
    mockApiClient.get.mockResolvedValueOnce([]);
    await expect(service.resolveActiveListId('hh-1')).resolves.toBeNull();
    mockApiClient.get.mockRejectedValueOnce(new Error('net fail'));
    await expect(service.resolveActiveListId('hh-1')).resolves.toBeNull();

    // Null household branches
    activeHouseholdIdSignal.set(null);
    service.toggleItemBought('list-crud', {
      id: 'i1',
      listId: 'list-crud',
      itemName: 'X',
      normalizedName: 'x',
      quantity: 1,
      quantityNote: null,
      status: 'needed',
      addedBy: 'u1',
      source: 'manual',
      merchantId: null,
      merchantName: null,
      dealExternalId: null,
      salePriceCents: null,
      regularPriceCents: null,
      dealValidTo: null,
      priceUnit: 'each',
      conditionalPrice: false,
      priceCents: null,
      originalSalePriceCents: null,
      repricedAt: null,
      contributingRecipeIds: [],
      createdAt: '2026-11-26T00:00:00Z',
    });
    await expect(service.createList('No HH')).rejects.toThrow('No active household');
    mockApiClient.request.mockResolvedValueOnce(listSummary);
    await service.renameList('list-crud', 'Renamed No HH');
    mockApiClient.post.mockResolvedValueOnce(listSummary);
    await service.archiveList('list-crud');
    mockApiClient.post.mockResolvedValueOnce(listSummary);
    await service.unarchiveList('list-crud');
    mockApiClient.post.mockResolvedValueOnce({});
    await service.clearBoughtItems('list-crud');
    mockApiClient.delete.mockResolvedValueOnce(undefined);
    await service.deleteList('list-crud');
    mockApiClient.post.mockResolvedValueOnce(listDetail);
    await service.addItem('list-crud', { source: 'manual', itemName: 'Bread', barcode: '123456' });
    mockApiClient.request.mockResolvedValueOnce(listDetail);
    await service.updateItem('list-crud', 'i1', { itemName: 'Bread 2' });
    mockApiClient.delete.mockResolvedValueOnce(undefined);
    await service.deleteItem('list-crud', 'i1');
  });
});
