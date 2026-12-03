import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import type { RecurrenceUnit } from '@hestia/shared';
import type { ChoreView } from '../services/chores.service';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function formatCalendarDateShort(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  const monthIdx = (parts[1] ?? 1) - 1;
  const day = parts[2] ?? 1;
  return `${MONTH_NAMES[monthIdx] ?? 'Jan'} ${String(day)}`;
}

function formatRecurrenceLabel(unit: RecurrenceUnit, interval: number): string {
  if (unit === 'day' && interval === 1) return 'Daily';
  if (unit === 'week' && interval === 1) return 'Weekly';
  if (unit === 'week' && interval === 2) return 'Bi-weekly';
  if (unit === 'month' && interval === 1) return 'Monthly';
  if (unit === 'year' && interval === 1) return 'Annual';
  return `Every ${String(interval)} ${unit}s`;
}

@Component({
  selector: 'app-chore-list-row',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCheckboxModule,
    MatChipsModule,
    MatIconModule,
    MatMenuModule,
  ],
  template: `
    @if (choreData(); as item) {
      <div class="chore-row" [class.chore-completed]="item.isCompleted">
        <mat-checkbox
          [checked]="item.isCompleted"
          [disabled]="isDisabled() || item.isCompleted"
          [attr.aria-label]="checkboxAriaLabel()"
          (change)="onToggled()"
        ></mat-checkbox>

        <div class="chore-content">
          <div class="chore-title-line">
            <span class="chore-title" [class.text-strikethrough]="item.isCompleted">
              {{ item.name }}
            </span>
            <span class="recurrence-pill">{{ recurrenceLabel() }}</span>
          </div>

          <div class="chore-metadata">
            <mat-chip class="assignee-chip">
              <mat-icon svgIcon="person" class="chip-icon"></mat-icon>
              {{ item.currentAssigneeName }}
            </mat-chip>

            @if (item.nextAssigneeName) {
              <span class="next-up">Next: {{ item.nextAssigneeName }}</span>
            }

            @if (item.isCompleted && completedAtLabel()) {
              <span class="completed-timestamp">{{ completedAtLabel() }}</span>
            }
          </div>
        </div>

        <div class="chore-right">
          @if (!item.isCompleted) {
            <span class="due-date-label" [class.overdue-text]="item.isOverdue">
              {{ dueDateLabel() }}
            </span>
          }

          <button
            mat-icon-button
            type="button"
            [matMenuTriggerFor]="menu"
            [attr.aria-label]="'More actions for ' + item.name"
          >
            <mat-icon svgIcon="more_vert"></mat-icon>
          </button>

          <mat-menu #menu="matMenu">
            <button mat-menu-item type="button" (click)="editChore.emit(item)">
              <mat-icon svgIcon="edit"></mat-icon>
              <span>Edit</span>
            </button>
            <button mat-menu-item type="button" (click)="deleteChore.emit(item)">
              <mat-icon svgIcon="delete"></mat-icon>
              <span>Delete</span>
            </button>
          </mat-menu>
        </div>
      </div>
    }
  `,
  styles: `
    .chore-row {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 56px;
      padding: 8px 12px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .chore-row.chore-completed {
      opacity: 0.7;
    }

    .chore-content {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .chore-title-line {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .chore-title {
      font-size: 16px;
      font-weight: 400;
      line-height: 1.5;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .text-strikethrough {
      text-decoration: line-through;
      opacity: 0.5;
    }

    .recurrence-pill {
      font-size: 12px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 9999px;
      background-color: var(--mat-sys-surface-container, #faece7);
      color: var(--mat-sys-on-surface-variant, #52433e);
    }

    .chore-metadata {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .assignee-chip {
      --mdc-chip-container-height: 28px;
      font-size: 13px;
    }

    .chip-icon {
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }

    .next-up {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant, #52433e);
    }

    .completed-timestamp {
      font-size: 12px;
      color: var(--mat-sys-on-surface-variant, #52433e);
    }

    .chore-right {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .due-date-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant, #52433e);
      white-space: nowrap;
    }

    .due-date-label.overdue-text {
      color: var(--mat-sys-error, #ba1a1a);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChoreListRowComponent {
  readonly choreData = signal<ChoreView | null>(null);
  readonly isTodayFlag = signal<boolean>(false);
  readonly isDisabled = signal<boolean>(false);

  @Input({ required: true })
  set chore(value: ChoreView) {
    this.choreData.set(value);
  }

  @Input()
  set isToday(value: boolean) {
    this.isTodayFlag.set(value);
  }

  @Input()
  set disabled(value: boolean) {
    this.isDisabled.set(value);
  }

  @Output() readonly completeToggled = new EventEmitter<ChoreView>();
  @Output() readonly editChore = new EventEmitter<ChoreView>();
  @Output() readonly deleteChore = new EventEmitter<ChoreView>();

  readonly checkboxAriaLabel = computed(() => {
    const item = this.choreData();
    if (!item) return 'Mark chore as completed';
    return `Mark chore ${item.name} as completed, currently assigned to ${item.currentAssigneeName}`;
  });

  readonly recurrenceLabel = computed(() => {
    const item = this.choreData();
    if (!item) return '';
    return formatRecurrenceLabel(item.recurrenceUnit, item.interval);
  });

  readonly dueDateLabel = computed(() => {
    const item = this.choreData();
    if (!item) return '';
    if (this.isTodayFlag()) return 'Due Today';
    return formatCalendarDateShort(item.dueDate);
  });

  readonly completedAtLabel = computed(() => {
    const completedAt = this.choreData()?.lastCompletion?.completedAt;
    if (!completedAt) return '';
    return `Completed ${formatCalendarDateShort(completedAt.slice(0, 10))}`;
  });

  onToggled(): void {
    const item = this.choreData();
    if (item && !item.isCompleted) {
      this.completeToggled.emit(item);
    }
  }
}
