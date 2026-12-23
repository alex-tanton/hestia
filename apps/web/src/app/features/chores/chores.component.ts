import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { COMPACT_BREAKPOINT } from '../../shell/shell.component';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { ChoresService, type ChoreView } from './services/chores.service';
import { ChoreListRowComponent } from './components/chore-list-row.component';
import { openChoreFormDialog } from './components/chore-form-dialog.component';
import { ErrandsListComponent } from './components/errands-list.component';

interface Unsubscribable {
  unsubscribe(): void;
}

@Component({
  selector: 'app-chores',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressBarModule,
    MatTabsModule,
    ChoreListRowComponent,
    ErrandsListComponent,
  ],
  template: `
    <div class="chores-view">
      <div class="chores-canvas">
        <header class="chores-header">
          <h2 class="chores-title">Household Chores</h2>
          <button mat-flat-button color="primary" type="button" (click)="openAddChore()">
            <mat-icon svgIcon="add"></mat-icon>
            Add Chore
          </button>
        </header>

        @if (choresQuery.isLoading()) {
          <mat-progress-bar mode="indeterminate" aria-label="Loading chores"></mat-progress-bar>
        }

        <mat-tab-group
          class="chores-tab-group"
          [selectedIndex]="selectedTabIndex()"
          (selectedIndexChange)="onTabChange($event)"
          animationDuration="0ms"
        >
          <mat-tab label="Recurring Chores">
            <div class="chores-tab-panel" id="chores-panel">
              @if (overdueChores().length > 0) {
                <section class="chore-section overdue-section" aria-label="Overdue chores">
                  <div class="section-header">
                    <h2 class="section-title">Overdue</h2>
                    <span class="overdue-badge">OVERDUE</span>
                  </div>
                  <div class="chore-rows">
                    @for (chore of overdueChores(); track chore.id) {
                      <app-chore-list-row
                        [chore]="chore"
                        [disabled]="choresService.isCompleting(chore.id)"
                        (completeToggled)="onCompleteChore($event)"
                        (editChore)="openEditChore($event)"
                        (deleteChore)="onDeleteChore($event)"
                      ></app-chore-list-row>
                    }
                  </div>
                </section>
              }

              @if (overdueChores().length === 0 && todayChores().length === 0) {
                <mat-card class="celebration-banner" appearance="outlined">
                  <mat-card-content class="celebration-content">
                    <mat-icon svgIcon="check_circle" class="celebration-icon"></mat-icon>
                    <div class="celebration-text">
                      <h2 class="celebration-title">All chores completed for today</h2>
                      <p class="celebration-subtitle">Nothing overdue or scheduled for today.</p>
                    </div>
                  </mat-card-content>
                </mat-card>
              }

              @if (todayChores().length > 0) {
                <section class="chore-section" aria-label="Today chores">
                  <h2 class="section-title">Today</h2>
                  <div class="chore-rows">
                    @for (chore of todayChores(); track chore.id) {
                      <app-chore-list-row
                        [chore]="chore"
                        [isToday]="true"
                        [disabled]="choresService.isCompleting(chore.id)"
                        (completeToggled)="onCompleteChore($event)"
                        (editChore)="openEditChore($event)"
                        (deleteChore)="onDeleteChore($event)"
                      ></app-chore-list-row>
                    }
                  </div>
                </section>
              }

              @if (thisWeekChores().length > 0) {
                <section class="chore-section" aria-label="This week chores">
                  <h2 class="section-title">This Week</h2>
                  <div class="chore-rows">
                    @for (chore of thisWeekChores(); track chore.id) {
                      <app-chore-list-row
                        [chore]="chore"
                        [disabled]="choresService.isCompleting(chore.id)"
                        (completeToggled)="onCompleteChore($event)"
                        (editChore)="openEditChore($event)"
                        (deleteChore)="onDeleteChore($event)"
                      ></app-chore-list-row>
                    }
                  </div>
                </section>
              }

              @if (laterChores().length > 0) {
                <section class="chore-section" aria-label="Later chores">
                  <h2 class="section-title">Later</h2>
                  <div class="chore-rows">
                    @for (chore of laterChores(); track chore.id) {
                      <app-chore-list-row
                        [chore]="chore"
                        [disabled]="choresService.isCompleting(chore.id)"
                        (completeToggled)="onCompleteChore($event)"
                        (editChore)="openEditChore($event)"
                        (deleteChore)="onDeleteChore($event)"
                      ></app-chore-list-row>
                    }
                  </div>
                </section>
              }

              @if (completedChores().length > 0) {
                <mat-expansion-panel class="completed-panel" [expanded]="false">
                  <mat-expansion-panel-header>
                    <mat-panel-title class="completed-panel-title">
                      {{ completedHeaderLabel() }}
                    </mat-panel-title>
                  </mat-expansion-panel-header>

                  <div class="chore-rows">
                    @for (chore of completedChores(); track chore.id) {
                      <app-chore-list-row
                        [chore]="chore"
                        (editChore)="openEditChore($event)"
                        (deleteChore)="onDeleteChore($event)"
                      ></app-chore-list-row>
                    }
                  </div>
                </mat-expansion-panel>
              }
            </div>
          </mat-tab>

          <mat-tab label="Errands">
            <div class="chores-tab-panel" id="errands-panel">
              <app-errands-list></app-errands-list>
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>
    </div>
  `,
  styles: `
    .chores-view {
      display: flex;
      justify-content: center;
      padding: 16px;
    }

    @media (min-width: 600px) {
      .chores-view {
        padding: 24px;
      }
    }

    .chores-canvas {
      width: 100%;
      max-width: 1200px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .chores-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .chores-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .chores-tab-panel {
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding-top: 16px;
    }

    .chore-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .overdue-section {
      padding: 16px;
      border-radius: 16px;
      background-color: var(--mat-sys-error-container, #ffdad6);
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .section-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .overdue-section .section-title {
      color: var(--mat-sys-on-error-container, #410002);
    }

    .overdue-badge {
      font-size: 12px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 9999px;
      background-color: var(--mat-sys-error, #ba1a1a);
      color: var(--mat-sys-on-error, #ffffff);
    }

    .chore-rows {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .celebration-banner {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border-color: var(--mat-sys-outline-variant, #d7c2bb);
    }

    .celebration-content {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
    }

    .celebration-icon {
      width: 32px;
      height: 32px;
      color: var(--mat-sys-primary, #8e4c32);
      flex-shrink: 0;
    }

    .celebration-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .celebration-subtitle {
      margin: 4px 0 0;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant, #52433e);
    }

    .completed-panel {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      border-radius: 12px;
      box-shadow: none;
    }

    .completed-panel-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--mat-sys-on-surface, #231a17);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChoresComponent implements OnInit, OnDestroy {
  readonly choresService = inject(ChoresService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly snackbar = inject(SnackbarService);

  readonly choresQuery = this.choresService.getChoresQuery();
  readonly overdueChores = this.choresService.overdueChores;
  readonly todayChores = this.choresService.todayChores;
  readonly thisWeekChores = this.choresService.thisWeekChores;
  readonly laterChores = this.choresService.laterChores;
  readonly completedChores = this.choresService.completedChores;

  readonly selectedTabIndex = signal<number>(0);
  readonly completedHeaderLabel = computed(
    () => `Completed (${String(this.completedChores().length)})`,
  );

  private querySub?: Unsubscribable;

  ngOnInit(): void {
    this.querySub = this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab');
      this.selectedTabIndex.set(tab === 'errands' ? 1 : 0);
    });
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }

  onTabChange(index: number): void {
    this.selectedTabIndex.set(index);
    const tabParam = index === 1 ? 'errands' : 'chores';
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: tabParam },
      queryParamsHandling: 'merge',
    });
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }

  openAddChore(): void {
    const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    openChoreFormDialog(this.dialog, isMobile, {
      members: this.choresService.members(),
    });
  }

  openEditChore(chore: ChoreView): void {
    const isMobile = this.breakpointObserver.isMatched(COMPACT_BREAKPOINT);
    openChoreFormDialog(this.dialog, isMobile, {
      chore,
      members: this.choresService.members(),
    });
  }

  async onCompleteChore(chore: ChoreView): Promise<void> {
    try {
      await this.choresService.completeChore(chore);
    } catch {
      this.snackbar.show('Failed to complete chore.');
    }
  }

  async onDeleteChore(chore: ChoreView): Promise<void> {
    try {
      await this.choresService.deleteChore(chore.id);
    } catch {
      this.snackbar.show('Failed to delete chore.');
    }
  }
}
