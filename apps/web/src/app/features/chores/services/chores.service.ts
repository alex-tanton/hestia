import {
  Injectable,
  Injector,
  computed,
  inject,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { QueryClient, injectQuery, type CreateQueryResult } from '@tanstack/angular-query';
import {
  choreDetailSchema,
  choreListSchema,
  choreSchema,
  createChoreRequestSchema,
  createErrandRequestSchema,
  errandListSchema,
  errandSchema,
  memberListSchema,
  updateChoreRequestSchema,
  updateErrandRequestSchema,
  type Chore,
  type ChoreDetail,
  type CreateChoreRequest,
  type CreateErrandRequest,
  type Errand,
  type Member,
  type UpdateChoreRequest,
} from '@hestia/shared';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { queryKeys } from '../../../../lib/api/keys';

export interface ChoreView extends Chore {
  isCompleted: boolean;
  currentAssigneeId: string | null;
  currentAssigneeName: string;
  nextAssigneeName: string | null;
}

function formatLocalCalendarDate(date: Date): string {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addCalendarDays(baseDateStr: string, days: number): string {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + days);
  return formatLocalCalendarDate(dt);
}

@Injectable({ providedIn: 'root' })
export class ChoresService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly snackbar = inject(SnackbarService);
  private readonly queryClient = inject(QueryClient);
  private readonly injector = inject(Injector);

  private readonly _choresQuery = signal<CreateQueryResult<Chore[]> | null>(null);
  private readonly _errandsQuery = signal<CreateQueryResult<Errand[]> | null>(null);
  private readonly _membersQuery = signal<CreateQueryResult<Member[]> | null>(null);
  private readonly _completingChoreIds = signal<ReadonlySet<string>>(new Set());

  readonly completingChoreIds = this._completingChoreIds.asReadonly();

  readonly members = computed<Member[]>(() => this._membersQuery()?.data() ?? []);

  private readonly memberNameMap = computed<ReadonlyMap<string, string>>(() => {
    const map = new Map<string, string>();
    for (const member of this.members()) {
      map.set(member.userId, member.displayName);
    }
    return map;
  });

  readonly choreViews = computed<ChoreView[]>(() => {
    const data = this._choresQuery()?.data() ?? [];
    const today = this.getTodayIso();
    const names = this.memberNameMap();

    return data.map((chore) => {
      const isCompleted =
        chore.lastCompletion !== null &&
        (chore.lastCompletion.occurrenceDate >= today ||
          formatLocalCalendarDate(new Date(chore.lastCompletion.completedAt)) === today);

      const currentAssigneeId = chore.currentTurn ?? chore.assignedTo ?? null;
      const currentAssigneeName = currentAssigneeId
        ? (names.get(currentAssigneeId) ?? 'Household member')
        : 'Unassigned';

      const nextAssigneeName = chore.nextTurn
        ? (names.get(chore.nextTurn) ?? 'Household member')
        : null;

      return {
        ...chore,
        isCompleted,
        currentAssigneeId,
        currentAssigneeName,
        nextAssigneeName,
      };
    });
  });

  readonly overdueChores = computed<ChoreView[]>(() =>
    this.choreViews()
      .filter((c) => !c.isCompleted && c.isOverdue)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.name.localeCompare(b.name)),
  );

  readonly todayChores = computed<ChoreView[]>(() => {
    const today = this.getTodayIso();
    return this.choreViews()
      .filter((c) => !c.isCompleted && !c.isOverdue && c.dueDate === today)
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  readonly thisWeekChores = computed<ChoreView[]>(() => {
    const today = this.getTodayIso();
    const weekEnd = addCalendarDays(today, 7);
    return this.choreViews()
      .filter((c) => !c.isCompleted && !c.isOverdue && c.dueDate > today && c.dueDate <= weekEnd)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.name.localeCompare(b.name));
  });

  readonly laterChores = computed<ChoreView[]>(() => {
    const weekEnd = addCalendarDays(this.getTodayIso(), 7);
    return this.choreViews()
      .filter((c) => !c.isCompleted && !c.isOverdue && c.dueDate > weekEnd)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.name.localeCompare(b.name));
  });

  readonly completedChores = computed<ChoreView[]>(() =>
    this.choreViews()
      .filter((c) => c.isCompleted)
      .sort((a, b) =>
        (b.lastCompletion?.completedAt ?? '').localeCompare(a.lastCompletion?.completedAt ?? ''),
      ),
  );

  readonly openErrands = computed<Errand[]>(() =>
    (this._errandsQuery()?.data() ?? [])
      .filter((e) => e.status === 'open')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );

  readonly doneErrands = computed<Errand[]>(() =>
    (this._errandsQuery()?.data() ?? [])
      .filter((e) => e.status === 'done')
      .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '')),
  );

  getTodayIso(): string {
    return formatLocalCalendarDate(new Date());
  }

  isCompleting(choreId: string): boolean {
    return this._completingChoreIds().has(choreId);
  }

  getMemberName(userId: string | null): string {
    if (!userId) return 'Unassigned';
    return this.memberNameMap().get(userId) ?? 'Household member';
  }

  getMembersQuery(): CreateQueryResult<Member[]> {
    const existing = this._membersQuery();
    if (existing) return existing;

    const query = runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.members(hhId) : (['inactive-members'] as const),
          enabled: Boolean(hhId),
          queryFn: ({ signal: abortSignal }) =>
            this.api.get(`/api/households/${hhId ?? ''}/members`, memberListSchema, abortSignal),
        };
      }),
    );

    this._membersQuery.set(query);
    return query;
  }

  getChoresQuery(): CreateQueryResult<Chore[]> {
    this.getMembersQuery();
    const existing = this._choresQuery();
    if (existing) return existing;

    const query = runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.chores(hhId) : (['inactive-chores'] as const),
          enabled: Boolean(hhId),
          queryFn: ({ signal: abortSignal }) =>
            this.api.get(`/api/households/${hhId ?? ''}/chores`, choreListSchema, abortSignal),
        };
      }),
    );

    this._choresQuery.set(query);
    return query;
  }

  getErrandsQuery(): CreateQueryResult<Errand[]> {
    const existing = this._errandsQuery();
    if (existing) return existing;

    const query = runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.errands(hhId) : (['inactive-errands'] as const),
          enabled: Boolean(hhId),
          queryFn: ({ signal: abortSignal }) =>
            this.api.get(`/api/households/${hhId ?? ''}/errands`, errandListSchema, abortSignal),
        };
      }),
    );

    this._errandsQuery.set(query);
    return query;
  }

  async completeChore(chore: Chore): Promise<Chore> {
    const next = new Set(this._completingChoreIds());
    next.add(chore.id);
    this._completingChoreIds.set(next);

    try {
      const updated = await this.api.post(`/api/chores/${chore.id}/complete`, {}, choreSchema);
      await this.invalidateChores(chore.id);

      const nextTurnId = chore.nextTurn ?? updated.currentTurn ?? updated.assignedTo;
      const nextAssigneeName = this.getMemberName(nextTurnId);
      const completionId = updated.lastCompletion?.id;

      this.snackbar.showUndo(
        `Completed "${chore.name}". Next up: ${nextAssigneeName}. Tap "Undo" to revert.`,
        () => {
          if (completionId) {
            void this.undoChoreCompletion(chore.id, completionId).catch(() => {
              this.snackbar.show('Failed to undo chore completion.');
            });
          }
        },
      );

      return updated;
    } finally {
      const updatedSet = new Set(this._completingChoreIds());
      updatedSet.delete(chore.id);
      this._completingChoreIds.set(updatedSet);
    }
  }

  async undoChoreCompletion(choreId: string, completionId: string): Promise<void> {
    await this.api.delete(`/api/chores/${choreId}/completions/${completionId}`);
    await this.invalidateChores(choreId);
  }

  async createChore(req: CreateChoreRequest): Promise<ChoreDetail> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) {
      throw new Error('No active household selected.');
    }
    const validated = createChoreRequestSchema.parse(req);
    const created = await this.api.post(
      `/api/households/${hhId}/chores`,
      validated,
      choreDetailSchema,
    );
    await this.invalidateChores();
    return created;
  }

  async updateChore(id: string, req: UpdateChoreRequest): Promise<ChoreDetail> {
    const validated = updateChoreRequestSchema.parse(req);
    const updated = await this.api.request({
      method: 'PATCH',
      path: `/api/chores/${id}`,
      schema: choreDetailSchema,
      body: validated,
    });
    await this.invalidateChores(id);
    return updated;
  }

  async deleteChore(id: string): Promise<void> {
    await this.api.delete(`/api/chores/${id}`);
    const hhId = this.household.activeHouseholdId();
    if (hhId) {
      this.queryClient.removeQueries({ queryKey: queryKeys.chore(hhId, id) });
      await this.queryClient.invalidateQueries({ queryKey: queryKeys.chores(hhId) });
    }
  }

  async createErrand(req: CreateErrandRequest): Promise<Errand> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) {
      throw new Error('No active household selected.');
    }
    const validated = createErrandRequestSchema.parse(req);
    const created = await this.api.post(`/api/households/${hhId}/errands`, validated, errandSchema);
    await this.invalidateErrands();
    return created;
  }

  async completeErrand(errandId: string, status: 'open' | 'done' = 'done'): Promise<Errand> {
    const body = updateErrandRequestSchema.parse({ status });
    const updated = await this.api.request({
      method: 'PATCH',
      path: `/api/errands/${errandId}`,
      schema: errandSchema,
      body,
    });
    await this.invalidateErrands();
    return updated;
  }

  async deleteErrand(errandId: string): Promise<void> {
    await this.api.delete(`/api/errands/${errandId}`);
    await this.invalidateErrands();
  }

  private async invalidateChores(choreId?: string): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) return;
    await this.queryClient.invalidateQueries({ queryKey: queryKeys.chores(hhId) });
    if (choreId) {
      await this.queryClient.invalidateQueries({ queryKey: queryKeys.chore(hhId, choreId) });
    }
  }

  private async invalidateErrands(): Promise<void> {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) return;
    await this.queryClient.invalidateQueries({ queryKey: queryKeys.errands(hhId) });
  }
}
