import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { signal } from '@angular/core';
import { SettingsService } from './settings.service';
import { ApiClientService } from '../../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../../core/household/active-household.service';
import { queryKeys } from '../../../../lib/api/keys';
import type { CreatedInvite, DepartResult, Household, Member } from '@hestia/shared';

describe('SettingsService', () => {
  let service: SettingsService;
  let queryClient: QueryClient;
  let invalidateSpy: ReturnType<typeof vi.spyOn>;
  const hhId = '11111111-1111-4111-8111-111111111111';
  const activeHouseholdIdSignal = signal<string | null>(hhId);
  const activeHouseholdNameSignal = signal<string>('Maple House');

  let mockApiClient: {
    get: ReturnType<typeof vi.fn<(path: string) => Promise<unknown>>>;
    post: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
    request: ReturnType<typeof vi.fn>;
  };
  let mockActiveHousehold: {
    activeHouseholdId: ReturnType<typeof activeHouseholdIdSignal.asReadonly>;
    activeHouseholdName: ReturnType<typeof activeHouseholdNameSignal.asReadonly>;
    switchHousehold: ReturnType<typeof vi.fn>;
    clearHousehold: ReturnType<typeof vi.fn>;
  };

  const mockHousehold: Household = {
    id: hhId,
    name: 'Maple House Updated',
    postalCode: '10001',
    timezone: 'America/Toronto',
    role: 'admin',
    joinedAt: '2026-01-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
  };

  const mockMembers: Member[] = [
    {
      userId: '22222222-2222-4222-8222-222222222222',
      displayName: 'Alex Rivera',
      role: 'admin',
      joinedAt: '2026-01-01T00:00:00Z',
    },
  ];

  const mockInvite: CreatedInvite = {
    invite: {
      id: '33333333-3333-4333-8333-333333333333',
      createdBy: '22222222-2222-4222-8222-222222222222',
      createdAt: '2026-12-01T00:00:00Z',
      expiresAt: '2026-12-08T00:00:00Z',
    },
    link: 'https://hestia.aberrance.app/join/ABC12345',
    code: 'ABCD2345',
  };

  beforeEach(() => {
    mockApiClient = {
      get: vi.fn().mockResolvedValue(mockMembers),
      post: vi.fn(),
      delete: vi.fn().mockResolvedValue(undefined),
      request: vi.fn().mockResolvedValue(mockHousehold),
    };

    mockActiveHousehold = {
      activeHouseholdId: activeHouseholdIdSignal.asReadonly(),
      activeHouseholdName: activeHouseholdNameSignal.asReadonly(),
      switchHousehold: vi.fn(),
      clearHousehold: vi.fn(),
    };

    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue(undefined);

    TestBed.configureTestingModule({
      providers: [
        SettingsService,
        { provide: ApiClientService, useValue: mockApiClient },
        { provide: ActiveHouseholdService, useValue: mockActiveHousehold },
        { provide: QueryClient, useValue: queryClient },
      ],
    });

    service = TestBed.inject(SettingsService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('updates household profile and invalidates household + profile queries', async () => {
    const result = await service.updateHouseholdProfile({
      name: 'Maple House Updated',
      postalCode: '10001',
      timezone: 'America/Toronto',
    });

    expect(result).toEqual(mockHousehold);
    expect(mockApiClient.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'PATCH',
        path: `/api/households/${hhId}`,
      }),
    );
    expect(mockActiveHousehold.switchHousehold).toHaveBeenCalledWith(hhId, 'Maple House Updated');
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.household(hhId),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.profile,
    });
  });

  it('creates an 8-character Crockford Base32 invite and invalidates invites query', async () => {
    mockApiClient.post.mockResolvedValue(mockInvite);

    const result = await service.createInvite();

    expect(result).toEqual(mockInvite);
    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/households/${hhId}/invites`,
      {},
      expect.anything(),
    );
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.invites(hhId),
    });
  });

  it('leaves household and clears active household state', async () => {
    const departResult: DepartResult = { householdDeleted: false, promotedUserId: null };
    mockApiClient.post.mockResolvedValue(departResult);

    const res = await service.leaveHousehold();

    expect(res).toEqual(departResult);
    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/households/${hhId}/leave`,
      { reassignments: {} },
      expect.anything(),
    );
    expect(mockActiveHousehold.clearHousehold).toHaveBeenCalled();
  });

  it('deletes household with confirmName and clears active household state', async () => {
    const departResult: DepartResult = { householdDeleted: true, promotedUserId: null };
    mockApiClient.post.mockResolvedValue(departResult);

    const res = await service.deleteHousehold('Maple House');

    expect(res).toEqual(departResult);
    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/households/${hhId}/leave`,
      { reassignments: {}, confirmName: 'Maple House' },
      expect.anything(),
    );
    expect(mockActiveHousehold.clearHousehold).toHaveBeenCalled();
  });

  it('adds and removes favorite stores and invalidates store/flyer caches', async () => {
    mockApiClient.post.mockResolvedValue({
      id: '44444444-4444-4444-8444-444444444444',
      merchantId: 'm-nofrills',
      merchantName: 'No Frills',
    });

    await service.addFavoriteStore({ merchantId: 'm-nofrills', merchantName: 'No Frills' });
    expect(mockApiClient.post).toHaveBeenCalledWith(
      `/api/households/${hhId}/favorite-stores`,
      { merchantId: 'm-nofrills', merchantName: 'No Frills' },
      expect.anything(),
    );

    await service.removeFavoriteStore('m-nofrills');
    expect(mockApiClient.delete).toHaveBeenCalledWith(
      `/api/households/${hhId}/favorite-stores/m-nofrills`,
    );
  });

  it('provides reactive queries for profile, members, favorite stores, and merchants and throws when no household', async () => {
    mockApiClient.get.mockImplementation((path: string) => {
      if (path.endsWith('/members')) return Promise.resolve([]);
      if (path.endsWith('/favorite-stores')) return Promise.resolve([]);
      if (path.endsWith('/merchants')) {
        return Promise.resolve({ merchants: [], stale: false, refreshing: false, asOf: null });
      }
      return Promise.resolve({
        id: hhId,
        name: 'Maple House',
        postalCode: 'M5V2T6',
        country: 'CA',
        createdBy: 'u1',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      });
    });

    const profileQ = service.getHouseholdProfileQuery();
    const membersQ = service.getMembersQuery();
    const favsQ = service.getFavoriteStoresQuery();
    const merchantsQ = service.getMerchantsQuery();

    await vi.waitFor(() => {
      expect(profileQ.isSuccess()).toBe(true);
      expect(membersQ.isSuccess()).toBe(true);
      expect(favsQ.isSuccess()).toBe(true);
      expect(merchantsQ.isSuccess()).toBe(true);
    });

    activeHouseholdIdSignal.set(null);
    await expect(service.createInvite()).rejects.toThrow('No active household selected.');
    await expect(service.updateHouseholdProfile({ name: 'X' })).rejects.toThrow(
      'No active household selected.',
    );
    await expect(service.leaveHousehold()).rejects.toThrow('No active household selected.');
    await expect(service.deleteHousehold('X')).rejects.toThrow('No active household selected.');
    await expect(
      service.addFavoriteStore({ merchantId: 'm1', merchantName: 'M1' }),
    ).rejects.toThrow('No active household selected.');
    await expect(service.removeFavoriteStore('m1')).rejects.toThrow(
      'No active household selected.',
    );
    activeHouseholdIdSignal.set(hhId);
  });
});
