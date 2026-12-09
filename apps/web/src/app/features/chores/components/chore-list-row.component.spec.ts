import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { ChoreView } from '../services/chores.service';
import { ChoreListRowComponent } from './chore-list-row.component';

describe('ChoreListRowComponent', () => {
  let fixture: ComponentFixture<ChoreListRowComponent>;
  let loader: HarnessLoader;

  const baseChore: ChoreView = {
    id: 'chore-1',
    householdId: 'hh-1',
    name: 'Take out trash',
    recurrenceUnit: 'day',
    interval: 1,
    anchorDate: '2026-12-01',
    rotationOrder: ['u1', 'u2'],
    rotationOffset: 0,
    assignedTo: null,
    createdBy: 'u1',
    createdAt: '2026-12-01T00:00:00Z',
    dueDate: '2026-12-03',
    isOverdue: false,
    lastCompletion: null,
    currentTurn: 'u1',
    nextTurn: 'u2',
    isCompleted: false,
    currentAssigneeId: 'u1',
    currentAssigneeName: 'Alex',
    nextAssigneeName: 'Jordan',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ChoreListRowComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    fixture = TestBed.createComponent(ChoreListRowComponent);
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('renders recurrence variants, due labels, and emits complete, edit, and delete', async () => {
    const completeSpy = vi.fn();
    const editSpy = vi.fn();
    const deleteSpy = vi.fn();
    const comp = fixture.componentInstance;
    comp.completeToggled.subscribe(completeSpy);
    comp.editChore.subscribe(editSpy);
    comp.deleteChore.subscribe(deleteSpy);

    expect(comp.checkboxAriaLabel()).toBe('Mark chore as completed');
    expect(comp.recurrenceLabel()).toBe('');
    expect(comp.dueDateLabel()).toBe('');

    comp.chore = baseChore;
    comp.isToday = true;
    comp.disabled = false;
    fixture.detectChanges();
    expect(comp.recurrenceLabel()).toBe('Daily');
    expect(comp.dueDateLabel()).toBe('Due Today');

    const checkbox = await loader.getHarness(MatCheckboxHarness);
    await checkbox.toggle();
    expect(completeSpy).toHaveBeenCalledWith(baseChore);

    const menu = await loader.getHarness(MatMenuHarness);
    await menu.open();
    await menu.clickItem({ text: 'Edit' });
    expect(editSpy).toHaveBeenCalledWith(baseChore);

    await menu.open();
    await menu.clickItem({ text: 'Delete' });
    expect(deleteSpy).toHaveBeenCalledWith(baseChore);

    // Other recurrence units + completed state
    comp.isToday = false;
    comp.chore = { ...baseChore, recurrenceUnit: 'week', interval: 1 };
    expect(comp.recurrenceLabel()).toBe('Weekly');
    expect(comp.dueDateLabel()).toBe('Dec 3');

    comp.chore = { ...baseChore, recurrenceUnit: 'week', interval: 2 };
    expect(comp.recurrenceLabel()).toBe('Bi-weekly');

    comp.chore = { ...baseChore, recurrenceUnit: 'month', interval: 1 };
    expect(comp.recurrenceLabel()).toBe('Monthly');

    comp.chore = { ...baseChore, recurrenceUnit: 'year', interval: 1 };
    expect(comp.recurrenceLabel()).toBe('Annual');

    comp.chore = {
      ...baseChore,
      recurrenceUnit: 'day',
      interval: 3,
      isCompleted: true,
      nextAssigneeName: null,
      lastCompletion: {
        id: 'c1',
        choreId: 'chore-1',
        occurrenceDate: '2026-12-03',
        completedBy: 'u1',
        completedAt: '2026-12-03T10:00:00Z',
      },
    };
    fixture.detectChanges();
    expect(comp.recurrenceLabel()).toBe('Every 3 days');
    expect(comp.completedAtLabel()).toBe('Completed Dec 3');
    comp.onToggled();
    expect(completeSpy).toHaveBeenCalledTimes(1);
  });
});
