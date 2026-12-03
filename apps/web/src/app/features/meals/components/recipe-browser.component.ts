import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import type { Recipe } from '@hestia/shared';
import { MealsService } from '../services/meals.service';
import { MealModalService } from '../services/meal-modal.service';
import { ListsService } from '../../lists/services/lists.service';

export type RecipeFilterMode = 'all' | 'ready' | 'quick';

export interface RecipeCardView {
  recipe: Recipe;
  readinessPercent: number | null;
}

@Component({
  selector: 'app-recipe-browser',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
  ],
  template: `
    <div class="recipe-browser">
      <!-- Controls Row (D-03, UI-SPEC) -->
      <div class="controls-row">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search saved recipes...</mat-label>
          <mat-icon matPrefix svgIcon="search"></mat-icon>
          <input
            matInput
            type="text"
            [value]="searchQuery()"
            (input)="onSearchInput($event)"
            aria-label="Search saved recipes"
          />
          @if (searchQuery()) {
            <button
              mat-icon-button
              matSuffix
              type="button"
              (click)="searchQuery.set('')"
              aria-label="Clear recipe search"
            >
              <mat-icon svgIcon="close"></mat-icon>
            </button>
          }
        </mat-form-field>

        <mat-chip-set aria-label="Recipe filters" class="filter-chips">
          <mat-chip-option [selected]="filterMode() === 'all'" (click)="filterMode.set('all')">
            All
          </mat-chip-option>
          <mat-chip-option [selected]="filterMode() === 'ready'" (click)="filterMode.set('ready')">
            Ready to cook
          </mat-chip-option>
          <mat-chip-option [selected]="filterMode() === 'quick'" (click)="filterMode.set('quick')">
            Quick (&lt;30m)
          </mat-chip-option>
        </mat-chip-set>

        <button
          mat-flat-button
          color="primary"
          type="button"
          class="new-recipe-btn"
          (click)="createRecipeRequested.emit()"
        >
          <mat-icon svgIcon="add"></mat-icon>
          <span>+ New Recipe</span>
        </button>
      </div>

      @if (recipesQuery.isLoading()) {
        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      } @else if (filteredRecipes().length === 0) {
        <mat-card class="empty-surface-card" appearance="outlined">
          <mat-icon svgIcon="restaurant" class="empty-icon"></mat-icon>
          <h2 class="empty-headline">No matching recipes found</h2>
          <p class="empty-copy">
            Try clearing your search or filter selection to browse all saved household recipes.
          </p>
        </mat-card>
      } @else {
        <div class="recipe-grid">
          @for (item of filteredRecipes(); track item.recipe.id) {
            <mat-card class="recipe-card" appearance="outlined">
              <div class="recipe-card-body">
                <div class="recipe-thumbnail" aria-hidden="true">
                  <mat-icon svgIcon="restaurant" class="thumbnail-icon"></mat-icon>
                </div>
                <div class="recipe-info">
                  <h3 class="recipe-title">{{ item.recipe.title }}</h3>
                  <div class="recipe-meta">
                    @if (item.recipe.servings !== null) {
                      <span>{{ item.recipe.servings }} servings</span>
                    }
                    @if (item.readinessPercent !== null) {
                      <span class="readiness-badge">{{ item.readinessPercent }}% Ready</span>
                    }
                  </div>
                </div>
              </div>

              <mat-card-actions class="recipe-actions">
                <button mat-button type="button" (click)="addToPlanRequested.emit(item.recipe)">
                  Add to Plan
                </button>
                <button mat-stroked-button type="button" (click)="onAddRecipeToList(item.recipe)">
                  <mat-icon svgIcon="shopping_cart"></mat-icon>
                  <span>Add to List</span>
                </button>
              </mat-card-actions>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .recipe-browser {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 16px 0;
    }

    .controls-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
    }

    .search-field {
      flex: 1 1 260px;
    }

    .filter-chips {
      display: flex;
      flex-wrap: wrap;
    }

    .new-recipe-btn {
      white-space: nowrap;
    }

    .recipe-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .recipe-card {
      background: var(--mat-sys-surface-container-low);
      border-color: var(--mat-sys-outline-variant);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .recipe-card-body {
      display: flex;
      gap: 16px;
      padding: 16px 16px 8px;
      align-items: flex-start;
    }

    .recipe-thumbnail {
      width: 72px;
      height: 72px;
      flex-shrink: 0;
      border-radius: 12px;
      background: var(--mat-sys-surface-container);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--mat-sys-on-surface-variant);
    }

    .thumbnail-icon {
      width: 32px;
      height: 32px;
    }

    .recipe-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
      flex: 1;
    }

    .recipe-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--mat-sys-on-surface);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .recipe-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }

    .readiness-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 600;
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
    }

    .recipe-actions {
      display: flex;
      justify-content: space-between;
      padding: 8px 16px 16px;
    }

    .empty-surface-card {
      background: var(--mat-sys-surface-container-low);
      border-color: var(--mat-sys-outline-variant);
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 12px;
    }

    .empty-icon {
      width: 48px;
      height: 48px;
      color: var(--mat-sys-on-surface-variant);
    }

    .empty-headline {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .empty-copy {
      margin: 0;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
      max-width: 400px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeBrowserComponent {
  private readonly mealsService = inject(MealsService);
  private readonly mealModal = inject(MealModalService);
  private readonly listsService = inject(ListsService);

  readonly searchQuery = signal('');
  readonly filterMode = signal<RecipeFilterMode>('all');

  readonly addToPlanRequested = output<Recipe>();
  readonly createRecipeRequested = output();

  readonly recipesQuery = this.mealsService.getRecipesQuery(1);
  readonly suggestionsQuery = this.mealsService.getSuggestionsQuery();
  readonly listsQuery = this.listsService.getListsQuery(false);
  private readonly exportRecipeMutation = this.mealsService.exportRecipeToListMutation();

  readonly filteredRecipes = computed<RecipeCardView[]>(() => {
    const recipes = this.recipesQuery.data()?.recipes ?? [];
    const readinessMap = new Map<string, number>();
    for (const s of this.suggestionsQuery.data()?.recipes ?? []) {
      readinessMap.set(s.recipeId, s.readinessPercent);
    }

    const q = this.searchQuery().trim().toLowerCase();
    const mode = this.filterMode();

    return recipes
      .map((recipe) => ({
        recipe,
        readinessPercent: readinessMap.get(recipe.id) ?? null,
      }))
      .filter(({ recipe, readinessPercent }) => {
        if (q && !recipe.title.toLowerCase().includes(q)) {
          return false;
        }
        if (mode === 'ready' && (readinessPercent ?? 0) < 75) {
          return false;
        }
        if (mode === 'quick' && recipe.servings !== null && recipe.servings > 4) {
          return false;
        }
        return true;
      });
  });

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.searchQuery.set(target?.value ?? '');
  }

  onAddRecipeToList(recipe: Recipe): void {
    const activeLists = this.listsQuery.data() ?? [];
    if (activeLists.length === 0) return;

    if (activeLists.length === 1) {
      const onlyList = activeLists[0];
      if (onlyList) {
        void this.exportRecipeMutation.mutateAsync({ recipeId: recipe.id, listId: onlyList.id });
      }
      return;
    }

    this.mealModal
      .openListPicker({
        title: `Add "${recipe.title}" to List`,
        lists: activeLists.map((l) => ({ id: l.id, name: l.name })),
      })
      .subscribe((selectedListId) => {
        if (selectedListId) {
          void this.exportRecipeMutation.mutateAsync({
            recipeId: recipe.id,
            listId: selectedListId,
          });
        }
      });
  }
}
