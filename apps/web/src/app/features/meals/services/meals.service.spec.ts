import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { signal } from '@angular/core';
import {
  MealsService,
  getNextWeek,
  getPreviousWeek,
  getWeekDays,
  getWeekSunday,
  isSundayDate,
} from './meals.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';
import type { MealPlanEntry, MealPlanWeekResponse, ShoppingListDetail } from '@hestia/shared';

describe('MealsService', () => {
  let service: MealsService;
  let queryClient: QueryClient;
  const activeHouseholdIdSignal = signal<string | null>('hh-1');
  let mockApiClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let mockSnackbar: {
    showUndo: ReturnType<typeof vi.fn>;
    show: ReturnType<typeof vi.fn>;
  };

  const hhId = '11111111-1111-4111-8111-111111111111';
  const listId = '22222222-2222-4222-8222-222222222222';
  const entryId = '33333333-3333-4333-8333-333333333333';
  const recipeId = '44444444-4444-4444-8444-444444444444';
  const userId = '55555555-5555-4555-8555-555555555555';
  const addedItemId = '66666666-6666-4666-8666-666666666666';

  const mockEntry: MealPlanEntry = {
    id: entryId,
    householdId: hhId,
    recipeId: null,
    recipeTitle: null,
    customTitle: 'Leftovers',
    readinessPercent: null,
    plannedDate: '2026-11-24',
    mealType: 'dinner',
    addedBy: userId,
    createdAt: '2026-11-24T12:00:00Z',
  };

  const mockWeekResponse: MealPlanWeekResponse = {
    week: '2026-11-22',
    entries: [mockEntry],
  };

  const mockListDetail: ShoppingListDetail = {
    id: listId,
    householdId: hhId,
    name: 'Weekly Groceries',
    archivedAt: null,
    createdBy: userId,
    createdAt: '2026-11-22T10:00:00Z',
    updatedAt: '2026-11-22T10:00:00Z',
    itemCount: 1,
    outstandingCount: 1,
    storeGroups: [
      {
        merchantId: null,
        merchantName: 'Anywhere',
        subtotalCents: 0,
        unpricedCount: 1,
        items: [
          {
            id: addedItemId,
            listId,
            itemName: 'Pasta',
            normalizedName: 'pasta',
            quantity: 1,
            quantityNote: null,
            status: 'needed',
            barcode: null,
            addedBy: userId,
            source: 'from_recipe',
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
            contributingRecipeIds: [recipeId],
            createdAt: '2026-11-22T12:00:00Z',
          },
        ],
      },
    ],
    bought: [],
  };

  beforeEach(() => {
    activeHouseholdIdSignal.set(hhId);

    mockApiClient = {
      get: vi.fn(),
      post: vi.fn(),
      delete: vi.fn().mockResolvedValue(undefined),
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

    TestBed.configureTestingModule({
      providers: [
        MealsService,
        { provide: QueryClient, useValue: queryClient },
        { provide: ApiClientService, useValue: mockApiClient },
        {
          provide: ActiveHouseholdService,
          useValue: { activeHouseholdId: activeHouseholdIdSignal.asReadonly() },
        },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    service = TestBed.inject(MealsService);
  });

  afterEach(() => {
    queryClient.clear();
  });

  describe('Sunday anchor helpers', () => {
    it('identifies Sunday dates accurately without UTC shift', () => {
      expect(isSundayDate('2026-11-22')).toBe(true);
      expect(isSundayDate('2026-11-24')).toBe(false);
    });

    it('computes the Sunday anchor for any non-Sunday date', () => {
      // 2026-11-24 is Tuesday -> Sunday is 2026-11-22
      expect(getWeekSunday('2026-11-24')).toBe('2026-11-22');
      expect(getWeekSunday('2026-11-22')).toBe('2026-11-22');
      // 2026-11-28 is Saturday -> Sunday is 2026-11-22
      expect(getWeekSunday('2026-11-28')).toBe('2026-11-22');
    });

    it('navigates previous and next weeks by 7 days', () => {
      expect(getPreviousWeek('2026-11-22')).toBe('2026-11-15');
      expect(getNextWeek('2026-11-22')).toBe('2026-11-29');
    });

    it('builds 7 week day descriptors starting from Sunday', () => {
      const days = getWeekDays('2026-11-22');
      expect(days).toHaveLength(7);
      expect(days[0]).toEqual({
        date: '2026-11-22',
        dayName: 'Sunday',
        shortDayName: 'Sun',
        formattedDate: 'Nov 22',
      });
      expect(days[6]).toEqual({
        date: '2026-11-28',
        dayName: 'Saturday',
        shortDayName: 'Sat',
        formattedDate: 'Nov 28',
      });
    });
  });

  describe('getMealPlanQuery', () => {
    it('queries GET /api/households/:id/meal-plan with Sunday anchor and partitions by activeHouseholdId', async () => {
      mockApiClient.get.mockResolvedValue(mockWeekResponse);
      const weekSig = signal('2026-11-24'); // Tuesday -> normalizes to 2026-11-22

      const query = service.getMealPlanQuery(weekSig);
      const result = await query.refetch();

      expect(mockApiClient.get).toHaveBeenCalledWith(
        `/api/households/${hhId}/meal-plan?week=2026-11-22`,
        expect.anything(),
        expect.anything(),
      );
      expect(result.data).toEqual(mockWeekResponse);
      expect(queryClient.getQueryData(queryKeys.mealPlan(hhId, '2026-11-22'))).toEqual(
        mockWeekResponse,
      );
    });
  });

  describe('placeMealMutation', () => {
    it('posts canonical mealType and invalidates the week mealPlan query cache', async () => {
      mockApiClient.post.mockResolvedValue(mockEntry);
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

      const mutation = service.placeMealMutation();
      const placed = await mutation.mutateAsync({
        customTitle: 'Leftovers',
        plannedDate: '2026-11-24',
        mealType: 'dinner',
      });

      expect(placed).toEqual(mockEntry);
      expect(mockApiClient.post).toHaveBeenCalledWith(
        `/api/households/${hhId}/meal-plan`,
        { customTitle: 'Leftovers', plannedDate: '2026-11-24', mealType: 'dinner' },
        expect.anything(),
      );
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: queryKeys.mealPlan(hhId, '2026-11-22'),
      });
    });

    it('rejects non-canonical snack mealType via Zod schema validation', async () => {
      const mutation = service.placeMealMutation();
      await expect(
        mutation.mutateAsync({
          customTitle: 'Apple',
          plannedDate: '2026-11-24',
          mealType: 'snack' as unknown as 'dinner',
        }),
      ).rejects.toThrow();
      expect(mockApiClient.post).not.toHaveBeenCalled();
    });
  });

  describe('removeMealMutation', () => {
    it('deletes meal plan entry and invalidates household meal-plan cache', async () => {
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
      const mutation = service.removeMealMutation();

      await mutation.mutateAsync({ entryId, weekSunday: '2026-11-22' });

      expect(mockApiClient.delete).toHaveBeenCalledWith(`/api/meal-plan/${entryId}`);
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: queryKeys.mealPlan(hhId, '2026-11-22'),
      });
    });
  });

  describe('export to shopping list mutations & Undo toast', () => {
    const emptyPreviousListDetail: ShoppingListDetail = {
      ...mockListDetail,
      itemCount: 0,
      outstandingCount: 0,
      storeGroups: [],
      bought: [],
    };

    it('exports full week to list and triggers SnackbarService.showUndo when baseline list is cached', async () => {
      queryClient.setQueryData(queryKeys.list(hhId, listId), emptyPreviousListDetail);
      mockApiClient.post.mockResolvedValue(mockListDetail);
      const mutation = service.exportWeekToListMutation();

      await mutation.mutateAsync({ week: '2026-11-24', listId });

      expect(mockApiClient.post).toHaveBeenCalledWith(
        `/api/households/${hhId}/meal-plan/add-to-list`,
        { week: '2026-11-22', listId },
        expect.anything(),
      );
      expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
        'Added meal ingredients to shopping list. Tap "Undo" to remove.',
        expect.any(Function),
      );

      // Simulate user tapping Undo
      const undoCb = mockSnackbar.showUndo.mock.calls[0]?.[1] as () => void;
      undoCb();
      expect(mockApiClient.delete).toHaveBeenCalledWith(
        `/api/lists/${listId}/items/${addedItemId}`,
      );
    });

    it('omits destructive Undo when target list was not cached beforehand', async () => {
      mockApiClient.post.mockResolvedValue(mockListDetail);
      const mutation = service.exportWeekToListMutation();

      await mutation.mutateAsync({ week: '2026-11-24', listId });

      expect(mockSnackbar.showUndo).not.toHaveBeenCalled();
      expect(mockSnackbar.show).toHaveBeenCalledWith('Added meal ingredients to shopping list.');
    });

    it('shows error snackbar when Undo delete fails', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      try {
        queryClient.setQueryData(queryKeys.list(hhId, listId), emptyPreviousListDetail);
        mockApiClient.post.mockResolvedValue(mockListDetail);
        mockApiClient.delete.mockRejectedValueOnce(new Error('Network error'));
        const mutation = service.exportWeekToListMutation();

        await mutation.mutateAsync({ week: '2026-11-24', listId });

        const undoCb = mockSnackbar.showUndo.mock.calls[0]?.[1] as () => void;
        undoCb();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(consoleErrorSpy).toHaveBeenCalled();
        expect(mockSnackbar.show).toHaveBeenCalledWith(
          'Failed to remove exported ingredients from shopping list.',
        );
      } finally {
        consoleErrorSpy.mockRestore();
      }
    });

    it('exports individual meal plan entry to list with Undo feedback when cached', async () => {
      queryClient.setQueryData(queryKeys.list(hhId, listId), emptyPreviousListDetail);
      mockApiClient.post.mockResolvedValue(mockListDetail);
      const mutation = service.exportEntryToListMutation();

      await mutation.mutateAsync({ entryId, listId });

      expect(mockApiClient.post).toHaveBeenCalledWith(
        `/api/meal-plan/${entryId}/add-to-list`,
        { listId },
        expect.anything(),
      );
      expect(mockSnackbar.showUndo).toHaveBeenCalledTimes(1);
    });

    it('exports individual recipe to list with Undo feedback when cached', async () => {
      queryClient.setQueryData(queryKeys.list(hhId, listId), emptyPreviousListDetail);
      mockApiClient.post.mockResolvedValue(mockListDetail);
      const mutation = service.exportRecipeToListMutation();

      await mutation.mutateAsync({ recipeId, listId });

      expect(mockApiClient.post).toHaveBeenCalledWith(
        `/api/recipes/${recipeId}/add-to-list`,
        { listId },
        expect.anything(),
      );
      expect(mockSnackbar.showUndo).toHaveBeenCalledTimes(1);
    });
  });

  describe('getRecipesQuery, getSuggestionsQuery & edge branches', () => {
    it('fetches recipes and suggestions and handles remove without weekSunday and null household', async () => {
      mockApiClient.get.mockResolvedValueOnce({
        recipes: [],
        page: 1,
        pageSize: 50,
        total: 0,
        hasMore: false,
      });
      const recipesQ = service.getRecipesQuery(1);
      await recipesQ.refetch();
      expect(mockApiClient.get).toHaveBeenCalledWith(
        `/api/households/${hhId}/recipes?page=1`,
        expect.anything(),
        expect.anything(),
      );

      mockApiClient.get.mockResolvedValueOnce({ recipes: [], dealsAsOf: null });
      const sugQ = service.getSuggestionsQuery();
      await sugQ.refetch();
      expect(mockApiClient.get).toHaveBeenCalledWith(
        `/api/households/${hhId}/suggestions`,
        expect.anything(),
        expect.anything(),
      );

      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
      const removeMut = service.removeMealMutation();
      await removeMut.mutateAsync({ entryId });
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: ['household', hhId, 'meal-plan'],
      });

      activeHouseholdIdSignal.set(null);
      await expect(
        service.placeMealMutation().mutateAsync({
          customTitle: 'X',
          plannedDate: '2026-11-24',
          mealType: 'dinner',
        }),
      ).rejects.toThrow('No active household');
      await expect(
        service.exportWeekToListMutation().mutateAsync({ week: '2026-11-24', listId }),
      ).rejects.toThrow('No active household');
      await expect(
        service.exportEntryToListMutation().mutateAsync({ entryId, listId }),
      ).rejects.toThrow('No active household');
      await expect(
        service.exportRecipeToListMutation().mutateAsync({ recipeId, listId }),
      ).rejects.toThrow('No active household');
      await removeMut.mutateAsync({ entryId });
      await service.getMealPlanQuery('2026-11-24').refetch();
      await service.getRecipesQuery(1).refetch();
      await service.getSuggestionsQuery().refetch();
      activeHouseholdIdSignal.set(hhId);
    });
  });
});
