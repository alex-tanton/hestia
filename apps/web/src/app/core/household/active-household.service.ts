import { Injectable, computed, inject, signal } from '@angular/core';
import { QueryClient } from '@tanstack/angular-query';
import { profileResponseSchema, type Membership } from '@hestia/shared';
import { HOUSEHOLD_SCOPE } from '../../../lib/api/keys';
import { ApiClientService } from '../api/api-client.service';

export const ACTIVE_HOUSEHOLD_STORAGE_KEY = 'hestia-active-household';

export interface ActiveHousehold {
  id: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class ActiveHouseholdService {
  private readonly queryClient = inject(QueryClient);
  private readonly api = inject(ApiClientService, { optional: true });
  private readonly storageKey = ACTIVE_HOUSEHOLD_STORAGE_KEY;

  private readonly initial = this.getInitialState();
  private readonly _activeHouseholdId = signal<string | null>(this.initial.id);
  private readonly _activeHouseholdName = signal<string>(this.initial.name);
  private readonly _memberships = signal<readonly Membership[]>([]);

  readonly activeHouseholdId = this._activeHouseholdId.asReadonly();
  readonly activeHouseholdName = this._activeHouseholdName.asReadonly();
  readonly memberships = this._memberships.asReadonly();
  readonly activeHousehold = computed<ActiveHousehold | null>(() => {
    const id = this.activeHouseholdId();
    return id ? { id, name: this.activeHouseholdName() } : null;
  });

  async hydrateFromServer(): Promise<void> {
    if (!this.api) return;
    try {
      const profile = await this.api.get('/api/users/me', profileResponseSchema);
      this._memberships.set(profile.memberships);

      const target =
        (profile.activeHouseholdId
          ? profile.memberships.find((m) => m.householdId === profile.activeHouseholdId)
          : undefined) ??
        profile.memberships[0] ??
        null;

      if (!target) {
        if (this._activeHouseholdId() !== null) {
          this.clearHousehold();
        }
        return;
      }

      const prevId = this._activeHouseholdId();
      if (prevId !== null && prevId !== target.householdId) {
        this.queryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE });
      }

      this._activeHouseholdId.set(target.householdId);
      this._activeHouseholdName.set(target.name);
      this.persist(target.householdId, target.name);
    } catch {
      // Safe fallback when offline or unauthenticated
    }
  }

  async selectHousehold(id: string, name: string): Promise<void> {
    this.switchHousehold(id, name);
    if (this.api) {
      await this.api.put(
        '/api/users/me/active-household',
        { householdId: id },
        profileResponseSchema,
      );
    }
  }

  switchHousehold(id: string, name: string): void;
  switchHousehold(household: ActiveHousehold): void;
  switchHousehold(idOrHousehold: string | ActiveHousehold, maybeName?: string): void {
    const id = typeof idOrHousehold === 'string' ? idOrHousehold : idOrHousehold.id;
    const name =
      typeof idOrHousehold === 'string' ? (maybeName ?? 'My Household') : idOrHousehold.name;

    // NAV-02 & Pitfall 3: Thoroughly evict all household-scoped queries before setting new household
    this.queryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE });

    this._activeHouseholdId.set(id);
    this._activeHouseholdName.set(name);
    this.persist(id, name);
  }

  private persist(id: string, name: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.storageKey, JSON.stringify({ id, name }));
      }
    } catch {
      // Safe fallback for restricted storage environments
    }
  }

  clearHousehold(): void {
    this.queryClient.removeQueries({ queryKey: HOUSEHOLD_SCOPE });
    this._activeHouseholdId.set(null);
    this._activeHouseholdName.set('No Active Household');

    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(this.storageKey);
      }
    } catch {
      // Safe fallback for restricted storage environments
    }
  }

  private getInitialState(): { id: string | null; name: string } {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(this.storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as { id?: unknown; name?: unknown };
          if (typeof parsed.id === 'string') {
            return {
              id: parsed.id,
              name:
                typeof parsed.name === 'string' && parsed.name.trim() !== ''
                  ? parsed.name
                  : 'My Household',
            };
          }
        }
      }
    } catch {
      // Safe fallback on JSON parse failure or storage quota
    }
    return { id: null, name: 'No Active Household' };
  }
}
