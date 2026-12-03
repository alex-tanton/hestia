import { describe, expect, it, beforeEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import type { Errand, Member } from '@hestia/shared';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { ChoresComponent } from './chores.component';
import { ChoresService, type ChoreView } from './services/chores.service';

function createQueryParamMock(initial: Record<string, string> = {}) {
  const listeners = new Set<(val: ReturnType<typeof convertToParamMap>) => void>();
  let current = convertToParamMap(initial);
  return {
    queryParamMap: {
      subscribe(fn: (val: ReturnType<typeof convertToParamMap>) => void) {
        listeners.add(fn);
        fn(current);
        return { unsubscribe: () => listeners.delete(fn) };
      },
    },
    next(nextParams: Record<string, string>) {
      current = convertToParamMap(nextParams);
      for (const fn of listeners) fn(current);
    },
  };
}

describe('ChoresComponent', () => {
  const hhId = '11111111-1111-4111-8111-111111111111';
  const user1 = '22222222-2222-4222-8222-222222222222';
  const user2 = '33333333-3333-4333-8333-333333333333';

  const makeChoreView = (overrides: Partial<ChoreView>): ChoreView => ({
    id: '44444444-4444-4444-8444-444444444444',
    householdId: hhId,
    name: 'Test Chore',
    recurrenceUnit: 'week',
    interval: 1,
    anchorDate: '2026-12-01',
    rotationOrder: [user1, user2],
    rotationOffset: 0,
    assignedTo: null,
    createdBy: user1,
    createdAt: '2026-11-01T10:00:00Z',
    dueDate: '2026-12-03',
    isOverdue: false,
    lastCompletion: null,
    currentTurn: user1,
    nextTurn: user2,
    isCompleted: false,
    currentAssigneeId: user1,
    currentAssigneeName: 'Alex',
    nextAssigneeName: 'Jordan',
    ...overrides,
  });

  const overdueItem = makeChoreView({
    id: '44444444-4444-4444-8444-444444444441',
    name: 'Take out trash',
    dueDate: '2026-12-01',
    isOverdue: true,
  });

  const todayItem = makeChoreView({
    id: '44444444-4444-4444-8444-444444444442',
    name: 'Wipe counters',
    dueDate: '2026-12-03',
  });

  const thisWeekItem = makeChoreView({
    id: '44444444-4444-4444-8444-444444444443',
    name: 'Vacuum floors',
    dueDate: '2026-12-06',
  });

  const laterItem = makeChoreView({
    id: '44444444-4444-4444-8444-444444444444',
    name: 'Clean oven',
    dueDate: '2026-12-20',
  });

  const completedItem = makeChoreView({
    id: '44444444-4444-4444-8444-444444444445',
    name: 'Water plants',
    dueDate: '2026-12-04',
    isCompleted: true,
    lastCompletion: {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      choreId: '44444444-4444-4444-8444-444444444445',
      occurrenceDate: '2026-12-03',
      completedBy: user1,
      completedAt: '2026-12-03T12:00:00Z',
    },
  });

  let queryParamsMock: ReturnType<typeof createQueryParamMock>;
  let overdueSignal: ReturnType<typeof signal<ChoreView[]>>;
  let todaySignal: ReturnType<typeof signal<ChoreView[]>>;
  let thisWeekSignal: ReturnType<typeof signal<ChoreView[]>>;
  let laterSignal: ReturnType<typeof signal<ChoreView[]>>;
  let completedSignal: ReturnType<typeof signal<ChoreView[]>>;
  let openErrandsSignal: ReturnType<typeof signal<Errand[]>>;
  let doneErrandsSignal: ReturnType<typeof signal<Errand[]>>;
  let mockChoresService: Record<string, unknown>;
  let completeChoreSpy: ReturnType<typeof vi.fn<(chore: ChoreView) => Promise<void>>>;
  let navigateSpy: ReturnType<typeof vi.spyOn>;
  let router: Router;
  let fixture: ComponentFixture<ChoresComponent>;

  beforeEach(async () => {
    queryParamsMock = createQueryParamMock({});
    overdueSignal = signal([overdueItem]);
    todaySignal = signal([todayItem]);
    thisWeekSignal = signal([thisWeekItem]);
    laterSignal = signal([laterItem]);
    completedSignal = signal([completedItem]);
    openErrandsSignal = signal([]);
    doneErrandsSignal = signal([]);
    completeChoreSpy = vi.fn<(chore: ChoreView) => Promise<void>>().mockResolvedValue(undefined);

    mockChoresService = {
      getChoresQuery: () => ({ isLoading: signal(false), isSuccess: signal(true) }),
      getErrandsQuery: () => ({ isLoading: signal(false), isSuccess: signal(true) }),
      members: signal<Member[]>([
        { userId: user1, displayName: 'Alex', role: 'admin', joinedAt: '2026-01-01T00:00:00Z' },
        { userId: user2, displayName: 'Jordan', role: 'member', joinedAt: '2026-01-02T00:00:00Z' },
      ]),
      overdueChores: overdueSignal.asReadonly(),
      todayChores: todaySignal.asReadonly(),
      thisWeekChores: thisWeekSignal.asReadonly(),
      laterChores: laterSignal.asReadonly(),
      completedChores: completedSignal.asReadonly(),
      openErrands: openErrandsSignal.asReadonly(),
      doneErrands: doneErrandsSignal.asReadonly(),
      isCompleting: () => false,
      completeChore: completeChoreSpy,
      deleteChore: vi.fn<(...args: unknown[]) => Promise<void>>().mockResolvedValue(undefined),
    };

    await TestBed.configureTestingModule({
      imports: [ChoresComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: ChoresService, useValue: mockChoresService },
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: queryParamsMock.queryParamMap },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(ChoresComponent);
    fixture.detectChanges();
  });

  it('synchronizes primary tabs with ?tab query parameter', () => {
    expect(fixture.componentInstance.selectedTabIndex()).toBe(0);

    queryParamsMock.next({ tab: 'errands' });
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTabIndex()).toBe(1);

    fixture.componentInstance.onTabChange(0);
    expect(navigateSpy).toHaveBeenCalledWith([], {
      relativeTo: expect.any(Object) as unknown,
      queryParams: { tab: 'chores' },
      queryParamsHandling: 'merge',
    });
  });

  it('renders Overdue, Today, This Week, and Later sections', () => {
    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent;

    expect(text).toContain('Overdue');
    expect(text).toContain('OVERDUE');
    expect(text).toContain('Take out trash');

    expect(text).toContain('Today');
    expect(text).toContain('Wipe counters');

    expect(text).toContain('This Week');
    expect(text).toContain('Vacuum floors');

    expect(text).toContain('Later');
    expect(text).toContain('Clean oven');
  });

  it('renders celebratory banner when no overdue or today chores exist', () => {
    overdueSignal.set([]);
    todaySignal.set([]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('All chores completed for today');
  });

  it('renders collapsible Completed (N) accordion with count badge and strikethrough row', () => {
    const el = fixture.nativeElement as HTMLElement;
    const panelTitle = el.querySelector('.completed-panel-title');
    expect(panelTitle?.textContent).toContain('Completed (1)');

    const completedPanel = el.querySelector('.completed-panel');
    expect(completedPanel?.textContent).toContain('Water plants');
    expect(completedPanel?.querySelector('.text-strikethrough')).not.toBeNull();
  });

  it('triggers completeChore mutation when chore row checkbox is toggled', () => {
    const el = fixture.nativeElement as HTMLElement;
    const checkboxInput = el.querySelector<HTMLInputElement>(
      'section[aria-label="Today chores"] input[type="checkbox"]',
    );

    expect(checkboxInput).not.toBeNull();
    checkboxInput?.click();
    fixture.detectChanges();

    expect(completeChoreSpy).toHaveBeenCalledWith(todayItem);
  });
});
