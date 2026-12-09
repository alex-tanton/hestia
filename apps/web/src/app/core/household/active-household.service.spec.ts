import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@tanstack/angular-query';
import { ActiveHouseholdService, ACTIVE_HOUSEHOLD_STORAGE_KEY } from './active-household.service';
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
});
