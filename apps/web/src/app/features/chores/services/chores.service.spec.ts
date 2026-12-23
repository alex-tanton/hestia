import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { signal } from '@angular/core';
import { ChoresService } from './chores.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';
import type { Chore, ChoreDetail, Errand, Member } from '@hestia/shared';

describe('ChoresService', () => {
  let service: ChoresService;
  let queryClient: QueryClient;

  const hhId = '11111111-1111-4111-8111-111111111111';
  const hhId2 = '99999999-9999-4999-8999-999999999999';
  const user1 = '22222222-2222-4222-8222-222222222222';
  const user2 = '33333333-3333-4333-8333-333333333333';
  const choreId1 = '44444444-4444-4444-8444-444444444444';
  const choreId2 = '55555555-5555-4555-8555-555555555555';
  const choreId3 = '66666666-6666-4666-8666-666666666666';
  const choreId4 = '77777777-7777-4777-8777-777777777777';
  const choreId5 = '88888888-8888-4888-8888-888888888888';
  const completionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const errandId1 = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const errandId2 = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

  const activeHouseholdIdSignal = signal<string | null>(hhId);

  let mockApiClient: {
    get: ReturnType<
      typeof vi.fn<(path: string, schema?: unknown, signal?: AbortSignal) => Promise<unknown>>
    >;
    post: ReturnType<
      typeof vi.fn<(path: string, body?: unknown, schema?: unknown) => Promise<unknown>>
    >;
    request: ReturnType<typeof vi.fn<(params: unknown) => Promise<unknown>>>;
    delete: ReturnType<typeof vi.fn<(path: string) => Promise<unknown>>>;
  };

  let mockSnackbar: {
    showUndo: ReturnType<typeof vi.fn>;
    show: ReturnType<typeof vi.fn>;
  };

  const mockMembers: Member[] = [
    {
      userId: user1,
      displayName: 'Alex',
      role: 'admin',
      joinedAt: '2026-01-01T00:00:00Z',
    },
    {
      userId: user2,
      displayName: 'Jordan',
      role: 'member',
      joinedAt: '2026-01-02T00:00:00Z',
    },
  ];

  const todayStr = '2026-12-03';

  const overdueChore: Chore = {
    id: choreId1,
    householdId: hhId,
    name: 'Take out trash',
    recurrenceUnit: 'week',
    interval: 1,
    anchorDate: '2026-11-01',
    rotationOrder: [user1, user2],
    rotationOffset: 0,
    assignedTo: null,
    createdBy: user1,
    createdAt: '2026-11-01T10:00:00Z',
    dueDate: '2026-12-01',
    isOverdue: true,
    lastCompletion: null,
    currentTurn: user1,
    nextTurn: user2,
  };

  const todayChore: Chore = {
    id: choreId2,
    householdId: hhId,
    name: 'Wipe kitchen counters',
    recurrenceUnit: 'day',
    interval: 1,
    anchorDate: '2026-12-01',
    rotationOrder: [user1, user2],
    rotationOffset: 0,
    assignedTo: null,
    createdBy: user1,
    createdAt: '2026-12-01T10:00:00Z',
    dueDate: todayStr,
    isOverdue: false,
    lastCompletion: null,
    currentTurn: user1,
    nextTurn: user2,
  };

  const thisWeekChore: Chore = {
    id: choreId3,
    householdId: hhId,
    name: 'Vacuum living room',
    recurrenceUnit: 'week',
    interval: 1,
    anchorDate: '2026-12-06',
    rotationOrder: null,
    rotationOffset: 0,
    assignedTo: user2,
    createdBy: user1,
    createdAt: '2026-11-15T10:00:00Z',
    dueDate: '2026-12-06',
    isOverdue: false,
    lastCompletion: null,
    currentTurn: null,
    nextTurn: null,
  };

  const laterChore: Chore = {
    id: choreId4,
    householdId: hhId,
    name: 'Clean oven',
    recurrenceUnit: 'month',
    interval: 1,
    anchorDate: '2026-12-20',
    rotationOrder: null,
    rotationOffset: 0,
    assignedTo: null,
    createdBy: user1,
    createdAt: '2026-11-20T10:00:00Z',
    dueDate: '2026-12-20',
    isOverdue: false,
    lastCompletion: null,
    currentTurn: null,
    nextTurn: null,
  };

  const completedChore: Chore = {
    id: choreId5,
    householdId: hhId,
    name: 'Water plants',
    recurrenceUnit: 'day',
    interval: 1,
    anchorDate: '2026-12-01',
    rotationOrder: [user1, user2],
    rotationOffset: 0,
    assignedTo: null,
    createdBy: user1,
    createdAt: '2026-12-01T10:00:00Z',
    dueDate: '2026-12-04',
    isOverdue: false,
    lastCompletion: {
      id: completionId,
      choreId: choreId5,
      occurrenceDate: todayStr,
      completedBy: user1,
      completedAt: `${todayStr}T14:00:00Z`,
    },
    currentTurn: user2,
    nextTurn: user1,
  };

  const openErrand: Errand = {
    id: errandId1,
    householdId: hhId,
    name: 'Drop off dry cleaning',
    dueDate: null,
    status: 'open',
    addedBy: user1,
    assignedTo: null,
    completedAt: null,
    completedBy: null,
    createdAt: '2026-12-03T09:00:00Z',
  };

  const doneErrand: Errand = {
    id: errandId2,
    householdId: hhId,
    name: 'Pick up hardware store nails',
    dueDate: null,
    status: 'done',
    addedBy: user1,
    assignedTo: user2,
    completedAt: '2026-12-03T11:00:00Z',
    completedBy: user2,
    createdAt: '2026-12-02T09:00:00Z',
  };

  beforeEach(() => {
    activeHouseholdIdSignal.set(hhId);
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    mockApiClient = {
      get: vi.fn(),
      post: vi.fn(),
      request: vi.fn(),
      delete: vi.fn(),
    };

    mockSnackbar = {
      showUndo: vi.fn(),
      show: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ChoresService,
        { provide: QueryClient, useValue: queryClient },
        { provide: ApiClientService, useValue: mockApiClient },
        {
          provide: ActiveHouseholdService,
          useValue: { activeHouseholdId: activeHouseholdIdSignal.asReadonly() },
        },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    service = TestBed.inject(ChoresService);
    vi.spyOn(service, 'getTodayIso').mockReturnValue(todayStr);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    queryClient.clear();
  });

  it('fetches chores and computes time-grouped sections and member names', async () => {
    mockApiClient.get.mockImplementation((path: string) => {
      if (path.endsWith('/members')) return Promise.resolve(mockMembers);
      if (path.endsWith('/chores')) {
        return Promise.resolve([
          overdueChore,
          todayChore,
          thisWeekChore,
          laterChore,
          completedChore,
        ]);
      }
      return Promise.resolve([]);
    });

    const query = service.getChoresQuery();
    await vi.waitFor(() => {
      expect(query.isSuccess()).toBe(true);
      expect(service.members().length).toBe(2);
    });

    expect(service.overdueChores().map((c) => c.id)).toEqual([choreId1]);
    expect(service.todayChores().map((c) => c.id)).toEqual([choreId2]);
    expect(service.thisWeekChores().map((c) => c.id)).toEqual([choreId3]);
    expect(service.laterChores().map((c) => c.id)).toEqual([choreId4]);
    expect(service.completedChores().map((c) => c.id)).toEqual([choreId5]);

    expect(service.todayChores()[0]?.currentAssigneeName).toBe('Alex');
    expect(service.todayChores()[0]?.nextAssigneeName).toBe('Jordan');
    expect(service.thisWeekChores()[0]?.currentAssigneeName).toBe('Jordan');
    expect(service.laterChores()[0]?.currentAssigneeName).toBe('Unassigned');
  });

  it('completes a chore, invalidates cache, and triggers next-assignee Undo toast with revert', async () => {
    queryClient.setQueryData(queryKeys.members(hhId), mockMembers);
    service.getMembersQuery();
    await vi.waitFor(() => {
      expect(service.members().length).toBe(2);
    });

    const completedResponse: Chore = {
      ...todayChore,
      dueDate: '2026-12-04',
      lastCompletion: {
        id: completionId,
        choreId: choreId2,
        occurrenceDate: todayStr,
        completedBy: user1,
        completedAt: `${todayStr}T15:00:00Z`,
      },
      currentTurn: user2,
      nextTurn: user1,
    };

    mockApiClient.post.mockResolvedValue(completedResponse);
    mockApiClient.delete.mockResolvedValue(undefined);
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    await service.completeChore(todayChore);

    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/chores/${choreId2}/complete`,
      {},
      expect.anything(),
    );
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.chores(hhId) });

    expect(mockSnackbar.showUndo).toHaveBeenCalledWith(
      'Completed "Wipe kitchen counters". Next up: Jordan. Tap "Undo" to revert.',
      expect.any(Function),
    );

    const undoCallback = mockSnackbar.showUndo.mock.calls[0]?.[1] as () => void;
    undoCallback();

    await vi.waitFor(() => {
      expect(mockApiClient.delete).toHaveBeenCalledWith(
        `/api/chores/${choreId2}/completions/${completionId}`,
      );
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.chores(hhId) });
  });

  it('creates and updates chores and rejects duplicate rotation members', async () => {
    const detailResponse: ChoreDetail = {
      ...todayChore,
      previewDates: ['2026-12-03', '2026-12-04', '2026-12-05'],
      completions: [],
    };
    mockApiClient.post.mockResolvedValue(detailResponse);
    mockApiClient.request.mockResolvedValue(detailResponse);

    await expect(
      service.createChore({
        name: 'Bad rotation',
        recurrenceUnit: 'week',
        interval: 1,
        anchorDate: todayStr,
        assignment: { type: 'rotation', rotationOrder: [user1, user1] },
      }),
    ).rejects.toThrow();

    await service.createChore({
      name: 'Dishes',
      recurrenceUnit: 'day',
      interval: 1,
      anchorDate: todayStr,
      assignment: { type: 'rotation', rotationOrder: [user1, user2] },
    });

    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/households/${hhId}/chores`,
      expect.objectContaining({ name: 'Dishes' }),
      expect.anything(),
    );

    await service.updateChore(choreId2, { name: 'Dishes updated' });
    expect(mockApiClient.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'PATCH',
        path: `/api/chores/${choreId2}`,
        body: { name: 'Dishes updated' },
      }),
    );
  });

  it('queries errands and handles create, check-off, and delete mutations', async () => {
    mockApiClient.get.mockResolvedValue([openErrand, doneErrand]);
    mockApiClient.post.mockResolvedValue(openErrand);
    mockApiClient.request.mockResolvedValue({ ...openErrand, status: 'done' });
    mockApiClient.delete.mockResolvedValue(undefined);
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const query = service.getErrandsQuery();
    await vi.waitFor(() => {
      expect(query.isSuccess()).toBe(true);
    });

    expect(service.openErrands().map((e) => e.id)).toEqual([errandId1]);
    expect(service.doneErrands().map((e) => e.id)).toEqual([errandId2]);

    await service.createErrand({ name: 'Buy batteries' });
    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/households/${hhId}/errands`,
      { name: 'Buy batteries' },
      expect.anything(),
    );
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.errands(hhId) });

    await service.completeErrand(errandId1, 'done');
    expect(mockApiClient.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'PATCH',
        path: `/api/errands/${errandId1}`,
        body: { status: 'done' },
      }),
    );

    await service.deleteErrand(errandId1);
    expect(mockApiClient.delete).toHaveBeenCalledWith(`/api/errands/${errandId1}`);
  });

  it('partitions chore and errand cache invalidation by activeHouseholdId', async () => {
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    mockApiClient.delete.mockResolvedValue(undefined);

    await service.deleteChore(choreId1);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.chores(hhId) });
    expect(invalidateSpy).not.toHaveBeenCalledWith({ queryKey: queryKeys.chores(hhId2) });

    activeHouseholdIdSignal.set(hhId2);
    await service.deleteErrand(errandId1);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.errands(hhId2) });
  });

  it('handles null household errors, undo failure toast, unknown member fallback, and query caching', async () => {
    mockApiClient.get.mockResolvedValue([]);
    expect(service.isCompleting(choreId1)).toBe(false);
    expect(service.getMemberName('unknown-id')).toBe('Household member');
    expect(service.getMemberName(null)).toBe('Unassigned');

    // Query caching
    const c1 = service.getChoresQuery();
    const c2 = service.getChoresQuery();
    expect(c1).toBe(c2);
    const e1 = service.getErrandsQuery();
    const e2 = service.getErrandsQuery();
    expect(e1).toBe(e2);

    // Undo failure toast
    mockApiClient.post.mockResolvedValueOnce({
      ...todayChore,
      lastCompletion: {
        id: completionId,
        choreId: choreId2,
        occurrenceDate: todayStr,
        completedBy: user1,
        completedAt: `${todayStr}T15:00:00Z`,
      },
    });
    mockApiClient.delete.mockRejectedValueOnce(new Error('undo failed'));
    await service.completeChore(todayChore);
    const undoCb = mockSnackbar.showUndo.mock.calls[0]?.[1] as () => void;
    undoCb();
    await vi.waitFor(() => {
      expect(mockSnackbar.show).toHaveBeenCalledWith('Failed to undo chore completion.');
    });

    // Null household branches
    activeHouseholdIdSignal.set(null);
    await service.getMembersQuery().refetch();
    await service.getChoresQuery().refetch();
    await service.getErrandsQuery().refetch();
    await expect(
      service.createChore({
        name: 'No HH',
        recurrenceUnit: 'day',
        interval: 1,
        anchorDate: todayStr,
        assignment: { type: 'none' },
      }),
    ).rejects.toThrow('No active household selected.');
    await expect(service.createErrand({ name: 'No HH' })).rejects.toThrow(
      'No active household selected.',
    );
    mockApiClient.delete.mockResolvedValue(undefined);
    await service.deleteChore(choreId1);
    await service.deleteErrand(errandId1);
  });

  it('covers sort tie-breakers, stale completion, unknown turns, and missing completionId undo', async () => {
    const yesterday = '2026-12-02';
    const staleCompletedChore: Chore = {
      ...todayChore,
      id: '99999999-1111-4111-8111-111111111111',
      name: 'Alpha Chore',
      dueDate: todayStr,
      lastCompletion: {
        id: 'c-old',
        choreId: '99999999-1111-4111-8111-111111111111',
        occurrenceDate: yesterday,
        completedBy: user1,
        completedAt: `${yesterday}T10:00:00Z`,
      },
      currentTurn: 'unknown-u',
      nextTurn: 'unknown-u2',
    };
    const overdue2: Chore = { ...overdueChore, id: 'c-o2', name: 'Aardvark' };
    const week2: Chore = { ...thisWeekChore, id: 'c-w2', name: 'Aardvark' };
    const later2: Chore = { ...laterChore, id: 'c-l2', name: 'Aardvark' };
    const completed2: Chore = {
      ...completedChore,
      id: 'c-c2',
      name: 'Water plants 2',
      lastCompletion: {
        id: 'c-comp2',
        choreId: 'c-c2',
        occurrenceDate: todayStr,
        completedBy: user1,
        completedAt: `${todayStr}T16:00:00Z`,
      },
    };

    mockApiClient.get.mockImplementation((path: string) => {
      if (path.endsWith('/members')) return Promise.resolve(mockMembers);
      if (path.endsWith('/chores')) {
        return Promise.resolve([
          overdueChore,
          overdue2,
          todayChore,
          staleCompletedChore,
          thisWeekChore,
          week2,
          laterChore,
          later2,
          completedChore,
          completed2,
        ]);
      }
      return Promise.resolve([]);
    });

    const q = service.getChoresQuery();
    await vi.waitFor(() => {
      expect(q.isSuccess()).toBe(true);
      expect(service.overdueChores().length).toBe(2);
    });
    expect(service.todayChores().length).toBe(2);
    expect(service.thisWeekChores().length).toBe(2);
    expect(service.laterChores().length).toBe(2);
    expect(service.completedChores().length).toBe(2);
    expect(service.todayChores()[0]?.nextAssigneeName).toBe('Household member');

    // completeChore when nextTurn/currentTurn/assignedTo/lastCompletion are all null
    const noTurnChore: Chore = {
      ...todayChore,
      nextTurn: null,
      currentTurn: null,
      assignedTo: null,
      lastCompletion: null,
    };
    mockApiClient.post.mockResolvedValueOnce(noTurnChore);
    await service.completeChore(noTurnChore);
    const undoCb = mockSnackbar.showUndo.mock.calls.at(-1)?.[1] as () => void;
    undoCb();
  });

  it('uses inactive query-key sentinels outside HOUSEHOLD_SCOPE when activeHouseholdId is null', () => {
    activeHouseholdIdSignal.set(null);

    const membersQuery = service.getMembersQuery();
    const choresQuery = service.getChoresQuery();
    const errandsQuery = service.getErrandsQuery();
    TestBed.tick();

    expect(membersQuery.isFetching()).toBe(false);
    expect(choresQuery.isFetching()).toBe(false);
    expect(errandsQuery.isFetching()).toBe(false);

    const keys = queryClient
      .getQueryCache()
      .getAll()
      .map((entry) => entry.queryKey);

    expect(keys).toContainEqual(['inactive-members']);
    expect(keys).toContainEqual(['inactive-chores']);
    expect(keys).toContainEqual(['inactive-errands']);
    expect(
      keys.filter((key) => key.includes('none') || (key[0] === 'household' && key[1] === 'none')),
    ).toEqual([]);
  });
});
