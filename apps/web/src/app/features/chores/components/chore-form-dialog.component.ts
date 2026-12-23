import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  type OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { DragDropModule, type CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  rotationDuplicateMessage,
  rotationOrderSchema,
  type Chore,
  type ChoreAssignment,
  type ChoreDetail,
  type CreateChoreRequest,
  type Member,
  type RecurrenceUnit,
  type UpdateChoreRequest,
} from '@hestia/shared';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { COMPACT_BREAKPOINT } from '../../../shell/shell.component';
import { ChoresService } from '../services/chores.service';

interface Unsubscribable {
  unsubscribe(): void;
}

export interface ChoreFormDialogData {
  chore?: Chore | null | undefined;
  members?: Member[] | undefined;
}

export type ChoreFormRecurrencePreset = 'day' | 'week' | 'biweekly' | 'month' | 'year';
export type ChoreAssignmentMode = 'rotation' | 'single' | 'none';

export function openChoreFormDialog(
  dialog: MatDialog,
  isMobile: boolean,
  data: ChoreFormDialogData = {},
): MatDialogRef<ChoreFormDialogComponent, ChoreDetail> {
  if (isMobile) {
    return dialog.open<ChoreFormDialogComponent, ChoreFormDialogData, ChoreDetail>(
      ChoreFormDialogComponent,
      {
        data,
        width: '100vw',
        maxWidth: '100vw',
        height: '100dvh',
        maxHeight: '100dvh',
        panelClass: 'full-screen-dialog',
      },
    );
  }

  return dialog.open<ChoreFormDialogComponent, ChoreFormDialogData, ChoreDetail>(
    ChoreFormDialogComponent,
    {
      data,
      width: '560px',
      maxWidth: '560px',
    },
  );
}

function getTodayCalendarDate(): string {
  const now = new Date();
  const y = String(now.getFullYear()).padStart(4, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function resolveRecurrenceUnit(preset: ChoreFormRecurrencePreset): RecurrenceUnit {
  if (preset === 'biweekly') return 'week';
  return preset;
}

function resolveInitialPreset(chore: Chore | null | undefined): ChoreFormRecurrencePreset {
  if (!chore) return 'week';
  if (chore.recurrenceUnit === 'day') return 'day';
  if (chore.recurrenceUnit === 'week' && chore.interval === 2) return 'biweekly';
  if (chore.recurrenceUnit === 'month') return 'month';
  if (chore.recurrenceUnit === 'year') return 'year';
  return 'week';
}

function resolveInitialAssignmentMode(chore: Chore | null | undefined): ChoreAssignmentMode {
  if (!chore) return 'rotation';
  if (chore.rotationOrder !== null && chore.rotationOrder.length > 0) return 'rotation';
  if (chore.assignedTo !== null) return 'single';
  return 'none';
}

@Component({
  selector: 'app-chore-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    MatDialogModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  template: `
    <div class="chore-form-shell" [class.mobile-fullscreen]="isMobile()">
      @if (isMobile()) {
        <header class="mobile-dialog-topbar">
          <button mat-icon-button type="button" (click)="onCancel()" aria-label="Close dialog">
            <mat-icon svgIcon="close"></mat-icon>
          </button>
          <h2 class="mobile-dialog-title">{{ dialogTitle() }}</h2>
          <button
            mat-flat-button
            color="primary"
            type="button"
            (click)="onSubmit()"
            [disabled]="!isFormValid() || isSubmitting()"
          >
            Save Chore
          </button>
        </header>
      } @else {
        <h2 mat-dialog-title class="desktop-dialog-title">{{ dialogTitle() }}</h2>
      }

      <mat-dialog-content class="chore-form-content">
        <form class="chore-form" (submit)="$event.preventDefault(); onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Chore Name</mat-label>
            <input
              matInput
              type="text"
              [value]="choreName()"
              (input)="onNameInput($event)"
              placeholder="e.g., Take out trash, Vacuum living room"
              required
            />
          </mat-form-field>

          <div class="recurrence-row">
            <mat-form-field appearance="outline" class="preset-field">
              <mat-label>Recurrence</mat-label>
              <mat-select
                [value]="recurrencePreset()"
                (selectionChange)="onPresetChange($event.value)"
              >
                <mat-option value="day">Daily</mat-option>
                <mat-option value="week">Weekly</mat-option>
                <mat-option value="biweekly">Bi-weekly</mat-option>
                <mat-option value="month">Monthly</mat-option>
                <mat-option value="year">Annual</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="interval-field">
              <mat-label>Every</mat-label>
              <input
                matInput
                type="number"
                min="1"
                max="999"
                [value]="interval()"
                (input)="onIntervalInput($event)"
                required
              />
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Start Date</mat-label>
            <input
              matInput
              type="date"
              [value]="anchorDate()"
              (input)="onAnchorDateInput($event)"
              required
            />
          </mat-form-field>

          <div class="assignment-section">
            <span class="field-section-label">Assignment Mode</span>
            <mat-button-toggle-group
              [value]="assignmentMode()"
              (change)="onAssignmentModeChange($event.value)"
              aria-label="Assignment Mode"
              class="assignment-toggle"
            >
              <mat-button-toggle value="rotation">Rotation</mat-button-toggle>
              <mat-button-toggle value="single">Single Assignee</mat-button-toggle>
              <mat-button-toggle value="none">Unassigned</mat-button-toggle>
            </mat-button-toggle-group>
          </div>

          @if (assignmentMode() === 'single') {
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Assigned Member</mat-label>
              <mat-select
                [value]="singleAssigneeId()"
                (selectionChange)="singleAssigneeId.set($event.value)"
              >
                @for (member of availableMembers(); track member.userId) {
                  <mat-option [value]="member.userId">{{ member.displayName }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          }

          @if (assignmentMode() === 'rotation') {
            <div class="rotation-editor">
              <div class="rotation-header">
                <span class="field-section-label">Rotation Order</span>
                <span class="rotation-hint">Drag to reorder turns</span>
              </div>

              <div cdkDropList class="rotation-drop-list" (cdkDropListDropped)="onDrop($event)">
                @for (memberId of rotationOrder(); track memberId; let idx = $index) {
                  <div cdkDrag class="rotation-member-row">
                    <button
                      mat-icon-button
                      type="button"
                      cdkDragHandle
                      class="drag-handle-btn"
                      [attr.aria-label]="
                        'Drag to reorder ' + memberName(memberId) + ' in chore rotation'
                      "
                    >
                      <mat-icon svgIcon="drag_indicator"></mat-icon>
                    </button>

                    <div class="member-identity">
                      <span class="member-name">{{ memberName(memberId) }}</span>
                      <span class="role-chip">{{ memberRoleLabel(memberId) }}</span>
                    </div>

                    <div class="turn-badges">
                      @if (idx === 0) {
                        <span class="turn-badge turn-badge-current">Current Turn</span>
                      } @else if (idx === 1) {
                        <span class="turn-badge turn-badge-next">Up Next</span>
                      }
                    </div>

                    <button
                      mat-icon-button
                      type="button"
                      (click)="removeMemberFromRotation(idx)"
                      [attr.aria-label]="'Remove ' + memberName(memberId) + ' from rotation'"
                    >
                      <mat-icon svgIcon="close"></mat-icon>
                    </button>
                  </div>
                } @empty {
                  <p class="empty-rotation-hint">Add at least one member to the rotation.</p>
                }
              </div>

              <mat-form-field appearance="outline" class="full-width add-member-field">
                <mat-label>Add member to rotation</mat-label>
                <mat-select
                  [value]="selectedMemberToAdd()"
                  (selectionChange)="onAddMemberSelected($event.value)"
                >
                  @for (member of availableMembers(); track member.userId) {
                    <mat-option
                      [value]="member.userId"
                      [disabled]="isMemberInRotation(member.userId)"
                    >
                      {{ member.displayName }}
                      @if (isMemberInRotation(member.userId)) {
                        (In rotation)
                      }
                    </mat-option>
                  }
                </mat-select>
              </mat-form-field>

              @if (rotationError()) {
                <p class="inline-error" role="alert">{{ rotationError() }}</p>
              }
            </div>
          }

          @if (submitError()) {
            <p class="inline-error" role="alert">{{ submitError() }}</p>
          }
        </form>
      </mat-dialog-content>

      @if (!isMobile()) {
        <mat-dialog-actions align="end" class="chore-dialog-actions">
          <button mat-button type="button" (click)="onCancel()">Discard Chore Changes</button>
          <button
            mat-flat-button
            color="primary"
            type="button"
            (click)="onSubmit()"
            [disabled]="!isFormValid() || isSubmitting()"
          >
            Save Chore
          </button>
        </mat-dialog-actions>
      }
    </div>
  `,
  styles: `
    .chore-form-shell {
      display: flex;
      flex-direction: column;
      max-height: 100%;
    }

    .chore-form-shell.mobile-fullscreen {
      height: 100%;
    }

    .mobile-dialog-topbar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      border-bottom: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .mobile-dialog-title {
      flex: 1;
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .desktop-dialog-title {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .chore-form-content {
      padding-top: 8px;
    }

    .chore-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-top: 8px;
    }

    .full-width {
      width: 100%;
    }

    .recurrence-row {
      display: flex;
      gap: 12px;
    }

    .preset-field {
      flex: 2;
    }

    .interval-field {
      flex: 1;
    }

    .assignment-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .field-section-label {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .assignment-toggle {
      width: 100%;
    }

    .rotation-editor {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 12px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .rotation-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .rotation-hint {
      font-size: 12px;
      color: var(--mat-sys-on-surface-variant, #52433e);
    }

    .rotation-drop-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .rotation-member-row {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 48px;
      padding: 4px 8px;
      border-radius: 8px;
      background-color: var(--mat-sys-surface, #fff8f6);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .drag-handle-btn {
      cursor: grab;
      color: var(--mat-sys-outline, #85736e);
    }

    .drag-handle-btn:active {
      cursor: grabbing;
    }

    .member-identity {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      min-width: 0;
    }

    .member-name {
      font-size: 16px;
      font-weight: 400;
      color: var(--mat-sys-on-surface, #231a17);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .role-chip {
      font-size: 12px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 9999px;
      background-color: var(--mat-sys-surface-container, #faece7);
      color: var(--mat-sys-on-surface-variant, #52433e);
    }

    .turn-badges {
      display: flex;
      align-items: center;
    }

    .turn-badge {
      font-size: 12px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 9999px;
      white-space: nowrap;
    }

    .turn-badge-current {
      background-color: var(--mat-sys-primary-container, #ffdbcf);
      color: var(--mat-sys-on-primary-container, #3a0b00);
    }

    .turn-badge-next {
      background-color: var(--mat-sys-surface-container, #faece7);
      color: var(--mat-sys-on-surface, #231a17);
    }

    .empty-rotation-hint {
      margin: 8px 0;
      font-size: 14px;
      font-style: italic;
      opacity: 0.65;
    }

    .add-member-field {
      margin-top: 4px;
    }

    .inline-error {
      margin: 4px 0 0;
      font-size: 14px;
      color: var(--mat-sys-error, #ba1a1a);
    }

    .chore-dialog-actions {
      padding: 8px 24px 16px;
      gap: 8px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChoreFormDialogComponent implements OnDestroy {
  private readonly dialogRef = inject<MatDialogRef<ChoreFormDialogComponent, ChoreDetail>>(
    MatDialogRef,
    { optional: true },
  );
  private readonly data = inject<ChoreFormDialogData | null>(MAT_DIALOG_DATA, { optional: true });
  private readonly household = inject(ActiveHouseholdService);
  private readonly choresService = inject(ChoresService);
  private readonly breakpointObserver = inject(BreakpointObserver);

  private readonly editingChore = this.data?.chore ?? null;
  private readonly bpSub: Unsubscribable;

  readonly isMobile = signal<boolean>(this.breakpointObserver.isMatched(COMPACT_BREAKPOINT));
  readonly isSubmitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);
  readonly rotationError = signal<string | null>(null);
  readonly selectedMemberToAdd = signal<string | null>(null);

  readonly availableMembers = computed<Member[]>(() => {
    const provided = this.data?.members;
    if (provided && provided.length > 0) return provided;
    return this.choresService.members();
  });

  readonly choreName = signal<string>(this.editingChore?.name ?? '');
  readonly recurrencePreset = signal<ChoreFormRecurrencePreset>(
    resolveInitialPreset(this.editingChore),
  );
  readonly interval = signal<number>(this.editingChore?.interval ?? 1);
  readonly anchorDate = signal<string>(this.editingChore?.anchorDate ?? getTodayCalendarDate());
  readonly assignmentMode = signal<ChoreAssignmentMode>(
    resolveInitialAssignmentMode(this.editingChore),
  );
  readonly singleAssigneeId = signal<string | null>(
    this.editingChore?.assignedTo ?? this.availableMembers()[0]?.userId ?? null,
  );
  readonly rotationOrder = signal<string[]>(
    this.editingChore?.rotationOrder
      ? [...this.editingChore.rotationOrder]
      : this.availableMembers().map((m) => m.userId),
  );

  readonly dialogTitle = computed(() => (this.editingChore ? 'Edit Chore' : 'Add Chore'));

  readonly hasDuplicateRotation = computed<boolean>(() => {
    const order = this.rotationOrder();
    return new Set(order).size !== order.length;
  });

  readonly isFormValid = computed<boolean>(() => {
    if (this.choreName().trim().length === 0) return false;
    if (!Number.isInteger(this.interval()) || this.interval() < 1) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.anchorDate())) return false;

    if (this.assignmentMode() === 'rotation') {
      const order = this.rotationOrder();
      if (order.length === 0) return false;
      if (this.hasDuplicateRotation()) return false;
    }

    return true;
  });

  constructor() {
    this.bpSub = this.breakpointObserver.observe(COMPACT_BREAKPOINT).subscribe((state) => {
      this.isMobile.set(state.matches);
    });
  }

  ngOnDestroy(): void {
    this.bpSub.unsubscribe();
  }

  memberName(userId: string): string {
    const found = this.availableMembers().find((m) => m.userId === userId);
    return found?.displayName ?? 'Household member';
  }

  memberRoleLabel(userId: string): string {
    const found = this.availableMembers().find((m) => m.userId === userId);
    return found?.role === 'admin' ? 'Admin' : 'Member';
  }

  isMemberInRotation(userId: string): boolean {
    return this.rotationOrder().includes(userId);
  }

  onNameInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.choreName.set(target.value);
  }

  onPresetChange(preset: ChoreFormRecurrencePreset): void {
    this.recurrencePreset.set(preset);
    if (preset === 'biweekly') {
      this.interval.set(2);
    } else if (this.interval() === 2 && preset === 'week') {
      this.interval.set(1);
    }
  }

  onIntervalInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const parsed = Number.parseInt(target.value, 10);
    this.interval.set(Number.isFinite(parsed) ? parsed : 1);
  }

  onAnchorDateInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.anchorDate.set(target.value);
  }

  onAssignmentModeChange(mode: ChoreAssignmentMode): void {
    this.assignmentMode.set(mode);
    this.rotationError.set(null);
    if (mode === 'rotation' && this.rotationOrder().length === 0) {
      this.rotationOrder.set(this.availableMembers().map((m) => m.userId));
    }
    if (mode === 'single' && !this.singleAssigneeId()) {
      this.singleAssigneeId.set(this.availableMembers()[0]?.userId ?? null);
    }
  }

  onDrop(event: CdkDragDrop<string[]>): void {
    const current = [...this.rotationOrder()];
    moveItemInArray(current, event.previousIndex, event.currentIndex);
    this.rotationOrder.set(current);
    this.rotationError.set(null);
  }

  onAddMemberSelected(userId: string | null): void {
    if (!userId) return;
    this.addMemberToRotation(userId);
    this.selectedMemberToAdd.set(null);
  }

  addMemberToRotation(userId: string): void {
    const current = this.rotationOrder();
    if (current.includes(userId)) {
      this.rotationError.set(rotationDuplicateMessage);
      return;
    }
    this.rotationOrder.set([...current, userId]);
    this.rotationError.set(null);
  }

  removeMemberFromRotation(index: number): void {
    const current = [...this.rotationOrder()];
    current.splice(index, 1);
    this.rotationOrder.set(current);
    this.rotationError.set(
      new Set(current).size !== current.length ? rotationDuplicateMessage : null,
    );
  }

  onCancel(): void {
    this.dialogRef?.close();
  }

  async onSubmit(): Promise<void> {
    this.submitError.set(null);
    if (!this.household.activeHouseholdId()) {
      this.submitError.set('No active household selected.');
      return;
    }

    if (this.assignmentMode() === 'rotation') {
      const parsedOrder = rotationOrderSchema.safeParse(this.rotationOrder());
      if (!parsedOrder.success) {
        const message = parsedOrder.error.issues[0]?.message ?? rotationDuplicateMessage;
        this.rotationError.set(message);
        return;
      }
    }

    if (!this.isFormValid()) return;

    const recurrenceUnit = resolveRecurrenceUnit(this.recurrencePreset());

    let assignment: ChoreAssignment;
    if (this.assignmentMode() === 'rotation') {
      assignment = { type: 'rotation', rotationOrder: [...this.rotationOrder()] };
    } else if (this.assignmentMode() === 'single') {
      assignment = { type: 'single', assignedTo: this.singleAssigneeId() };
    } else {
      assignment = { type: 'none' };
    }

    this.isSubmitting.set(true);
    try {
      if (this.editingChore) {
        const updateReq: UpdateChoreRequest = {
          name: this.choreName().trim(),
          recurrenceUnit,
          interval: this.interval(),
          anchorDate: this.anchorDate(),
          assignment,
        };
        const updated = await this.choresService.updateChore(this.editingChore.id, updateReq);
        this.dialogRef?.close(updated);
      } else {
        const createReq: CreateChoreRequest = {
          name: this.choreName().trim(),
          recurrenceUnit,
          interval: this.interval(),
          anchorDate: this.anchorDate(),
          assignment,
        };
        const created = await this.choresService.createChore(createReq);
        this.dialogRef?.close(created);
      }
    } catch (err) {
      this.submitError.set(err instanceof Error ? err.message : 'Unable to save chore.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
