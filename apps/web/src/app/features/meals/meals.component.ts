import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import type { Recipe } from '@hestia/shared';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { MealPlannerBoardComponent } from './components/meal-planner-board.component';
import { RecipeBrowserComponent } from './components/recipe-browser.component';

interface Unsubscribable {
  unsubscribe(): void;
}

@Component({
  selector: 'app-meals',
  standalone: true,
  imports: [CommonModule, MatTabsModule, MealPlannerBoardComponent, RecipeBrowserComponent],
  template: `
    <div class="meals-hub-container">
      <mat-tab-group
        [selectedIndex]="selectedTabIndex()"
        (selectedIndexChange)="onTabChange($event)"
        class="meals-primary-tabs"
      >
        <mat-tab label="Planner">
          <app-meal-planner-board></app-meal-planner-board>
        </mat-tab>
        <mat-tab label="Recipes">
          <app-recipe-browser (addToPlanRequested)="onAddRecipeToPlan($event)"></app-recipe-browser>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: `
    .meals-hub-container {
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 16px;
      box-sizing: border-box;
    }

    @media (min-width: 840px) {
      .meals-hub-container {
        padding: 0 24px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MealsComponent implements OnInit, OnDestroy {
  readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly snackbar = inject(SnackbarService);
  readonly selectedTabIndex = signal(0);

  private querySub?: Unsubscribable;

  ngOnInit(): void {
    this.querySub = this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab');
      this.selectedTabIndex.set(tab === 'recipes' ? 1 : 0);
    });
  }

  onTabChange(index: number): void {
    this.selectedTabIndex.set(index);
    const tabParam = index === 1 ? 'recipes' : 'planner';
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: tabParam },
      queryParamsHandling: 'merge',
    });
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }

  onAddRecipeToPlan(recipe: Recipe): void {
    this.onTabChange(0);
    this.snackbar.show(`Select a meal slot on the planner to add "${recipe.title}".`);
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }
}
