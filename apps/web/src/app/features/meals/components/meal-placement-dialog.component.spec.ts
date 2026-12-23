import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import type { Recipe } from '@hestia/shared';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import { MealsService } from '../services/meals.service';
import { MealPlacementDialogComponent } from './meal-placement-dialog.component';

describe('MealPlacementDialogComponent', () => {
  let fixture: ComponentFixture<MealPlacementDialogComponent>;
  let loader: HarnessLoader;
  let mockDialogRef: { close: ReturnType<typeof vi.fn> };

  const recipe1: Recipe = {
    id: 'r1',
    householdId: 'hh-1',
    title: 'Chili',
    sourceUrl: null,
    instructions: null,
    servings: 4,
    createdBy: 'u1',
    createdAt: '2026-11-01T00:00:00Z',
  };

  beforeEach(() => {
    vi.useFakeTimers();
    mockDialogRef = { close: vi.fn() };
    TestBed.configureTestingModule({
      imports: [MealPlacementDialogComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: { date: '2026-11-24', slotName: 'lunch' } },
        {
          provide: MealsService,
          useValue: {
            getRecipesQuery: () => ({
              data: signal({ recipes: [recipe1] }),
              isLoading: () => false,
            }),
            getSuggestionsQuery: () => ({
              data: signal({ recipes: [{ recipeId: 'r1', readinessPercent: 90 }] }),
            }),
          },
        },
      ],
    });
    fixture = TestBed.createComponent(MealPlacementDialogComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('submits quick food, filters recipes with debounce, selects recipe, and dismisses', async () => {
    const comp = fixture.componentInstance;
    expect(comp.formattedSlotName()).toBe('Lunch');

    comp.submitQuickFood();
    expect(mockDialogRef.close).not.toHaveBeenCalled();

    comp.selectSuggestion('Leftovers');
    comp.submitQuickFood();
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      kind: 'custom',
      customTitle: 'Leftovers',
    });

    comp.onSearchInput({ target: { value: 'Chili' } } as unknown as Event);
    vi.advanceTimersByTime(250);
    expect(comp.filteredRecipes()).toHaveLength(1);
    comp.clearSearch();
    expect(comp.searchInput()).toBe('');

    comp.selectRecipe({ id: 'r1', title: 'Chili', servings: 4, readinessPercent: 90 });
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      kind: 'recipe',
      recipeId: 'r1',
      recipeTitle: 'Chili',
    });

    const dismissBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Dismiss Meal Placement' }),
    );
    await dismissBtn.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith(undefined);

    comp.onCustomTitleInput({ target: null } as unknown as Event);
    expect(comp.customTitle()).toBe('');
    comp.selectSuggestion('Grilled Chicken');
    expect(comp.customTitle()).toBe('Grilled Chicken');

    comp.onSearchInput({ target: { value: 'Pasta' } } as unknown as Event);
    comp.onSearchChange('Tacos');
    vi.advanceTimersByTime(250);
    expect(comp.debouncedQuery()).toBe('Tacos');
    expect(comp.filteredRecipes().length).toBe(0);
    comp.clearSearch();
    expect(comp.searchInput()).toBe('');

    const option = comp.filteredRecipes()[0]!;
    comp.selectRecipe(option);
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      kind: 'recipe',
      recipeId: option.id,
      recipeTitle: option.title,
    });
  });
});
