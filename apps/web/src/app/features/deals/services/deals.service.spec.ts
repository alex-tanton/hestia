import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { signal } from '@angular/core';
import { DealsService } from './deals.service';
import { ListsService } from '../../lists/services/lists.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';
import type { Deal, ListItem, ShoppingListDetail } from '@hestia/shared';

describe('DealsService', () => {
  let service: DealsService;
  let queryClient: QueryClient;
  const activeHouseholdIdSignal = signal<string | null>('hh-1');
  let mockApiClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
  };
  let mockSnackbar: {
    showUndo: ReturnType<typeof vi.fn>;
    show: ReturnType<typeof vi.fn>;
  };
  let mockListsService: {
    resolveActiveListId: ReturnType<typeof vi.fn>;
    addItemMutation: {
      mutateAsync: ReturnType<typeof vi.fn>;
    };
    deleteItemMutation: {
      mutateAsync: ReturnType<typeof vi.fn>;
    };
  };

  const mockDeal: Deal = {
    id: '11111111-1111-4111-8111-111111111111',
    externalId: 'ext-deal-100',
    merchantId: 'm-nofrills',
    merchantName: 'No Frills',
    name: 'Gala Apples 3lb',
    normalizedName: 'gala apples 3lb',
    unitPrice: 299,
    priceUnit: 'each',
    originalPrice: 499,
    discountPercent: 40,
    displayPrice: '$2.99',
    conditionalPrice: false,
    conditionalReason: null,
    category: 'Produce',
    imageUrl: null,
    sourceUrl: null,
    flyerId: 'flyer-1',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    fetchedAt: '2026-11-27T12:00:00Z',
  };

  const mockListItem: ListItem = {
    id: '22222222-2222-4222-8222-222222222222',
    listId: '33333333-3333-4333-8333-333333333333',
    itemName: 'Gala Apples 3lb',
    normalizedName: 'gala apples 3lb',
    quantity: 1,
    quantityNote: null,
    status: 'needed',
    barcode: null,
    addedBy: '44444444-4444-4444-8444-444444444444',
    source: 'from_deal',
    merchantId: 'm-nofrills',
    merchantName: 'No Frills',
    dealExternalId: 'ext-deal-100',
    salePriceCents: 299,
    regularPriceCents: 499,
    dealValidTo: '2026-11-30',
    priceUnit: 'each',
    conditionalPrice: false,
    priceCents: 299,
    originalSalePriceCents: 299,
    repricedAt: null,
    contributingRecipeIds: [],
    createdAt: '2026-11-27T12:00:00Z',
  };

  const mockListDetail: ShoppingListDetail = {
    id: '33333333-3333-4333-8333-333333333333',
    householdId: '55555555-5555-4555-8555-555555555555',
    name: 'Weekly Groceries',
    archivedAt: null,
    createdBy: '44444444-4444-4444-8444-444444444444',
    createdAt: '2026-11-27T10:00:00Z',
    updatedAt: '2026-11-27T10:00:00Z',
    itemCount: 1,
    outstandingCount: 1,
    storeGroups: [
      {
        merchantId: 'm-nofrills',
        merchantName: 'No Frills',
        subtotalCents: 299,
        unpricedCount: 0,
        items: [mockListItem],
      },
    ],
    bought: [],
  };

  beforeEach(() => {
    activeHouseholdIdSignal.set('hh-1');

    mockApiClient = {
      get: vi.fn(),
      post: vi.fn(),
    };

    mockSnackbar = {
      showUndo: vi.fn(),
      show: vi.fn(),
    };

    mockListsService = {
      resolveActiveListId: vi.fn().mockResolvedValue('list-1'),
      addItemMutation: {
        mutateAsync: vi.fn().mockResolvedValue(mockListDetail),
      },
      deleteItemMutation: {
        mutateAsync: vi.fn().mockResolvedValue(undefined),
      },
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
        DealsService,
        { provide: QueryClient, useValue: queryClient },
        { provide: ApiClientService, useValue: mockApiClient },
        { provide: ActiveHouseholdService, useValue: mockHouseholdService },
        { provide: SnackbarService, useValue: mockSnackbar },
        { provide: ListsService, useValue: mockListsService },
      ],
    });

    service = TestBed.inject(DealsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });

  describe('query registration & keys', () => {
    it('generates household-scoped query keys for deals domain', () => {
      expect(queryKeys.flyers('hh-1', 'favorites')).toEqual([
        'household',
        'hh-1',
        'flyers',
        'favorites',
      ]);
      expect(queryKeys.flyerItems('hh-1', 'flyer-1', 'Produce', 'price', 2)).toEqual([
        'household',
        'hh-1',
        'flyer-items',
        'flyer-1',
        'Produce',
        'price',
        '2',
      ]);
      expect(queryKeys.dealSearch('hh-1', 'apple', 'all', 'Produce', 'price', 1)).toEqual([
        'household',
        'hh-1',
        'deal-search',
        'apple',
        'all',
        'Produce',
        'price',
        '1',
      ]);
      expect(queryKeys.merchants('hh-1')).toEqual(['household', 'hh-1', 'merchants']);
    });
  });

  describe('queries', () => {
    it('creates getFlyersQuery with correct key and URL', async () => {
      mockApiClient.get.mockResolvedValueOnce({
        flyers: [],
        stale: false,
        refreshing: false,
        asOf: null,
      });

      const scopeSignal = signal<'favorites' | 'all'>('favorites');
      const query = service.getFlyersQuery(scopeSignal);

      expect(query.data()).toBeUndefined();
      await query.refetch();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        '/api/households/hh-1/flyers?scope=favorites',
        expect.anything(),
        expect.anything(),
      );
    });

    it('creates getFlyerItemsQuery with parameters', async () => {
      mockApiClient.get.mockResolvedValueOnce({
        deals: [],
        page: 1,
        pageSize: 50,
        total: 0,
        hasMore: false,
        stale: false,
        refreshing: false,
        asOf: null,
      });

      const query = service.getFlyerItemsQuery(
        signal('flyer-123'),
        signal('Produce'),
        signal('price'),
        signal(2),
      );

      await query.refetch();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/households/hh-1/flyers/flyer-123/items?'),
        expect.anything(),
        expect.anything(),
      );
      expect(mockApiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('sort=price'),
        expect.anything(),
        expect.anything(),
      );
      expect(mockApiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('category=Produce'),
        expect.anything(),
        expect.anything(),
      );
    });

    it('creates getDealSearchQuery with search query string and filters', async () => {
      mockApiClient.get.mockResolvedValueOnce({
        deals: [],
        page: 1,
        pageSize: 50,
        total: 0,
        hasMore: false,
        stale: false,
        refreshing: false,
        asOf: null,
      });

      const query = service.getDealSearchQuery(
        signal('apples'),
        signal('all'),
        signal('Produce'),
        signal('price'),
        signal(100),
        signal(500),
        signal(1),
      );

      await query.refetch();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/households/hh-1/deals/search?'),
        expect.anything(),
        expect.anything(),
      );
      expect(mockApiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('q=apples'),
        expect.anything(),
        expect.anything(),
      );
      expect(mockApiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('minPrice=100'),
        expect.anything(),
        expect.anything(),
      );
      expect(mockApiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('maxPrice=500'),
        expect.anything(),
        expect.anything(),
      );
    });
  });

  describe('isDealOnActiveList', () => {
    it('returns true when item matches by source and dealExternalId', () => {
      const isAdded = service.isDealOnActiveList(mockDeal, mockListDetail);
      expect(isAdded).toBe(true);
    });

    it('returns true when item matches by fallback merchantId and itemName', () => {
      const fallbackItem: ListItem = {
        ...mockListItem,
        dealExternalId: null,
        itemName: 'Gala Apples 3lb',
      };
      const detail: ShoppingListDetail = {
        ...mockListDetail,
        storeGroups: [
          {
            merchantId: 'm-nofrills',
            merchantName: 'No Frills',
            subtotalCents: 299,
            unpricedCount: 0,
            items: [fallbackItem],
          },
        ],
      };
      const isAdded = service.isDealOnActiveList(mockDeal, detail);
      expect(isAdded).toBe(true);
    });

    it('returns false when deal is not on list', () => {
      const emptyDetail: ShoppingListDetail = {
        ...mockListDetail,
        storeGroups: [],
        bought: [],
      };
      const isAdded = service.isDealOnActiveList(mockDeal, emptyDetail);
      expect(isAdded).toBe(false);
    });

    it('returns false when listDetail is null or undefined', () => {
      expect(service.isDealOnActiveList(mockDeal, null)).toBe(false);
      expect(service.isDealOnActiveList(mockDeal, undefined)).toBe(false);
    });
  });

  describe('toggleDealOnActiveList', () => {
    it('adds unadded deal via addItemMutation and shows Undo snackbar toast (D-09, D-10)', async () => {
      const emptyDetail: ShoppingListDetail = {
        ...mockListDetail,
        storeGroups: [],
        bought: [],
      };
      queryClient.setQueryData(queryKeys.list('hh-1', 'list-1'), emptyDetail);

      await service.toggleDealOnActiveList(mockDeal);

      expect(mockListsService.resolveActiveListId).toHaveBeenCalledWith('hh-1');
      expect(mockListsService.addItemMutation.mutateAsync).toHaveBeenCalledWith({
        listId: 'list-1',
        item: {
          source: 'from_deal',
          dealId: '11111111-1111-4111-8111-111111111111',
        },
      });

      expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
        '"Gala Apples 3lb" added to No Frills list. Tap "Undo" to remove.',
        expect.any(Function),
      );

      // Trigger undo callback
      const undoCb = (mockSnackbar.showUndo.mock.calls[0] as [string, () => void])[1];
      undoCb();
      expect(mockListsService.deleteItemMutation.mutateAsync).toHaveBeenCalledWith({
        listId: 'list-1',
        itemId: '22222222-2222-4222-8222-222222222222',
      });
    });

    it('removes already added deal via deleteItemMutation and shows Undo snackbar toast (D-12)', async () => {
      queryClient.setQueryData(queryKeys.list('hh-1', 'list-1'), mockListDetail);

      await service.toggleDealOnActiveList(mockDeal);

      expect(mockListsService.deleteItemMutation.mutateAsync).toHaveBeenCalledWith({
        listId: 'list-1',
        itemId: '22222222-2222-4222-8222-222222222222',
      });

      expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
        '"Gala Apples 3lb" removed from shopping list. Tap "Undo" to restore.',
        expect.any(Function),
      );

      // Trigger undo callback
      const undoCb = (mockSnackbar.showUndo.mock.calls[0] as [string, () => void])[1];
      undoCb();
      expect(mockListsService.addItemMutation.mutateAsync).toHaveBeenCalledWith({
        listId: 'list-1',
        item: {
          source: 'from_deal',
          dealId: '11111111-1111-4111-8111-111111111111',
        },
      });
    });

    it('fetches listDetail when uncached and matches deals by merchantId + itemName', async () => {
      const manualMatchDetail: ShoppingListDetail = {
        ...mockListDetail,
        storeGroups: [
          {
            merchantId: mockDeal.merchantId,
            merchantName: mockDeal.merchantName,
            subtotalCents: 399,
            unpricedCount: 0,
            items: [
              {
                ...mockListDetail.storeGroups[0]!.items[0]!,
                source: 'manual',
                dealExternalId: null,
                merchantId: mockDeal.merchantId,
                itemName: mockDeal.name.toUpperCase(),
              },
            ],
          },
        ],
      };

      expect(service.isDealOnActiveList(mockDeal, manualMatchDetail)).toBe(true);
      expect(service.isDealOnActiveList(mockDeal, null)).toBe(false);

      mockApiClient.get.mockResolvedValueOnce(manualMatchDetail);
      await service.toggleDealOnActiveList(mockDeal);
      expect(mockApiClient.get).toHaveBeenCalledWith('/api/lists/list-1', expect.anything());
      expect(mockListsService.deleteItemMutation.mutateAsync).toHaveBeenCalled();

      // Returns early when no active list
      mockListsService.resolveActiveListId.mockResolvedValueOnce(null);
      await service.toggleDealOnActiveList(mockDeal);

      // Provides getMerchantsQuery, getHouseholdQuery, and getActiveListQuery
      mockApiClient.get.mockResolvedValueOnce({
        merchants: [],
        stale: false,
        refreshing: false,
        asOf: null,
      });
      await service.getMerchantsQuery().refetch();

      mockApiClient.get.mockResolvedValueOnce({
        id: 'hh-1',
        name: 'Home',
        postalCode: 'M5V2T6',
        country: 'CA',
        createdBy: 'u1',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      });
      await service.getHouseholdQuery().refetch();
      service.getActiveListQuery();

      // Fallback when listDetail fetch fails
      queryClient.clear();
      mockApiClient.get.mockRejectedValueOnce(new Error('list fetch fail'));
      mockListsService.addItemMutation.mutateAsync.mockResolvedValueOnce(manualMatchDetail);
      await service.toggleDealOnActiveList(mockDeal);
      expect(mockListsService.addItemMutation.mutateAsync).toHaveBeenCalled();

      // Null household early return
      activeHouseholdIdSignal.set(null);
      await service.toggleDealOnActiveList(mockDeal);
      await service.getFlyersQuery('all').refetch();
      await service
        .getFlyerItemsQuery(signal('f1'), signal('All'), signal('relevance'), signal(1))
        .refetch();
      await service
        .getDealSearchQuery(
          signal(''),
          signal('all'),
          signal('All'),
          signal('relevance'),
          signal(undefined),
          signal(undefined),
          signal(1),
        )
        .refetch();
      await service.getMerchantsQuery().refetch();
      await service.getHouseholdQuery().refetch();
      activeHouseholdIdSignal.set('hh-1');
    });
  });
});
