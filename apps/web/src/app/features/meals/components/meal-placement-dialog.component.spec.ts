import { describe, expect, it, beforeEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MealPlacementDialogComponent } from './meal-placement-dialog.component';
import { MealsService } from '../services/meals.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { RecipeListResponse, SuggestionsResponse } from '@hestia/shared';

describe('MealPlacementDialogComponent', () => {
  let fixture: ComponentFixture<MealPlacementDialogComponent>;
  let component: MealPlacementDialogComponent;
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
  });

  it('renders the dialog title with dayName and formatted slotName', () => {
    const titleEl = (fixture.nativeElement as HTMLElement).querySelector('.placement-title');
    expect((titleEl?.textContent ?? '').trim()).toBe('Place Meal for Tuesday Dinner');
  });

  it('pre-fills customTitle when a Quick Food suggestion chip is selected and submits', () => {
    component.selectSuggestion('Leftovers');
    fixture.detectChanges();
    expect(component.customTitle()).toBe('Leftovers');

    component.submitQuickFood();
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      kind: 'custom',
      customTitle: 'Leftovers',
    });
  });

  it('submits custom meal title trimmed and ignores whitespace-only input', () => {
    component.customTitle.set('   ');
    component.submitQuickFood();
    expect(mockDialogRef.close).not.toHaveBeenCalled();

    component.customTitle.set('  Homemade Tacos  ');
    component.submitQuickFood();
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      kind: 'custom',
      customTitle: 'Homemade Tacos',
    });
  });

  it('filters recipes with debounce, merges readinessPercent badges, and places selected recipe', () => {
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

  it('dismisses modal without result when Dismiss Meal Placement is clicked', () => {
    component.dismiss();
    expect(mockDialogRef.close).toHaveBeenCalledWith(undefined);
  });
});
