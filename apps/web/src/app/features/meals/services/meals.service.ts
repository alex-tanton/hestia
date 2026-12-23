import { Injectable, Injector, Signal, inject, runInInjectionContext } from '@angular/core';
import {
  QueryClient,
  injectMutation,
  injectQuery,
  type CreateMutationResult,
  type CreateQueryResult,
} from '@tanstack/angular-query';
import {
  addToListRequestSchema,
  createMealPlanEntryRequestSchema,
  mealPlanEntrySchema,
  mealPlanWeekResponseSchema,
  recipeListResponseSchema,
  shoppingListDetailSchema,
  suggestionsResponseSchema,
  weekAddToListRequestSchema,
  type CreateMealPlanEntryRequest,
  type MealPlanEntry,
  type MealPlanWeekResponse,
  type RecipeListResponse,
  type ShoppingListDetail,
  type SuggestionsResponse,
} from '@hestia/shared';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { HOUSEHOLD_SCOPE, queryKeys } from '../../../../lib/api/keys';

export type MaybeSignal<T> = Signal<T> | T;

export interface WeekDayInfo {
  date: string;
  dayName: string;
  shortDayName: string;
  formattedDate: string;
}

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function parseCalendarDate(dateStr: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`Invalid calendar date "${dateStr}". Expected YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date "${dateStr}".`);
  }
  return { year, month, day };
}

export function formatCalendarDate(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSundayDate(dateStr: string): boolean {
  const { year, month, day } = parseCalendarDate(dateStr);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 0;
}

export function getWeekSunday(input?: string | Date): string {
  let year: number;
  let month: number;
  let day: number;

  if (typeof input === 'string') {
    ({ year, month, day } = parseCalendarDate(input));
  } else {
    const now = input ?? new Date();
    year = now.getFullYear();
    month = now.getMonth() + 1;
    day = now.getDate();
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = utc.getUTCDay();
  utc.setUTCDate(utc.getUTCDate() - dayOfWeek);
  return formatCalendarDate(utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate());
}

export function shiftCalendarDate(dateStr: string, deltaDays: number): string {
  const { year, month, day } = parseCalendarDate(dateStr);
  const utc = new Date(Date.UTC(year, month - 1, day));
  utc.setUTCDate(utc.getUTCDate() + deltaDays);
  return formatCalendarDate(utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate());
}

export function getPreviousWeek(weekSunday: string): string {
  return shiftCalendarDate(getWeekSunday(weekSunday), -7);
}

export function getNextWeek(weekSunday: string): string {
  return shiftCalendarDate(getWeekSunday(weekSunday), 7);
}

export function formatShortCalendarDate(dateStr: string): string {
  const { month, day } = parseCalendarDate(dateStr);
  const monthLabel = MONTH_NAMES[month - 1] ?? '';
  return `${monthLabel} ${String(day)}`;
}

export function getWeekDays(weekSunday: string): WeekDayInfo[] {
  const anchor = getWeekSunday(weekSunday);
  return Array.from({ length: 7 }, (_, index) => {
    const date = shiftCalendarDate(anchor, index);
    return {
      date,
      dayName: DAY_NAMES[index] ?? '',
      shortDayName: SHORT_DAY_NAMES[index] ?? '',
      formattedDate: formatShortCalendarDate(date),
    };
  });
}

function collectItemIds(detail: ShoppingListDetail | undefined): Set<string> {
  if (!detail) return new Set();
  const ids = new Set<string>();
  for (const group of detail.storeGroups) {
    for (const item of group.items) {
      ids.add(item.id);
    }
  }
  for (const item of detail.bought) {
    ids.add(item.id);
  }
  return ids;
}

@Injectable({ providedIn: 'root' })
export class MealsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly snackbar = inject(SnackbarService);
  private readonly queryClient = inject(QueryClient);
  private readonly injector = inject(Injector);

  private resolveValue<T>(val: MaybeSignal<T> | undefined): T | undefined {
    if (typeof val === 'function') {
      return (val as () => T)();
    }
    return val;
  }

  getMealPlanQuery(weekSunday: MaybeSignal<string>): CreateQueryResult<MealPlanWeekResponse> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        const rawWeek = this.resolveValue(weekSunday) ?? getWeekSunday();
        const anchorWeek = getWeekSunday(rawWeek);

        return {
          queryKey: hhId
            ? queryKeys.mealPlan(hhId, anchorWeek)
            : (['inactive-meal-plan', anchorWeek] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) {
              return { week: anchorWeek, entries: [] };
            }
            return this.api.get(
              `/api/households/${hhId}/meal-plan?week=${anchorWeek}`,
              mealPlanWeekResponseSchema,
              signal,
            );
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  placeMealMutation(): CreateMutationResult<MealPlanEntry, Error, CreateMealPlanEntryRequest> {
    return runInInjectionContext(this.injector, () =>
      injectMutation(() => ({
        mutationFn: async (request: CreateMealPlanEntryRequest) => {
          const hhId = this.household.activeHouseholdId();
          if (!hhId) throw new Error('No active household');
          const validated = createMealPlanEntryRequestSchema.parse(request);
          return this.api.post(`/api/households/${hhId}/meal-plan`, validated, mealPlanEntrySchema);
        },
        onSuccess: (entry) => {
          const hhId = this.household.activeHouseholdId();
          if (hhId) {
            const week = getWeekSunday(entry.plannedDate);
            void this.queryClient.invalidateQueries({
              queryKey: queryKeys.mealPlan(hhId, week),
            });
          }
        },
      })),
    );
  }

  removeMealMutation(): CreateMutationResult<
    void,
    Error,
    { entryId: string; weekSunday?: string }
  > {
    return runInInjectionContext(this.injector, () =>
      injectMutation(() => ({
        mutationFn: async ({ entryId }: { entryId: string; weekSunday?: string }) => {
          return this.api.delete(`/api/meal-plan/${entryId}`);
        },
        onSuccess: (_, { weekSunday }) => {
          const hhId = this.household.activeHouseholdId();
          if (!hhId) return;
          if (weekSunday) {
            void this.queryClient.invalidateQueries({
              queryKey: queryKeys.mealPlan(hhId, getWeekSunday(weekSunday)),
            });
          } else {
            void this.queryClient.invalidateQueries({
              queryKey: [...HOUSEHOLD_SCOPE, hhId, 'meal-plan'],
            });
          }
        },
      })),
    );
  }

  exportWeekToListMutation(): CreateMutationResult<
    ShoppingListDetail,
    Error,
    { week: string; listId: string }
  > {
    return runInInjectionContext(this.injector, () =>
      injectMutation(() => ({
        mutationFn: async ({ week, listId }: { week: string; listId: string }) => {
          const hhId = this.household.activeHouseholdId();
          if (!hhId) throw new Error('No active household');
          const anchorWeek = getWeekSunday(week);
          const validated = weekAddToListRequestSchema.parse({ week: anchorWeek, listId });
          const previousDetail = this.queryClient.getQueryData<ShoppingListDetail>(
            queryKeys.list(hhId, listId),
          );
          const updated = await this.api.post(
            `/api/households/${hhId}/meal-plan/add-to-list`,
            validated,
            shoppingListDetailSchema,
          );
          this.handleExportSuccess(hhId, listId, previousDetail, updated);
          return updated;
        },
      })),
    );
  }

  exportEntryToListMutation(): CreateMutationResult<
    ShoppingListDetail,
    Error,
    { entryId: string; listId: string }
  > {
    return runInInjectionContext(this.injector, () =>
      injectMutation(() => ({
        mutationFn: async ({ entryId, listId }: { entryId: string; listId: string }) => {
          const hhId = this.household.activeHouseholdId();
          if (!hhId) throw new Error('No active household');
          const validated = addToListRequestSchema.parse({ listId });
          const previousDetail = this.queryClient.getQueryData<ShoppingListDetail>(
            queryKeys.list(hhId, listId),
          );
          const updated = await this.api.post(
            `/api/meal-plan/${entryId}/add-to-list`,
            validated,
            shoppingListDetailSchema,
          );
          this.handleExportSuccess(hhId, listId, previousDetail, updated);
          return updated;
        },
      })),
    );
  }

  exportRecipeToListMutation(): CreateMutationResult<
    ShoppingListDetail,
    Error,
    { recipeId: string; listId: string }
  > {
    return runInInjectionContext(this.injector, () =>
      injectMutation(() => ({
        mutationFn: async ({ recipeId, listId }: { recipeId: string; listId: string }) => {
          const hhId = this.household.activeHouseholdId();
          if (!hhId) throw new Error('No active household');
          const validated = addToListRequestSchema.parse({ listId });
          const previousDetail = this.queryClient.getQueryData<ShoppingListDetail>(
            queryKeys.list(hhId, listId),
          );
          const updated = await this.api.post(
            `/api/recipes/${recipeId}/add-to-list`,
            validated,
            shoppingListDetailSchema,
          );
          this.handleExportSuccess(hhId, listId, previousDetail, updated);
          return updated;
        },
      })),
    );
  }

  getRecipesQuery(page: MaybeSignal<number> = 1): CreateQueryResult<RecipeListResponse> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        const currentPage = this.resolveValue(page) ?? 1;
        return {
          queryKey: hhId
            ? queryKeys.recipes(hhId, currentPage)
            : (['inactive-recipes', currentPage] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) {
              return { recipes: [], page: 1, pageSize: 50, total: 0, hasMore: false };
            }
            return this.api.get(
              `/api/households/${hhId}/recipes?page=${String(currentPage)}`,
              recipeListResponseSchema,
              signal,
            );
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  getSuggestionsQuery(): CreateQueryResult<SuggestionsResponse> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.suggestions(hhId) : (['inactive-suggestions'] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) {
              return { recipes: [], dealsAsOf: null };
            }
            return this.api.get(
              `/api/households/${hhId}/suggestions`,
              suggestionsResponseSchema,
              signal,
            );
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  private handleExportSuccess(
    hhId: string,
    listId: string,
    previousDetail: ShoppingListDetail | undefined,
    updated: ShoppingListDetail,
  ): void {
    this.queryClient.setQueryData(queryKeys.list(hhId, listId), updated);
    void this.queryClient.invalidateQueries({ queryKey: queryKeys.lists(hhId, false) });

    if (!previousDetail) {
      this.snackbar.show('Added meal ingredients to shopping list.');
      return;
    }

    const previousIds = collectItemIds(previousDetail);
    const updatedIds = collectItemIds(updated);
    const addedItemIds = [...updatedIds].filter((id) => !previousIds.has(id));

    this.snackbar.showUndo('Added meal ingredients to shopping list. Tap "Undo" to remove.', () => {
      if (addedItemIds.length === 0) return;
      void (async () => {
        try {
          await Promise.all(
            addedItemIds.map((itemId) => this.api.delete(`/api/lists/${listId}/items/${itemId}`)),
          );
          void this.queryClient.invalidateQueries({ queryKey: queryKeys.list(hhId, listId) });
          void this.queryClient.invalidateQueries({ queryKey: queryKeys.lists(hhId, false) });
        } catch {
          this.snackbar.show('Failed to remove exported ingredients from shopping list.');
        }
      })();
    });
  }
}
