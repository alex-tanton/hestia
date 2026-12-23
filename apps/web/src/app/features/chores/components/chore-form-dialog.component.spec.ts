import { vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import type { CdkDragDrop } from '@angular/cdk/drag-drop';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatButtonToggleGroupHarness } from '@angular/material/button-toggle/testing';
import { MatOptionHarness } from '@angular/material/core/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import {
  rotationDuplicateMessage,
  type Chore,
  type ChoreDetail,
  type Member,
} from '@hestia/shared';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { ChoresService } from '../services/chores.service';
import {
  ChoreFormDialogComponent,
  openChoreFormDialog,
  type ChoreFormDialogData,
} from './chore-form-dialog.component';

describe('ChoreFormDialogComponent', () => {
  const hhId = '11111111-1111-4111-8111-111111111111';
  const user1 = '22222222-2222-4222-8222-222222222222';
  const user2 = '33333333-3333-4333-8333-333333333333';
  const user3 = '44444444-4444-4444-8444-444444444444';
  const choreId = '55555555-5555-4555-8555-555555555555';

  const mockMembers: Member[] = [
    { userId: user1, displayName: 'Alex', role: 'admin', joinedAt: '2026-01-01T00:00:00Z' },
    { userId: user2, displayName: 'Jordan', role: 'member', joinedAt: '2026-01-02T00:00:00Z' },
    { userId: user3, displayName: 'Sam', role: 'member', joinedAt: '2026-01-03T00:00:00Z' },
  ];

  const existingChore: Chore = {
    id: choreId,
    householdId: hhId,
    name: 'Clean kitchen',
    recurrenceUnit: 'week',
    interval: 2,
    anchorDate: '2026-12-01',
    rotationOrder: [user2, user1],
    rotationOffset: 0,
    assignedTo: null,
    createdBy: user1,
    createdAt: '2026-11-01T10:00:00Z',
    dueDate: '2026-12-08',
    isOverdue: false,
    lastCompletion: null,
    currentTurn: user2,
    nextTurn: user1,
  };

  let mockChoresService: {
    members: ReturnType<typeof signal<Member[]>>;
    createChore: ReturnType<typeof vi.fn>;
    updateChore: ReturnType<typeof vi.fn>;
  };

  let mockDialogRef: {
    close: ReturnType<typeof vi.fn>;
  };

  let loader: HarnessLoader;
  let rootLoader: HarnessLoader;

  function setupTestBed(
    dialogData: ChoreFormDialogData,
  ): ComponentFixture<ChoreFormDialogComponent> {
    TestBed.resetTestingModule();

    mockChoresService = {
      members: signal(mockMembers),
      createChore: vi.fn<(...args: unknown[]) => Promise<ChoreDetail>>(),
      updateChore: vi.fn<(...args: unknown[]) => Promise<ChoreDetail>>(),
    };

    mockDialogRef = {
      close: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [ChoreFormDialogComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: MAT_DIALOG_DATA, useValue: dialogData },
        { provide: MatDialogRef, useValue: mockDialogRef },
        {
          provide: ActiveHouseholdService,
          useValue: { activeHouseholdId: signal(hhId).asReadonly() },
        },
        { provide: ChoresService, useValue: mockChoresService },
      ],
    });

    const fixture = TestBed.createComponent(ChoreFormDialogComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    return fixture;
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes in create mode with default rotation mode and all members', async () => {
    const fixture = setupTestBed({ members: mockMembers });
    const comp = fixture.componentInstance;

    expect(comp.dialogTitle()).toBe('Add Chore');

    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Chore Name/ }),
    );
    const nameInput = await nameField.getControl(MatInputHarness);
    expect(await nameInput?.getValue()).toBe('');

    const toggleGroup = await loader.getHarness(MatButtonToggleGroupHarness);
    const checked = await toggleGroup.getToggles({ checked: true });
    expect(await checked[0]?.getText()).toBe('Rotation');
    expect(comp.rotationOrder()).toEqual([user1, user2, user3]);
  });

  it('initializes in edit mode with existing chore properties and rotation order', async () => {
    const fixture = setupTestBed({ chore: existingChore, members: mockMembers });
    const comp = fixture.componentInstance;

    expect(comp.dialogTitle()).toBe('Edit Chore');

    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Chore Name/ }),
    );
    const nameInput = await nameField.getControl(MatInputHarness);
    expect(await nameInput?.getValue()).toBe('Clean kitchen');

    const recurrenceField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Recurrence/ }),
    );
    const recurrenceSelect = await recurrenceField.getControl(MatSelectHarness);
    expect(await recurrenceSelect?.getValueText()).toBe('Bi-weekly');

    const intervalField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Every/ }),
    );
    const intervalInput = await intervalField.getControl(MatInputHarness);
    expect(await intervalInput?.getValue()).toBe('2');

    expect(comp.rotationOrder()).toEqual([user2, user1]);
  });

  it('reorders rotation members on CDK drop and updates Current Turn / Up Next badges', () => {
    const fixture = setupTestBed({ members: mockMembers });
    const comp = fixture.componentInstance;

    const dropEvent = {
      previousIndex: 0,
      currentIndex: 2,
    } as CdkDragDrop<string[]>;

    comp.onDrop(dropEvent);
    fixture.detectChanges();

    expect(comp.rotationOrder()).toEqual([user2, user3, user1]);

    const rows = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.rotation-member-row'),
    );
    expect(rows.length).toBe(3);
    expect(rows[0]?.textContent).toContain('Jordan');
    expect(rows[0]?.textContent).toContain('Current Turn');
    expect(rows[1]?.textContent).toContain('Sam');
    expect(rows[1]?.textContent).toContain('Up Next');
    expect(rows[2]?.textContent).toContain('Alex');
    expect(rows[2]?.textContent).not.toContain('Current Turn');
    expect(rows[2]?.textContent).not.toContain('Up Next');
  });

  it('prevents duplicate member assignment and shows inline rotationDuplicateMessage', async () => {
    const fixture = setupTestBed({ members: mockMembers });
    const comp = fixture.componentInstance;

    const addMemberField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Add member to rotation/ }),
    );
    const addMemberSelect = await addMemberField.getControl(MatSelectHarness);
    await addMemberSelect?.open();
    const options = await rootLoader.getAllHarnesses(MatOptionHarness);
    expect(await options[0]?.isDisabled()).toBe(true);
    await addMemberSelect?.close();

    comp.addMemberToRotation(user1);
    fixture.detectChanges();

    expect(comp.rotationOrder()).toEqual([user1, user2, user3]);
    expect(comp.rotationError()).toBe(rotationDuplicateMessage);

    const errorEl = (fixture.nativeElement as HTMLElement).querySelector('.inline-error');
    expect(errorEl?.textContent).toContain(rotationDuplicateMessage);
  });

  it('submits createChore with validated rotationOrderSchema payload and closes dialog', async () => {
    setupTestBed({ members: mockMembers });

    const savedDetail: ChoreDetail = {
      ...existingChore,
      id: choreId,
      name: 'Mop floors',
      rotationOrder: [user1, user2, user3],
      previewDates: ['2026-12-03'],
      completions: [],
    };
    mockChoresService.createChore.mockResolvedValue(savedDetail);

    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Chore Name/ }),
    );
    await (await nameField.getControl(MatInputHarness))?.setValue('Mop floors');

    const recurrenceField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Recurrence/ }),
    );
    const recurrenceSelect = await recurrenceField.getControl(MatSelectHarness);
    await recurrenceSelect?.open();
    const options = await rootLoader.getAllHarnesses(MatOptionHarness);
    const texts = await Promise.all(options.map((o) => o.getText()));
    const weeklyIdx = texts.findIndex((t) => t.includes('Weekly'));
    await options[weeklyIdx]?.click();

    const intervalField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Every/ }),
    );
    await (await intervalField.getControl(MatInputHarness))?.setValue('1');

    const startDateField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Start Date/ }),
    );
    await (await startDateField.getControl(MatInputHarness))?.setValue('2026-12-03');

    const saveBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Save Chore' }));
    await saveBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockChoresService.createChore).toHaveBeenCalledWith({
      name: 'Mop floors',
      recurrenceUnit: 'week',
      interval: 1,
      anchorDate: '2026-12-03',
      assignment: {
        type: 'rotation',
        rotationOrder: [user1, user2, user3],
      },
    });
    expect(mockDialogRef.close).toHaveBeenCalledWith(savedDetail);
  });

  it('switches to fixed assignee mode, removes/adds rotation members, and handles edit + error', async () => {
    const fixture = setupTestBed({ chore: existingChore, members: mockMembers });
    const comp = fixture.componentInstance;

    // Remove a member from rotation and re-add
    comp.removeMemberFromRotation(0);
    expect(comp.rotationOrder()).toEqual([user1]);
    comp.onAddMemberSelected(user3);
    expect(comp.rotationOrder()).toEqual([user1, user3]);

    // Switch to Single Assignee mode
    const toggleGroup = await loader.getHarness(MatButtonToggleGroupHarness);
    const allToggles = await toggleGroup.getToggles();
    await allToggles[1]?.check();
    expect(comp.assignmentMode()).toBe('single');

    // Submit edit mode with single assignment
    const updatedDetail: ChoreDetail = {
      ...existingChore,
      previewDates: ['2026-12-08'],
      completions: [],
    };
    mockChoresService.updateChore.mockResolvedValueOnce(updatedDetail);
    comp.singleAssigneeId.set(user2);
    await comp.onSubmit();
    expect(mockChoresService.updateChore).toHaveBeenCalled();
    expect(mockDialogRef.close).toHaveBeenCalledWith(updatedDetail);

    // Handle API rejection gracefully
    mockChoresService.updateChore.mockRejectedValueOnce(new Error('Server error'));
    await comp.onSubmit();
    expect(comp.submitError()).toBe('Server error');

    // Cancel closes dialog without payload
    comp.onCancel();
    expect(mockDialogRef.close).toHaveBeenCalledWith();
  });

  it('covers recurrence presets, input handlers, assignment modes, and validation guards', async () => {
    const fixture = setupTestBed({ members: mockMembers });
    const comp = fixture.componentInstance;

    expect(comp.memberName('unknown-user')).toBe('Household member');
    expect(comp.memberRoleLabel(user1)).toBe('Admin');
    expect(comp.memberRoleLabel(user2)).toBe('Member');

    comp.onNameInput({ target: { value: 'Sweep' } } as unknown as Event);
    comp.onPresetChange('biweekly');
    expect(comp.interval()).toBe(2);
    comp.onPresetChange('week');
    expect(comp.interval()).toBe(1);
    comp.onIntervalInput({ target: { value: 'abc' } } as unknown as Event);
    expect(comp.interval()).toBe(1);
    comp.onAnchorDateInput({ target: { value: '2026-12-10' } } as unknown as Event);
    expect(comp.anchorDate()).toBe('2026-12-10');

    // Validation guards
    comp.choreName.set('');
    expect(comp.isFormValid()).toBe(false);
    comp.choreName.set('Sweep');
    comp.interval.set(0);
    expect(comp.isFormValid()).toBe(false);
    comp.interval.set(1);
    comp.anchorDate.set('invalid');
    expect(comp.isFormValid()).toBe(false);
    comp.anchorDate.set('2026-12-10');

    // Assignment mode: none
    comp.onAssignmentModeChange('none');
    expect(comp.isFormValid()).toBe(true);
    mockChoresService.createChore.mockResolvedValueOnce({
      ...existingChore,
      previewDates: [],
      completions: [],
    });
    await comp.onSubmit();
    expect(mockChoresService.createChore).toHaveBeenCalledWith(
      expect.objectContaining({ assignment: { type: 'none' } }),
    );

    // Rotation mode with empty rotation
    comp.onAssignmentModeChange('rotation');
    comp.rotationOrder.set([]);
    expect(comp.isFormValid()).toBe(false);
    await comp.onSubmit();
    expect(comp.rotationError()).toBeTruthy();
  });

  it('covers mobile layout, openChoreFormDialog, and edit presets for day/biweekly/month/year/single/none', () => {
    const mockDlg = { open: vi.fn() } as never;
    openChoreFormDialog(mockDlg, true, {});
    openChoreFormDialog(mockDlg, false, {});

    const f1 = setupTestBed({
      chore: {
        ...existingChore,
        recurrenceUnit: 'week',
        interval: 2,
        rotationOrder: null,
        assignedTo: user1,
      },
      members: mockMembers,
    });
    f1.componentInstance.isMobile.set(true);
    f1.detectChanges();
    expect(f1.componentInstance.recurrencePreset()).toBe('biweekly');
    expect(f1.componentInstance.assignmentMode()).toBe('single');
    expect(f1.componentInstance.isMobile()).toBe(true);

    TestBed.resetTestingModule();
    const f2 = setupTestBed({
      chore: {
        ...existingChore,
        recurrenceUnit: 'month',
        interval: 1,
        rotationOrder: null,
        assignedTo: null,
      },
      members: mockMembers,
    });
    expect(f2.componentInstance.recurrencePreset()).toBe('month');
    expect(f2.componentInstance.assignmentMode()).toBe('none');

    TestBed.resetTestingModule();
    const f3 = setupTestBed({
      chore: { ...existingChore, recurrenceUnit: 'year', interval: 1 },
      members: mockMembers,
    });
    expect(f3.componentInstance.recurrencePreset()).toBe('year');

    TestBed.resetTestingModule();
    const f4 = setupTestBed({
      chore: { ...existingChore, recurrenceUnit: 'day', interval: 1 },
      members: mockMembers,
    });
    expect(f4.componentInstance.recurrencePreset()).toBe('day');
  });
});
