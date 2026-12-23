import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import type { Recipe, ShoppingList } from '@hestia/shared';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { ListsService } from '../../lists/services/lists.service';
import { MealsService } from '../services/meals.service';
import { MealModalService } from '../services/meal-modal.service';
import { RecipeBrowserComponent } from './recipe-browser.component';

const syncOf = <T>(val: T) => ({
  subscribe: (cb: (v: T) => void) => {
    cb(val);
    return { unsubscribe: () => undefined };
  },
});

describe('RecipeBrowserComponent', () => {
  let fixture: ComponentFixture<RecipeBrowserComponent>;
  let loader: HarnessLoader;

  const recipe1: Recipe = {
    id: 'rec-1',
    householdId: 'hh-1',
    title: 'Pasta Primavera',
    sourceUrl: null,
    instructions: 'Boil pasta',
    servings: 4,
    createdBy: 'u1',
    createdAt: '2026-11-01T00:00:00Z',
  };

  const recipe2: Recipe = {
    ...recipe1,
    id: 'rec-2',
    title: 'Taco Bowl',
  };

  const list1: ShoppingList = {
    id: 'list-1',
    householdId: 'hh-1',
    name: 'Groceries',
    archivedAt: null,
    createdBy: 'u1',
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: '2026-11-01T00:00:00Z',
    itemCount: 0,
    outstandingCount: 0,
  };

  const recipesData = signal<{ recipes: Recipe[] } | undefined>({ recipes: [recipe1, recipe2] });
  const suggestionsData = signal<
    { recipes: { recipeId: string; readinessPercent: number }[] } | undefined
  >({
    recipes: [{ recipeId: 'rec-1', readinessPercent: 85 }],
  });
  const listsData = signal<ShoppingList[]>([list1]);

  let exportMutateAsync: ReturnType<typeof vi.fn>;
  let mockMealModal: { openListPicker: ReturnType<typeof vi.fn> };
  let mockSnackbar: { show: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    recipesData.set({ recipes: [recipe1, recipe2] });
    suggestionsData.set({ recipes: [{ recipeId: 'rec-1', readinessPercent: 85 }] });
    listsData.set([list1]);
    exportMutateAsync = vi.fn().mockResolvedValue(undefined);
    mockMealModal = { openListPicker: vi.fn().mockReturnValue(syncOf('list-2')) };
    mockSnackbar = { show: vi.fn() };

    TestBed.configureTestingModule({
      imports: [RecipeBrowserComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        {
          provide: MealsService,
          useValue: {
            getRecipesQuery: () => ({
              data: recipesData.asReadonly(),
              isLoading: () => false,
              isPending: () => false,
              isError: () => false,
            }),
            getSuggestionsQuery: () => ({
              data: suggestionsData.asReadonly(),
              isLoading: () => false,
              isPending: () => false,
              isError: () => false,
            }),
            exportRecipeToListMutation: () => ({ mutateAsync: exportMutateAsync }),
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

    fixture = TestBed.createComponent(RecipeBrowserComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('filters recipes by search query and ready-to-cook chip and renders empty state', async () => {
    expect(fixture.componentInstance.filteredRecipes()).toHaveLength(2);

    const searchInput = await loader.getHarness(MatInputHarness);
    await searchInput.setValue('Pasta');
    expect(fixture.componentInstance.filteredRecipes()).toHaveLength(1);

    await searchInput.setValue('');
    const readyChip = await loader.getHarness(
      MatChipOptionHarness.with({ text: /Ready to cook/i }),
    );
    await readyChip.select();
    expect(fixture.componentInstance.filteredRecipes().map((r) => r.recipe.id)).toEqual(['rec-1']);

    await searchInput.setValue('Nonexistent');
    const emptyCard = await loader.getHarness(MatCardHarness);
    expect(await emptyCard.getText()).toContain('No matching recipes');
  });

  it('exports recipe to single list, opens picker for multiple lists, and warns when 0 lists', async () => {
    const addToListBtns = await loader.getAllHarnesses(
      MatButtonHarness.with({ text: /Add to List/ }),
    );
    await addToListBtns[0]?.click();
    expect(exportMutateAsync).toHaveBeenCalledWith({ recipeId: 'rec-1', listId: 'list-1' });

    listsData.set([list1, { ...list1, id: 'list-2', name: 'Costco' }]);
    fixture.detectChanges();
    await addToListBtns[0]?.click();
    expect(mockMealModal.openListPicker).toHaveBeenCalled();
    expect(exportMutateAsync).toHaveBeenCalledWith({ recipeId: 'rec-1', listId: 'list-2' });

    listsData.set([]);
    fixture.detectChanges();
    await addToListBtns[0]?.click();
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Create a shopping list first to export ingredients.',
    );

    // Search input event & clear button
    const comp = fixture.componentInstance;
    comp.onSearchInput({ target: { value: 'Taco' } } as unknown as Event);
    fixture.detectChanges();
    const clearBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Clear recipe search"]' }),
    );
    await clearBtn.click();
    expect(comp.searchQuery()).toBe('');
  });
});
