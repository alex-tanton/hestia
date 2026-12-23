import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import type { MealPlanEntry, MealType } from '@hestia/shared';
import {
  MealsService,
  getNextWeek,
  getPreviousWeek,
  getWeekDays,
  getWeekSunday,
  type WeekDayInfo,
} from '../services/meals.service';
import { MealModalService } from '../services/meal-modal.service';
import { ListsService } from '../../lists/services/lists.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';

export const EXPANDED_BREAKPOINT = '(min-width: 840px)';

export const MEAL_SLOTS: readonly { type: MealType; label: string }[] = [
  { type: 'breakfast', label: 'Breakfast' },
  { type: 'lunch', label: 'Lunch' },
  { type: 'dinner', label: 'Dinner' },
];

interface Unsubscribable {
  unsubscribe(): void;
}

@Component({
  selector: 'app-meal-planner-board',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatCardModule, MatChipsModule, MatIconModule],
  template: `
    <div class="planner-container">
      <!-- Planner Controls Bar (D-04, UI-SPEC) -->
      <div class="planner-controls-bar">
        <div class="week-nav-group">
          <button mat-icon-button type="button" (click)="previousWeek()" aria-label="Previous week">
            <mat-icon svgIcon="chevron_left"></mat-icon>
          </button>
          <span class="week-range-label">{{ weekRangeLabel() }}</span>
          <button mat-icon-button type="button" (click)="nextWeek()" aria-label="Next week">
            <mat-icon svgIcon="chevron_right"></mat-icon>
          </button>
        </div>

        <button
          mat-flat-button
          color="primary"
          type="button"
          class="add-week-btn"
          [disabled]="entries().length === 0"
          (click)="onAddWeekToList()"
        >
          <mat-icon svgIcon="shopping_cart"></mat-icon>
          <span>Add Week to List</span>
        </button>
      </div>

      <!-- Loading Skeleton State (UI-SPEC) -->
      @if (mealPlanQuery.isLoading()) {
        <div class="skeleton-grid" aria-label="Loading meal plan">
          @for (day of weekDays(); track day.date) {
            <mat-card class="day-card skeleton-card" appearance="outlined">
              <div class="skeleton-line skeleton-title"></div>
              @for (slot of slots; track slot.type) {
                <div class="skeleton-slot-row"></div>
              }
            </mat-card>
          }
        </div>
      } @else {
        <!-- Empty Week Guidance Card (UI-SPEC) -->
        @if (entries().length === 0) {
          <mat-card class="empty-week-card" appearance="outlined">
            <mat-icon svgIcon="restaurant" class="empty-icon"></mat-icon>
            <h2 class="empty-headline">No meals planned this week</h2>
            <p class="empty-copy">
              Tap any "+ Add meal..." slot below to schedule quick meals or saved household recipes.
            </p>
          </mat-card>
        }

        <!-- Mobile Sticky Day-Jump Chips (<840px, D-01) -->
        @if (!isDesktop()) {
          <div class="day-jump-bar">
            <mat-chip-listbox aria-label="Jump to day" class="day-jump-chips">
              @for (day of weekDays(); track day.date) {
                <mat-chip-option
                  [selected]="selectedDayDate() === day.date"
                  (click)="jumpToDay(day.date)"
                >
                  {{ day.shortDayName }}
                </mat-chip-option>
              }
            </mat-chip-listbox>
          </div>
        }

        <!-- 7-Day Responsive Board (>=840px) or Agenda (<840px) -->
        <div [class.board-grid]="isDesktop()" [class.agenda-list]="!isDesktop()">
          @for (day of weekDays(); track day.date) {
            <mat-card [id]="'day-card-' + day.date" class="day-card" appearance="outlined">
              <div class="day-card-header">
                <h2 class="day-heading">{{ day.dayName }}, {{ day.formattedDate }}</h2>
              </div>

              <div class="day-slots">
                @for (slot of slots; track slot.type) {
                  <div class="slot-section">
                    <span class="slot-label">{{ slot.label | uppercase }}</span>

                    @if (getSlotEntry(day.date, slot.type); as entry) {
                      <div class="populated-slot">
                        <div class="slot-main">
                          <span class="meal-title">{{ getEntryTitle(entry) }}</span>
                          @if (entry.readinessPercent !== null) {
                            <span class="readiness-chip">{{ entry.readinessPercent }}% Ready</span>
                          }
                        </div>
                        <div class="slot-actions">
                          <button
                            mat-icon-button
                            type="button"
                            (click)="onAddEntryToList(entry)"
                            [attr.aria-label]="
                              'Add ' + getEntryTitle(entry) + ' ingredients to shopping list'
                            "
                          >
                            <mat-icon svgIcon="shopping_cart"></mat-icon>
                          </button>
                          <button
                            mat-icon-button
                            type="button"
                            (click)="onRemoveEntry(entry)"
                            [attr.aria-label]="'Remove ' + getEntryTitle(entry)"
                          >
                            <mat-icon svgIcon="close"></mat-icon>
                          </button>
                        </div>
                      </div>
                    } @else {
                      <button
                        type="button"
                        class="empty-slot-btn"
                        (click)="onOpenPlacement(day, slot.type)"
                        [attr.aria-label]="'Add ' + slot.label + ' for ' + day.dayName"
                      >
                        <span class="empty-slot-prompt">Add meal...</span>
                        <mat-icon svgIcon="add" class="empty-slot-icon"></mat-icon>
                      </button>
                    }
                  </div>
                }
              </div>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .planner-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 16px 0;
      max-width: 1200px;
      margin: 0 auto;
    }

    .planner-controls-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .week-nav-group {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .week-range-label {
      font-size: 16px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
      min-width: 160px;
      text-align: center;
    }

    .day-jump-bar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: var(--mat-sys-surface);
      padding: 8px 0;
      overflow-x: auto;
    }

    .day-jump-chips {
      display: flex;
      flex-wrap: nowrap;
    }

    .agenda-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .board-grid,
    .skeleton-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 12px;
      align-items: start;
    }

    @media (max-width: 839.98px) {
      .skeleton-grid {
        grid-template-columns: 1fr;
      }
    }

    .day-card {
      background: var(--mat-sys-surface-container-low);
      border-color: var(--mat-sys-outline-variant);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .day-card-header {
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      padding-bottom: 8px;
    }

    .day-heading {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .day-slots {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .slot-section {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .slot-label {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: var(--mat-sys-on-surface-variant);
    }

    .populated-slot {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 4px;
      padding: 8px;
      border-radius: 12px;
      background: var(--mat-sys-surface-container);
    }

    .slot-main {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
      flex: 1;
    }

    .meal-title {
      font-size: 16px;
      font-weight: 400;
      line-height: 1.4;
      color: var(--mat-sys-on-surface);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      overflow-wrap: anywhere;
    }

    .readiness-chip {
      align-self: flex-start;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
    }

    .slot-actions {
      display: flex;
      align-items: center;
      flex-shrink: 0;
    }

    .empty-slot-btn {
      width: 100%;
      min-height: 44px;
      padding: 8px;
      border: 1px dashed var(--mat-sys-outline-variant);
      border-radius: 12px;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      color: var(--mat-sys-on-surface-variant);
      font-family: inherit;
    }

    .empty-slot-btn:hover {
      background: var(--mat-sys-surface-container);
    }

    .empty-slot-prompt {
      font-size: 14px;
      font-style: italic;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .empty-slot-icon {
      width: 18px;
      height: 18px;
    }

    .empty-week-card {
      background: var(--mat-sys-surface-container-low);
      border-color: var(--mat-sys-outline-variant);
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 8px;
    }

    .empty-icon {
      width: 40px;
      height: 40px;
      color: var(--mat-sys-on-surface-variant);
    }

    .empty-headline {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface);
    }

    .empty-copy {
      margin: 0;
      font-size: 16px;
      color: var(--mat-sys-on-surface-variant);
      max-width: 460px;
    }

    .skeleton-card {
      gap: 10px;
    }

    .skeleton-line,
    .skeleton-slot-row {
      border-radius: 8px;
      background: var(--mat-sys-surface-container-highest);
      animation: pulse 1.4s ease-in-out infinite;
    }

    .skeleton-title {
      height: 24px;
      width: 75%;
    }

    .skeleton-slot-row {
      height: 44px;
      width: 100%;
    }

    @keyframes pulse {
      0%,
      100% {
        opacity: 0.6;
      }
      50% {
        opacity: 1;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MealPlannerBoardComponent implements OnInit, OnDestroy {
  private readonly mealsService = inject(MealsService);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly mealModal = inject(MealModalService);
  private readonly listsService = inject(ListsService);
  private readonly snackbar = inject(SnackbarService);

  readonly slots = MEAL_SLOTS;
  readonly weekSunday = signal(getWeekSunday());
  readonly isDesktop = signal(this.breakpointObserver.isMatched(EXPANDED_BREAKPOINT));
  readonly selectedDayDate = signal<string>(this.weekSunday());

  readonly weekDays = computed(() => getWeekDays(this.weekSunday()));
  readonly weekRangeLabel = computed(() => {
    const days = this.weekDays();
    const first = days[0]?.formattedDate ?? '';
    const last = days[6]?.formattedDate ?? '';
    return `Week of ${first} – ${last}`;
  });

  readonly mealPlanQuery = this.mealsService.getMealPlanQuery(this.weekSunday);
  readonly listsQuery = this.listsService.getListsQuery(false);
  readonly entries = computed(() => this.mealPlanQuery.data()?.entries ?? []);

  private readonly placeMealMutation = this.mealsService.placeMealMutation();
  private readonly removeMealMutation = this.mealsService.removeMealMutation();
  private readonly exportWeekMutation = this.mealsService.exportWeekToListMutation();
  private readonly exportEntryMutation = this.mealsService.exportEntryToListMutation();

  private bpSub?: Unsubscribable;

  ngOnInit(): void {
    this.bpSub = this.breakpointObserver.observe([EXPANDED_BREAKPOINT]).subscribe((state) => {
      this.isDesktop.set(state.matches);
    });
  }

  ngOnDestroy(): void {
    this.bpSub?.unsubscribe();
  }

  previousWeek(): void {
    const prev = getPreviousWeek(this.weekSunday());
    this.weekSunday.set(prev);
    this.selectedDayDate.set(prev);
  }

  nextWeek(): void {
    const next = getNextWeek(this.weekSunday());
    this.weekSunday.set(next);
    this.selectedDayDate.set(next);
  }

  jumpToDay(date: string): void {
    this.selectedDayDate.set(date);
    if (typeof document !== 'undefined') {
      document.getElementById(`day-card-${date}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }

  getSlotEntry(date: string, slotType: MealType): MealPlanEntry | undefined {
    return this.entries().find((e) => e.plannedDate === date && e.mealType === slotType);
  }

  getEntryTitle(entry: MealPlanEntry): string {
    return entry.recipeTitle ?? entry.customTitle ?? 'Planned Meal';
  }

  onOpenPlacement(day: WeekDayInfo, slotName: MealType): void {
    this.mealModal
      .openMealPlacement({
        date: day.date,
        dayName: day.dayName,
        slotName,
      })
      .subscribe((result) => {
        if (!result) return;
        if (result.kind === 'custom') {
          void this.placeMealMutation.mutateAsync({
            customTitle: result.customTitle,
            plannedDate: day.date,
            mealType: slotName,
          });
        } else {
          void this.placeMealMutation.mutateAsync({
            recipeId: result.recipeId,
            plannedDate: day.date,
            mealType: slotName,
          });
        }
      });
  }

  onRemoveEntry(entry: MealPlanEntry): void {
    void this.removeMealMutation.mutateAsync({
      entryId: entry.id,
      weekSunday: this.weekSunday(),
    });
  }

  onAddWeekToList(): void {
    this.resolveTargetListId('Export Week Ingredients to List', (listId) => {
      void this.exportWeekMutation.mutateAsync({
        week: this.weekSunday(),
        listId,
      });
    });
  }

  onAddEntryToList(entry: MealPlanEntry): void {
    this.resolveTargetListId(`Add "${this.getEntryTitle(entry)}" to List`, (listId) => {
      void this.exportEntryMutation.mutateAsync({
        entryId: entry.id,
        listId,
      });
    });
  }

  private resolveTargetListId(title: string, onSelected: (listId: string) => void): void {
    const activeLists = this.listsQuery.data() ?? [];
    if (activeLists.length === 0) {
      if (!this.listsQuery.isLoading()) {
        this.snackbar.show('Create a shopping list first to export ingredients.');
      }
      return;
    }

    if (activeLists.length === 1) {
      const onlyList = activeLists[0];
      if (onlyList) {
        onSelected(onlyList.id);
      }
      return;
    }

    this.mealModal
      .openListPicker({
        title,
        lists: activeLists.map((l) => ({ id: l.id, name: l.name })),
      })
      .subscribe((selectedListId) => {
        if (selectedListId) {
          onSelected(selectedListId);
        }
      });
  }
}
