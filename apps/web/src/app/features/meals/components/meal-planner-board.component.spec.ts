import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { BreakpointObserver } from '@angular/cdk/layout';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import type { MealPlanEntry, ShoppingList } from '@hestia/shared';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import { createMockBreakpointObserver } from '../../../testing/breakpoint.mock';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { ListsService } from '../../lists/services/lists.service';
import { MealsService } from '../services/meals.service';
import { MealModalService } from '../services/meal-modal.service';
import { MealPlannerBoardComponent } from './meal-planner-board.component';

const syncOf = <T>(val: T) => ({
  subscribe: (cb: (v: T) => void) => {
    cb(val);
    return { unsubscribe: () => undefined };
  },
});

describe('MealPlannerBoardComponent', () => {
  let fixture: ComponentFixture<MealPlannerBoardComponent>;
  let loader: HarnessLoader;
  let bpController: ReturnType<typeof createMockBreakpointObserver>;

  const list1: ShoppingList = {
    id: 'list-1',
    householdId: 'hh-1',
    name: 'Main List',
    archivedAt: null,
    createdBy: 'u1',
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: '2026-11-01T00:00:00Z',
    itemCount: 0,
    outstandingCount: 0,
  };

  const entriesData = signal<{ entries: MealPlanEntry[] } | undefined>({ entries: [] });
  const listsData = signal<ShoppingList[]>([list1]);

  let placeMutateAsync: ReturnType<typeof vi.fn>;
  let removeMutateAsync: ReturnType<typeof vi.fn>;
  let exportWeekMutateAsync: ReturnType<typeof vi.fn>;
  let exportEntryMutateAsync: ReturnType<typeof vi.fn>;
  let mockMealModal: {
    openMealPlacement: ReturnType<typeof vi.fn>;
    openListPicker: ReturnType<typeof vi.fn>;
  };
  let mockSnackbar: { show: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    bpController = createMockBreakpointObserver('desktop');
    entriesData.set({ entries: [] });
    listsData.set([list1]);

    placeMutateAsync = vi.fn().mockResolvedValue(undefined);
    removeMutateAsync = vi.fn().mockResolvedValue(undefined);
    exportWeekMutateAsync = vi.fn().mockResolvedValue(undefined);
    exportEntryMutateAsync = vi.fn().mockResolvedValue(undefined);
    mockMealModal = {
      openMealPlacement: vi.fn().mockReturnValue(syncOf({ kind: 'custom', customTitle: 'Tacos' })),
      openListPicker: vi.fn().mockReturnValue(syncOf('list-2')),
    };
    mockSnackbar = { show: vi.fn() };

    TestBed.configureTestingModule({
      imports: [MealPlannerBoardComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: BreakpointObserver, useValue: bpController },
        {
          provide: MealsService,
          useValue: {
            getMealPlanQuery: () => ({
              data: entriesData.asReadonly(),
              isLoading: () => false,
              isPending: () => false,
              isError: () => false,
            }),
            placeMealMutation: () => ({ mutateAsync: placeMutateAsync }),
            removeMealMutation: () => ({ mutateAsync: removeMutateAsync }),
            exportWeekToListMutation: () => ({ mutateAsync: exportWeekMutateAsync }),
            exportEntryToListMutation: () => ({ mutateAsync: exportEntryMutateAsync }),
          },
        },
        {
          provide: ListsService,
          useValue: {
            getListsQuery: () => ({
              data: listsData.asReadonly(),
              isLoading: () => false,
            }),
          },
        },
        { provide: MealModalService, useValue: mockMealModal },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    fixture = TestBed.createComponent(MealPlannerBoardComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('places custom and recipe meals, removes entries, and exports week/entry to list', async () => {
    const comp = fixture.componentInstance;
    const firstDay = comp.weekDays()[0]!;
    const entry: MealPlanEntry = {
      id: 'entry-1',
      householdId: 'hh-1',
      plannedDate: firstDay.date,
      mealType: 'dinner',
      recipeId: null,
      recipeTitle: null,
      customTitle: 'Leftover Pasta',
      readinessPercent: null,
      addedBy: 'u1',
      createdAt: '2026-11-01T00:00:00Z',
    };
    entriesData.set({ entries: [entry] });
    fixture.detectChanges();

    expect(comp.getSlotEntry(firstDay.date, 'dinner')).toEqual(entry);
    expect(comp.getEntryTitle(entry)).toBe('Leftover Pasta');

    // Place custom meal
    comp.onOpenPlacement(firstDay, 'lunch');
    expect(placeMutateAsync).toHaveBeenCalledWith({
      customTitle: 'Tacos',
      plannedDate: firstDay.date,
      mealType: 'lunch',
    });

    // Place recipe meal
    mockMealModal.openMealPlacement.mockReturnValueOnce(
      syncOf({ kind: 'recipe', recipeId: 'rec-1' }),
    );
    comp.onOpenPlacement(firstDay, 'breakfast');
    expect(placeMutateAsync).toHaveBeenCalledWith({
      recipeId: 'rec-1',
      plannedDate: firstDay.date,
      mealType: 'breakfast',
    });

    // Remove entry
    comp.onRemoveEntry(entry);
    expect(removeMutateAsync).toHaveBeenCalledWith({
      entryId: 'entry-1',
      weekSunday: comp.weekSunday(),
    });

    // Export week & entry to single list
    const exportWeekBtn = await loader.getHarness(
      MatButtonHarness.with({ text: /Add Week to List/ }),
    );
    await exportWeekBtn.click();
    expect(exportWeekMutateAsync).toHaveBeenCalledWith({
      week: comp.weekSunday(),
      listId: 'list-1',
    });

    comp.onAddEntryToList(entry);
    expect(exportEntryMutateAsync).toHaveBeenCalledWith({
      entryId: 'entry-1',
      listId: 'list-1',
    });

    // Multiple lists opens picker; empty lists shows snackbar
    listsData.set([list1, { ...list1, id: 'list-2', name: 'Costco' }]);
    comp.onAddWeekToList();
    expect(mockMealModal.openListPicker).toHaveBeenCalled();

    listsData.set([]);
    comp.onAddWeekToList();
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Create a shopping list first to export ingredients.',
    );

    // Jump to day on mobile
    bpController.setMatches('mobile');
    comp.jumpToDay(firstDay.date);
    expect(comp.selectedDayDate()).toBe(firstDay.date);

    // Week navigation, getEntryTitle with recipeTitle, and multiple-list entry export
    const initialWeek = comp.weekSunday();
    comp.previousWeek();
    expect(comp.weekSunday()).not.toBe(initialWeek);
    comp.nextWeek();
    expect(comp.weekSunday()).toBe(initialWeek);

    expect(comp.getEntryTitle({ ...entry, customTitle: null, recipeTitle: 'Pasta Night' })).toBe(
      'Pasta Night',
    );
    expect(comp.getEntryTitle({ ...entry, customTitle: null, recipeTitle: null })).toBe(
      'Planned Meal',
    );

    listsData.set([list1, { ...list1, id: 'list-2', name: 'Costco' }]);
    comp.onAddEntryToList(entry);
    expect(exportEntryMutateAsync).toHaveBeenCalledWith({ entryId: 'entry-1', listId: 'list-2' });

    listsData.set([]);
    comp.onAddEntryToList(entry);
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Create a shopping list first to export ingredients.',
    );

    mockMealModal.openMealPlacement.mockReturnValueOnce(
      syncOf({ kind: 'recipe', recipeId: 'r-1' }),
    );
    comp.onOpenPlacement(firstDay, 'lunch');
    expect(placeMutateAsync).toHaveBeenCalledWith({
      recipeId: 'r-1',
      plannedDate: firstDay.date,
      mealType: 'lunch',
    });

    mockMealModal.openMealPlacement.mockReturnValueOnce(syncOf(undefined));
    comp.onOpenPlacement(firstDay, 'lunch');
  });
});
