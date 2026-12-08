import { expect, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { MatTabGroupHarness } from '@angular/material/tabs/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MealPlacementDialogComponent } from './meal-placement-dialog.component';
import { MealsService } from '../services/meals.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { RecipeListResponse, SuggestionsResponse } from '@hestia/shared';

describe('MealPlacementDialogComponent', () => {
  let fixture: ComponentFixture<MealPlacementDialogComponent>;
  let component: MealPlacementDialogComponent;
  let loader: HarnessLoader;
  let mockDialogRef: { close: ReturnType<typeof vi.fn> };

  const hhId = '11111111-1111-4111-8111-111111111111';
  const userId = '22222222-2222-4222-8222-222222222222';
  const recipe1Id = '33333333-3333-4333-8333-333333333333';
  const recipe2Id = '44444444-4444-4444-8444-444444444444';

  const mockRecipes = signal<RecipeListResponse>({
    recipes: [
      {
        id: recipe1Id,
        householdId: hhId,
        title: 'Spicy Ramen',
        sourceUrl: null,
        instructions: null,
        servings: 2,
        createdBy: userId,
        createdAt: '2026-11-20T10:00:00Z',
      },
      {
        id: recipe2Id,
        householdId: hhId,
        title: 'Baked Salmon',
        sourceUrl: null,
        instructions: null,
        servings: 4,
        createdBy: userId,
        createdAt: '2026-11-21T10:00:00Z',
      },
    ],
    page: 1,
    pageSize: 50,
    total: 2,
    hasMore: false,
  });

  const mockSuggestions = signal<SuggestionsResponse>({
    recipes: [
      {
        recipeId: recipe1Id,
        title: 'Spicy Ramen',
        readinessPercent: 100,
        onSaleCount: 2,
        inPantryCount: 3,
        toBuyCount: 0,
      },
      {
        recipeId: recipe2Id,
        title: 'Baked Salmon',
        readinessPercent: 75,
        onSaleCount: 1,
        inPantryCount: 2,
        toBuyCount: 1,
      },
    ],
    dealsAsOf: '2026-11-24T10:00:00Z',
  });

  beforeEach(async () => {
    mockDialogRef = { close: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [MealPlacementDialogComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        {
          provide: MAT_DIALOG_DATA,
          useValue: { date: '2026-11-24', dayName: 'Tuesday', slotName: 'dinner' },
        },
        { provide: MatDialogRef, useValue: mockDialogRef },
        {
          provide: MealsService,
          useValue: {
            getRecipesQuery: vi.fn(() => ({
              data: mockRecipes,
              isLoading: signal(false),
              isError: signal(false),
            })),
            getSuggestionsQuery: vi.fn(() => ({
              data: mockSuggestions,
              isLoading: signal(false),
              isError: signal(false),
            })),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MealPlacementDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('renders the dialog title with dayName and formatted slotName', () => {
    const titleEl = (fixture.nativeElement as HTMLElement).querySelector('.placement-title');
    expect((titleEl?.textContent ?? '').trim()).toBe('Place Meal for Tuesday Dinner');
  });

  it('pre-fills customTitle when a Quick Food MatChipOptionHarness is selected and submits via MatButtonHarness', async () => {
    const leftoversChip = await loader.getHarness(MatChipOptionHarness.with({ text: 'Leftovers' }));
    await leftoversChip.select();
    expect(component.customTitle()).toBe('Leftovers');

    const placeBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Place Quick Food' }));
    await placeBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      kind: 'custom',
      customTitle: 'Leftovers',
    });
  });

  it('submits custom meal title trimmed via MatInputHarness and disables button for whitespace-only input', async () => {
    const titleField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Meal title' }),
    );
    const titleInput = (await titleField.getControl(MatInputHarness))!;
    const placeBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Place Quick Food' }));

    await titleInput.setValue('   ');
    expect(await placeBtn.isDisabled()).toBe(true);

    await titleInput.setValue('  Homemade Tacos  ');
    expect(await placeBtn.isDisabled()).toBe(false);
    await placeBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      kind: 'custom',
      customTitle: 'Homemade Tacos',
    });
  });

  it('filters recipes with debounce on Recipes tab via MatTabGroupHarness, merges readinessPercent badges, and places selected recipe', async () => {
    const tabGroup = await loader.getHarness(MatTabGroupHarness);
    const tabs = await tabGroup.getTabs();
    expect(tabs).toHaveLength(2);
    await tabs[1]!.select();

    vi.useFakeTimers();
    try {
      expect(component.filteredRecipes()).toHaveLength(2);
      expect(component.filteredRecipes()[0]?.readinessPercent).toBe(100);

      component.onSearchChange('salmon');
      vi.advanceTimersByTime(250);
      fixture.detectChanges();

      const filtered = component.filteredRecipes();
      expect(filtered).toHaveLength(1);
      expect(filtered[0]?.title).toBe('Baked Salmon');
      expect(filtered[0]?.readinessPercent).toBe(75);

      const first = filtered[0];
      if (first) {
        component.selectRecipe(first);
      }
      expect(mockDialogRef.close).toHaveBeenCalledWith({
        kind: 'recipe',
        recipeId: recipe2Id,
        recipeTitle: 'Baked Salmon',
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('dismisses modal without result when Dismiss Meal Placement MatButtonHarness is clicked', async () => {
    const dismissBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Dismiss Meal Placement"]' }),
    );
    await dismissBtn.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith(undefined);
  });
});
