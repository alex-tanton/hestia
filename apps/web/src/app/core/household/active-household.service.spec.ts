import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { ActiveHouseholdService, ACTIVE_HOUSEHOLD_STORAGE_KEY } from './active-household.service';
import { ApiClientService } from '../api/api-client.service';
import { HOUSEHOLD_SCOPE } from '../../../lib/api/keys';

describe('ActiveHouseholdService', () => {
  let service: ActiveHouseholdService;
  let mockQueryClient: { removeQueries: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    localStorage.clear();
    mockQueryClient = { removeQueries: vi.fn() };
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('hydrates empty state when localStorage has no saved household', () => {
    TestBed.configureTestingModule({
      providers: [ActiveHouseholdService, { provide: QueryClient, useValue: mockQueryClient }],
    });

    service = TestBed.inject(ActiveHouseholdService);

    expect(service.activeHouseholdId()).toBeNull();
    expect(service.activeHouseholdName()).toBe('No Active Household');
    expect(service.activeHousehold()).toBeNull();
  });

  it('hydrates saved household from localStorage on initialization', () => {
    localStorage.setItem(
      ACTIVE_HOUSEHOLD_STORAGE_KEY,
      JSON.stringify({ id: 'hh-123', name: 'Sunny Villa' }),
    );

    TestBed.configureTestingModule({
      providers: [ActiveHouseholdService, { provide: QueryClient, useValue: mockQueryClient }],
    });

    service = TestBed.inject(ActiveHouseholdService);

    expect(service.activeHouseholdId()).toBe('hh-123');
    expect(service.activeHouseholdName()).toBe('Sunny Villa');
    expect(service.activeHousehold()).toEqual({ id: 'hh-123', name: 'Sunny Villa' });
  });

  it('evicts HOUSEHOLD_SCOPE queries and updates state on switchHousehold(id, name) (NAV-02)', () => {
    TestBed.configureTestingModule({
      providers: [ActiveHouseholdService, { provide: QueryClient, useValue: mockQueryClient }],
    });

    service = TestBed.inject(ActiveHouseholdService);

    service.switchHousehold('hh-456', 'Mountain Retreat');

    expect(mockQueryClient.removeQueries).toHaveBeenCalledWith({ queryKey: HOUSEHOLD_SCOPE });
    expect(service.activeHouseholdId()).toBe('hh-456');
    expect(service.activeHouseholdName()).toBe('Mountain Retreat');
    expect(service.activeHousehold()).toEqual({ id: 'hh-456', name: 'Mountain Retreat' });

    const stored = JSON.parse(localStorage.getItem(ACTIVE_HOUSEHOLD_STORAGE_KEY) ?? '{}') as {
      id: string;
      name: string;
    };
    expect(stored).toEqual({ id: 'hh-456', name: 'Mountain Retreat' });
  });

  it('evicts HOUSEHOLD_SCOPE queries on switchHousehold with object signature', () => {
    TestBed.configureTestingModule({
      providers: [ActiveHouseholdService, { provide: QueryClient, useValue: mockQueryClient }],
    });

    service = TestBed.inject(ActiveHouseholdService);

    service.switchHousehold({ id: 'hh-789', name: 'Beach House' });

    expect(mockQueryClient.removeQueries).toHaveBeenCalledWith({ queryKey: HOUSEHOLD_SCOPE });
    expect(service.activeHouseholdId()).toBe('hh-789');
    expect(service.activeHouseholdName()).toBe('Beach House');
  });

  it('evicts HOUSEHOLD_SCOPE queries and resets signals on clearHousehold', () => {
    localStorage.setItem(
      ACTIVE_HOUSEHOLD_STORAGE_KEY,
      JSON.stringify({ id: 'hh-123', name: 'Sunny Villa' }),
    );

    TestBed.configureTestingModule({
      providers: [ActiveHouseholdService, { provide: QueryClient, useValue: mockQueryClient }],
    });

    service = TestBed.inject(ActiveHouseholdService);
    expect(service.activeHouseholdId()).toBe('hh-123');

    service.clearHousehold();

    expect(mockQueryClient.removeQueries).toHaveBeenCalledWith({ queryKey: HOUSEHOLD_SCOPE });
    expect(service.activeHouseholdId()).toBeNull();
    expect(service.activeHouseholdName()).toBe('No Active Household');
    expect(service.activeHousehold()).toBeNull();
    expect(localStorage.getItem(ACTIVE_HOUSEHOLD_STORAGE_KEY)).toBeNull();
  });

  it('handles corrupt localStorage JSON gracefully', () => {
    localStorage.setItem(ACTIVE_HOUSEHOLD_STORAGE_KEY, '{corrupt');
    TestBed.configureTestingModule({
      providers: [ActiveHouseholdService, { provide: QueryClient, useValue: mockQueryClient }],
    });
    service = TestBed.inject(ActiveHouseholdService);
    expect(service.activeHouseholdId()).toBeNull();
  });

  it('hydrates active household and memberships from /api/users/me', async () => {
    const mockApi = {
      get: vi.fn().mockResolvedValue({
        id: 'u-1',
        email: 'alex@example.com',
        displayName: 'Alex',
        timezone: 'America/New_York',
        activeHouseholdId: 'hh-2',
        quietHours: null,
        householdBillReminders: true,
        isServerOwner: true,
        memberships: [
          {
            householdId: 'hh-1',
            name: 'Oak Street',
            role: 'admin',
            joinedAt: '2026-01-01T00:00:00Z',
            memberCount: 2,
          },
          {
            householdId: 'hh-2',
            name: 'Pine Cabin',
            role: 'member',
            joinedAt: '2026-01-02T00:00:00Z',
            memberCount: 1,
          },
        ],
      }),
      put: vi.fn().mockResolvedValue({}),
    };

    TestBed.configureTestingModule({
      providers: [
        ActiveHouseholdService,
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: ApiClientService, useValue: mockApi },
      ],
    });
    service = TestBed.inject(ActiveHouseholdService);

    await service.hydrateFromServer();

    expect(service.activeHouseholdId()).toBe('hh-2');
    expect(service.activeHouseholdName()).toBe('Pine Cabin');
    expect(service.memberships()).toHaveLength(2);

    await service.selectHousehold('hh-1', 'Oak Street');
    expect(service.activeHouseholdId()).toBe('hh-1');
    expect(mockApi.put).toHaveBeenCalledWith(
      '/api/users/me/active-household',
      { householdId: 'hh-1' },
      expect.anything(),
    );
  });

  it('clears household during hydrateFromServer when memberships list is empty', async () => {
    localStorage.setItem(
      ACTIVE_HOUSEHOLD_STORAGE_KEY,
      JSON.stringify({ id: 'hh-123', name: 'Sunny Villa' }),
    );
    const mockApi = {
      get: vi.fn().mockResolvedValue({
        id: 'u-1',
        email: 'alex@example.com',
        displayName: 'Alex',
        timezone: 'America/New_York',
        activeHouseholdId: null,
        quietHours: null,
        householdBillReminders: true,
        isServerOwner: false,
        memberships: [],
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        ActiveHouseholdService,
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: ApiClientService, useValue: mockApi },
      ],
    });
    service = TestBed.inject(ActiveHouseholdService);

    await service.hydrateFromServer();
    expect(service.activeHouseholdId()).toBeNull();
  });

  it('falls back to first membership when activeHouseholdId is null during hydrateFromServer', async () => {
    const mockApi = {
      get: vi.fn().mockResolvedValue({
        id: 'u-1',
        email: 'alex@example.com',
        displayName: 'Alex',
        timezone: 'America/New_York',
        activeHouseholdId: null,
        quietHours: null,
        householdBillReminders: true,
        isServerOwner: false,
        memberships: [
          {
            householdId: 'hh-9',
            name: 'Maple House',
            role: 'admin',
            joinedAt: '2026-01-01T00:00:00Z',
            memberCount: 1,
          },
        ],
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        ActiveHouseholdService,
        { provide: QueryClient, useValue: mockQueryClient },
        { provide: ApiClientService, useValue: mockApi },
      ],
    });
    service = TestBed.inject(ActiveHouseholdService);

    await service.hydrateFromServer();
    expect(service.activeHouseholdId()).toBe('hh-9');
    expect(service.activeHouseholdName()).toBe('Maple House');
  });
});
