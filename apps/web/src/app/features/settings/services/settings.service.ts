import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import { QueryClient, injectQuery, type CreateQueryResult } from '@tanstack/angular-query';
import {
  addFavoriteStoreRequestSchema,
  createdInviteSchema,
  departRequestSchema,
  departResultSchema,
  favoriteStoreListSchema,
  favoriteStoreSchema,
  householdSchema,
  memberListSchema,
  merchantsResponseSchema,
  updateHouseholdRequestSchema,
  type AddFavoriteStoreRequest,
  type CreatedInvite,
  type DepartRequest,
  type DepartResult,
  type FavoriteStore,
  type Household,
  type Member,
  type MerchantsResponse,
  type UpdateHouseholdRequest,
} from '@hestia/shared';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { HOUSEHOLD_SCOPE, queryKeys } from '../../../../lib/api/keys';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly queryClient = inject(QueryClient);
  private readonly injector = inject(Injector);

  getHouseholdProfileQuery(): CreateQueryResult<Household | null> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.household(hhId) : (['household', 'inactive'] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) return null;
            return this.api.get(`/api/households/${hhId}`, householdSchema, signal);
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  async updateHouseholdProfile(req: UpdateHouseholdRequest): Promise<Household> {
    const hhId = this.requireActiveHouseholdId();
    const body = updateHouseholdRequestSchema.parse(req);

    const updated = await this.api.request({
      method: 'PATCH',
      path: `/api/households/${hhId}`,
      schema: householdSchema,
      body,
    });

    if (body.name && body.name !== this.household.activeHouseholdName()) {
      this.household.switchHousehold(hhId, updated.name);
    }

    await Promise.all([
      this.queryClient.invalidateQueries({ queryKey: queryKeys.household(hhId) }),
      this.queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
    ]);

    return updated;
  }

  getMembersQuery(): CreateQueryResult<Member[]> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.members(hhId) : (['members', 'inactive'] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) return [];
            return this.api.get(`/api/households/${hhId}/members`, memberListSchema, signal);
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  getFavoriteStoresQuery(): CreateQueryResult<FavoriteStore[]> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId
            ? ([...HOUSEHOLD_SCOPE, hhId, 'favorite-stores'] as const)
            : (['favorite-stores', 'inactive'] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) return [];
            return this.api.get(
              `/api/households/${hhId}/favorite-stores`,
              favoriteStoreListSchema,
              signal,
            );
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  getMerchantsQuery(): CreateQueryResult<MerchantsResponse> {
    return runInInjectionContext(this.injector, () =>
      injectQuery(() => {
        const hhId = this.household.activeHouseholdId();
        return {
          queryKey: hhId ? queryKeys.merchants(hhId) : (['merchants', 'inactive'] as const),
          queryFn: async ({ signal }) => {
            if (!hhId) {
              return { merchants: [], stale: false, refreshing: false, asOf: null };
            }
            return this.api.get(
              `/api/households/${hhId}/merchants`,
              merchantsResponseSchema,
              signal,
            );
          },
          enabled: !!hhId,
        };
      }),
    );
  }

  async addFavoriteStore(req: AddFavoriteStoreRequest): Promise<FavoriteStore> {
    const hhId = this.requireActiveHouseholdId();
    const body = addFavoriteStoreRequestSchema.parse(req);
    const created = await this.api.post(
      `/api/households/${hhId}/favorite-stores`,
      body,
      favoriteStoreSchema,
    );

    await Promise.all([
      this.queryClient.invalidateQueries({
        queryKey: [...HOUSEHOLD_SCOPE, hhId, 'favorite-stores'],
      }),
      this.queryClient.invalidateQueries({ queryKey: queryKeys.merchants(hhId) }),
      this.queryClient.invalidateQueries({ queryKey: [...HOUSEHOLD_SCOPE, hhId, 'flyers'] }),
    ]);

    return created;
  }

  async removeFavoriteStore(storeId: string): Promise<void> {
    const hhId = this.requireActiveHouseholdId();
    await this.api.delete(`/api/households/${hhId}/favorite-stores/${storeId}`);

    await Promise.all([
      this.queryClient.invalidateQueries({
        queryKey: [...HOUSEHOLD_SCOPE, hhId, 'favorite-stores'],
      }),
      this.queryClient.invalidateQueries({ queryKey: queryKeys.merchants(hhId) }),
      this.queryClient.invalidateQueries({ queryKey: [...HOUSEHOLD_SCOPE, hhId, 'flyers'] }),
    ]);
  }

  async createInvite(): Promise<CreatedInvite> {
    const hhId = this.requireActiveHouseholdId();
    const created = await this.api.post(`/api/households/${hhId}/invites`, {}, createdInviteSchema);

    await this.queryClient.invalidateQueries({ queryKey: queryKeys.invites(hhId) });
    return created;
  }

  async leaveHousehold(req: DepartRequest = { reassignments: {} }): Promise<DepartResult> {
    const hhId = this.requireActiveHouseholdId();
    const body = departRequestSchema.parse(req);
    const result = await this.api.post(`/api/households/${hhId}/leave`, body, departResultSchema);

    this.household.clearHousehold();
    await this.queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    return result;
  }

  async deleteHousehold(confirmName: string): Promise<DepartResult> {
    const hhId = this.requireActiveHouseholdId();
    const body = departRequestSchema.parse({ reassignments: {}, confirmName });
    const result = await this.api.post(`/api/households/${hhId}/leave`, body, departResultSchema);

    this.household.clearHousehold();
    await this.queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    return result;
  }

  private requireActiveHouseholdId(): string {
    const hhId = this.household.activeHouseholdId();
    if (!hhId) {
      throw new Error('No active household selected.');
    }
    return hhId;
  }
}
