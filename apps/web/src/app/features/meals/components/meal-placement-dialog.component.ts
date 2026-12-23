import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import type { MealType } from '@hestia/shared';
import { MealsService } from '../services/meals.service';

export interface MealPlacementData {
  date: string;
  dayName: string;
  slotName: MealType;
}

export type MealPlacementResult =
  | { kind: 'custom'; customTitle: string }
  | { kind: 'recipe'; recipeId: string; recipeTitle: string };

export const QUICK_FOOD_SUGGESTIONS = [
  'Leftovers',
  'Takeout',
  'Freezer Meal',
  'Dining Out',
  'Salad',
  'Sandwich',
  'Pasta',
  'Custom Meal',
] as const;

export interface RecipeOptionView {
  id: string;
  title: string;
  servings: number | null;
  readinessPercent: number | null;
}

@Component({
  selector: 'app-meal-placement-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatProgressBarModule,
    MatTabsModule,
  ],
  template: `
    <div class="placement-container">
      <div class="placement-header">
        <h2 class="placement-title">
          Place Meal for {{ initialData?.dayName ?? 'Day' }} {{ formattedSlotName() }}
        </h2>
        <button
          mat-icon-button
          type="button"
          (click)="dismiss()"
          aria-label="Dismiss Meal Placement"
        >
          <mat-icon svgIcon="close"></mat-icon>
        </button>
      </div>

      <mat-tab-group
        [selectedIndex]="selectedTabIndex()"
        (selectedIndexChange)="selectedTabIndex.set($event)"
        class="placement-tabs"
      >
        <!-- Tab 1: Quick Food (D-02) -->
        <mat-tab label="Quick Food">
          <div class="tab-body">
            <div class="suggestions-scroll">
              <mat-chip-listbox aria-label="Quick food suggestions" class="suggestions-chip-set">
                @for (suggestion of suggestions; track suggestion) {
                  <mat-chip-option
                    [selected]="customTitle() === suggestion"
                    (click)="selectSuggestion(suggestion)"
                  >
                    {{ suggestion }}
                  </mat-chip-option>
                }
              </mat-chip-listbox>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Meal title</mat-label>
              <input
                matInput
                type="text"
                [value]="customTitle()"
                (input)="onCustomTitleInput($event)"
                placeholder="e.g., Leftovers or Tacos"
                maxlength="200"
                aria-label="Custom meal title"
              />
              @if (customTitle()) {
                <button
                  mat-icon-button
                  matSuffix
                  type="button"
                  (click)="customTitle.set('')"
                  aria-label="Clear meal title"
                >
                  <mat-icon svgIcon="close"></mat-icon>
                </button>
              }
            </mat-form-field>

            <div class="primary-action-row">
              <button
                mat-flat-button
                color="primary"
                type="button"
                [disabled]="!customTitle().trim()"
                (click)="submitQuickFood()"
              >
                Place Quick Food
              </button>
            </div>
          </div>
        </mat-tab>

        <!-- Tab 2: Recipes (D-02) -->
        <mat-tab label="Recipes">
          <div class="tab-body">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Search saved recipes</mat-label>
              <mat-icon matPrefix svgIcon="search"></mat-icon>
              <input
                matInput
                type="text"
                [value]="searchInput()"
                (input)="onSearchInput($event)"
                placeholder="Search by recipe name..."
                aria-label="Search saved recipes"
              />
              @if (searchInput()) {
                <button
                  mat-icon-button
                  matSuffix
                  type="button"
                  (click)="clearSearch()"
                  aria-label="Clear recipe search"
                >
                  <mat-icon svgIcon="close"></mat-icon>
                </button>
              }
            </mat-form-field>

            @if (recipesQuery.isLoading()) {
              <mat-progress-bar mode="indeterminate"></mat-progress-bar>
            } @else if (filteredRecipes().length === 0) {
              <p class="empty-recipes-hint">
                No matching recipes found. Try a different search or place a Quick Food item.
              </p>
            } @else {
              <mat-action-list class="recipe-results-list">
                @for (recipe of filteredRecipes(); track recipe.id) {
                  <button
                    mat-list-item
                    type="button"
                    (click)="selectRecipe(recipe)"
                    class="recipe-option-row"
                  >
                    <mat-icon matListItemIcon svgIcon="restaurant"></mat-icon>
                    <span matListItemTitle class="recipe-option-title">{{ recipe.title }}</span>
                    <span matListItemLine class="recipe-option-meta">
                      @if (recipe.servings !== null) {
                        <span>{{ recipe.servings }} servings</span>
                      }
                      @if (recipe.readinessPercent !== null) {
                        <span class="readiness-pill">{{ recipe.readinessPercent }}% Ready</span>
                      }
                    </span>
                  </button>
                }
              </mat-action-list>
            }
          </div>
        </mat-tab>
      </mat-tab-group>

      <div class="placement-footer">
        <button mat-button type="button" (click)="dismiss()">Dismiss Meal Placement</button>
      </div>
    </div>
  `,
  styles: `
    .placement-container {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 85vh;
      overflow-y: auto;
    }

    .placement-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .placement-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .tab-body {
      padding-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .suggestions-scroll {
      overflow-x: auto;
      padding-bottom: 4px;
    }

    .suggestions-chip-set {
      display: flex;
      flex-wrap: nowrap;
    }

    .full-width {
      width: 100%;
    }

    .primary-action-row {
      display: flex;
      justify-content: flex-end;
    }

    .recipe-results-list {
      padding: 0;
      max-height: 300px;
      overflow-y: auto;
    }

    .recipe-option-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .recipe-option-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--mat-sys-on-surface-variant);
    }

    .readiness-pill {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 600;
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
    }

    .empty-recipes-hint {
      margin: 0;
      padding: 16px 0;
      text-align: center;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }

    .placement-footer {
      display: flex;
      justify-content: flex-end;
      padding-top: 8px;
      border-top: 1px solid var(--mat-sys-outline-variant);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MealPlacementDialogComponent implements OnDestroy {
  private readonly mealsService = inject(MealsService);
  private readonly dialogRef = inject(MatDialogRef<MealPlacementDialogComponent>, {
    optional: true,
  });
  private readonly bottomSheetRef = inject(MatBottomSheetRef<MealPlacementDialogComponent>, {
    optional: true,
  });
  private readonly dialogData = inject<MealPlacementData>(MAT_DIALOG_DATA, { optional: true });
  private readonly sheetData = inject<MealPlacementData>(MAT_BOTTOM_SHEET_DATA, {
    optional: true,
  });

  readonly initialData = this.dialogData ?? this.sheetData;
  readonly suggestions = QUICK_FOOD_SUGGESTIONS;

  readonly selectedTabIndex = signal(0);
  readonly customTitle = signal('');
  readonly searchInput = signal('');
  readonly debouncedQuery = signal('');

  readonly recipesQuery = this.mealsService.getRecipesQuery(1);
  readonly suggestionsQuery = this.mealsService.getSuggestionsQuery();

  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  readonly formattedSlotName = computed(() => {
    const slot = this.initialData?.slotName ?? 'dinner';
    return slot.charAt(0).toUpperCase() + slot.slice(1);
  });

  readonly filteredRecipes = computed<RecipeOptionView[]>(() => {
    const recipes = this.recipesQuery.data()?.recipes ?? [];
    const readinessMap = new Map<string, number>();
    for (const s of this.suggestionsQuery.data()?.recipes ?? []) {
      readinessMap.set(s.recipeId, s.readinessPercent);
    }

    const q = this.debouncedQuery().trim().toLowerCase();
    return recipes
      .filter((r) => !q || r.title.toLowerCase().includes(q))
      .map((r) => ({
        id: r.id,
        title: r.title,
        servings: r.servings,
        readinessPercent: readinessMap.get(r.id) ?? null,
      }));
  });

  onCustomTitleInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.customTitle.set(target?.value ?? '');
  }

  selectSuggestion(suggestion: string): void {
    this.customTitle.set(suggestion);
  }

  submitQuickFood(): void {
    const trimmed = this.customTitle().trim();
    if (!trimmed) return;
    this.close({ kind: 'custom', customTitle: trimmed });
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.onSearchChange(target?.value ?? '');
  }

  onSearchChange(value: string): void {
    this.searchInput.set(value);
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      this.debouncedQuery.set(value);
      this.debounceTimer = null;
    }, 250);
  }

  clearSearch(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    this.searchInput.set('');
    this.debouncedQuery.set('');
  }

  selectRecipe(recipe: RecipeOptionView): void {
    this.close({
      kind: 'recipe',
      recipeId: recipe.id,
      recipeTitle: recipe.title,
    });
  }

  dismiss(): void {
    this.close(undefined);
  }

  ngOnDestroy(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
    }
  }

  private close(result?: MealPlacementResult): void {
    if (this.dialogRef) {
      this.dialogRef.close(result);
    } else if (this.bottomSheetRef) {
      this.bottomSheetRef.dismiss(result);
    }
  }
}
