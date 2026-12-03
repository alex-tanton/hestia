import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MatDialog } from '@angular/material/dialog';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { BreakpointObserver } from '@angular/cdk/layout';
import {
  notificationTypes,
  type CreatedInvite,
  type FavoriteStore,
  type Household,
  type Member,
  type MerchantsResponse,
  type NotificationPreference,
} from '@hestia/shared';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { SettingsComponent } from './settings.component';
import { SettingsService } from './services/settings.service';
import { WebPushService, type PushPermissionStatus } from './services/web-push.service';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { MemberInviteDialogComponent } from './components/member-invite-dialog.component';
import {
  DangerZoneDialogComponent,
  type DangerZoneDialogData,
} from './components/danger-zone-dialog.component';

describe('SettingsComponent', () => {
  let fixture: ComponentFixture<SettingsComponent>;
  let component: SettingsComponent;

  const hhId = '11111111-1111-4111-8111-111111111111';

  const mockHousehold = signal<Household | null>({
    id: hhId,
    name: 'Maple House',
    postalCode: '10001',
    timezone: 'America/New_York',
    role: 'admin',
    joinedAt: '2026-01-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
  });

  const mockMembers = signal<Member[]>([
    {
      userId: '22222222-2222-4222-8222-222222222222',
      displayName: 'Alex Rivera',
      role: 'admin',
      joinedAt: '2026-01-01T00:00:00Z',
    },
    {
      userId: '33333333-3333-4333-8333-333333333333',
      displayName: 'Jordan Lee',
      role: 'member',
      joinedAt: '2026-02-01T00:00:00Z',
    },
  ]);

  const mockFavoriteStores = signal<FavoriteStore[]>([
    {
      id: '44444444-4444-4444-8444-444444444444',
      merchantId: 'm-nofrills',
      merchantName: 'No Frills',
    },
  ]);

  const mockMerchants = signal<MerchantsResponse>({
    merchants: [
      { merchantId: 'm-nofrills', name: 'No Frills', logoUrl: null, isFavorite: true },
      { merchantId: 'm-loblaws', name: 'Loblaws', logoUrl: null, isFavorite: false },
    ],
    stale: false,
    refreshing: false,
    asOf: null,
  });

  const mockPreferences = signal<NotificationPreference[]>(
    notificationTypes.map((type) => ({
      type,
      householdId: type === 'weekly_meal_nudge' ? hhId : null,
      enabled: type === 'bill_due',
    })),
  );

  const permissionStatusSignal = signal<PushPermissionStatus>('granted');

  let mockSettingsService: {
    getHouseholdProfileQuery: ReturnType<typeof vi.fn>;
    updateHouseholdProfile: ReturnType<typeof vi.fn>;
    getMembersQuery: ReturnType<typeof vi.fn>;
    getFavoriteStoresQuery: ReturnType<typeof vi.fn>;
    getMerchantsQuery: ReturnType<typeof vi.fn>;
    addFavoriteStore: ReturnType<typeof vi.fn>;
    removeFavoriteStore: ReturnType<typeof vi.fn>;
    createInvite: ReturnType<typeof vi.fn>;
    leaveHousehold: ReturnType<typeof vi.fn>;
    deleteHousehold: ReturnType<typeof vi.fn>;
  };

  let mockWebPushService: {
    pushPermissionStatus: ReturnType<typeof permissionStatusSignal.asReadonly>;
    getNotificationPreferencesQuery: ReturnType<typeof vi.fn>;
    updateNotificationPreference: ReturnType<typeof vi.fn>;
    sendTestNotification: ReturnType<typeof vi.fn>;
  };

  let mockSnackbar: {
    show: ReturnType<typeof vi.fn>;
  };

  let mockDialog: {
    open: ReturnType<typeof vi.fn>;
  };

  let mockBottomSheet: {
    open: ReturnType<typeof vi.fn>;
  };

  let mockBreakpointObserver: {
    isMatched: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    permissionStatusSignal.set('granted');

    mockSettingsService = {
      getHouseholdProfileQuery: vi.fn(() => ({
        data: mockHousehold,
        isLoading: signal(false),
        isError: signal(false),
      })),
      updateHouseholdProfile: vi.fn().mockResolvedValue(mockHousehold()),
      getMembersQuery: vi.fn(() => ({
        data: mockMembers,
        isLoading: signal(false),
        isError: signal(false),
      })),
      getFavoriteStoresQuery: vi.fn(() => ({
        data: mockFavoriteStores,
        isLoading: signal(false),
        isError: signal(false),
      })),
      getMerchantsQuery: vi.fn(() => ({
        data: mockMerchants,
        isLoading: signal(false),
        isError: signal(false),
      })),
      addFavoriteStore: vi.fn().mockResolvedValue(undefined),
      removeFavoriteStore: vi.fn().mockResolvedValue(undefined),
      createInvite: vi.fn().mockResolvedValue({
        invite: {
          id: '55555555-5555-4555-8555-555555555555',
          createdBy: '22222222-2222-4222-8222-222222222222',
          createdAt: '2026-12-01T00:00:00Z',
          expiresAt: '2026-12-08T00:00:00Z',
        },
        link: 'https://hestia.aberrance.app/join/ABCD2345',
        code: 'ABCD2345',
      } satisfies CreatedInvite),
      leaveHousehold: vi.fn().mockResolvedValue({ householdDeleted: false, promotedUserId: null }),
      deleteHousehold: vi.fn().mockResolvedValue({ householdDeleted: true, promotedUserId: null }),
    };

    mockWebPushService = {
      pushPermissionStatus: permissionStatusSignal.asReadonly(),
      getNotificationPreferencesQuery: vi.fn(() => ({
        data: mockPreferences,
        isLoading: signal(false),
        isError: signal(false),
      })),
      updateNotificationPreference: vi.fn().mockResolvedValue({
        type: 'chore_due',
        householdId: null,
        enabled: true,
      }),
      sendTestNotification: vi.fn().mockResolvedValue(undefined),
    };

    mockSnackbar = {
      show: vi.fn(),
    };

    mockDialog = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => ({
          subscribe: (fn: (v: boolean) => void) => {
            fn(false);
            return { unsubscribe: () => undefined };
          },
        }),
      }),
    };

    mockBottomSheet = {
      open: vi.fn(),
    };

    mockBreakpointObserver = {
      isMatched: vi.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [SettingsComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: SettingsService, useValue: mockSettingsService },
        { provide: WebPushService, useValue: mockWebPushService },
        {
          provide: ActiveHouseholdService,
          useValue: { activeHouseholdId: signal('11111111-1111-4111-8111-111111111111') },
        },
        { provide: SnackbarService, useValue: mockSnackbar },
        { provide: MatDialog, useValue: mockDialog },
        { provide: MatBottomSheet, useValue: mockBottomSheet },
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders 5 categorized surface cards with single-h1 Household Settings title', () => {
    const el = fixture.nativeElement as HTMLElement;
    const h1 = el.querySelector('h1');
    expect(h1?.textContent).toContain('Household Settings');

    expect(el.querySelector('[data-testid="card-household-profile"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="card-favorite-stores"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="card-push-notifications"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="card-members-invites"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="card-danger-zone"]')).toBeTruthy();
  });

  it('renders push status banner and all 7 notification preference toggles', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Push active on this device');
    expect(el.textContent).toContain('Send Test Notification');

    const toggles = el.querySelectorAll('mat-slide-toggle');
    expect(toggles.length).toBe(7);

    permissionStatusSignal.set('denied');
    fixture.detectChanges();
    expect(el.textContent).toContain('Push disabled in browser settings');
  });

  it('triggers WebPushService preference update when a slide toggle changes', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const toggleButton = el.querySelector<HTMLButtonElement>(
      'button[role="switch"][aria-label="Toggle notifications for Chore due alerts"]',
    );
    const toggleFallback = el.querySelector<HTMLElement>(
      '[aria-label="Toggle notifications for Chore due alerts"]',
    );

    const target = toggleButton ?? toggleFallback;
    expect(target).toBeTruthy();
    target?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(mockWebPushService.updateNotificationPreference).toHaveBeenCalledWith('chore_due', true);
  });

  it('displays member roster with role chips and opens invite modal on Invite Member click', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Alex Rivera');
    expect(el.textContent).toContain('Admin');
    expect(el.textContent).toContain('Jordan Lee');
    expect(el.textContent).toContain('Member');

    component.openInviteModal();
    expect(mockDialog.open).toHaveBeenCalledWith(
      MemberInviteDialogComponent,
      expect.objectContaining({ width: '560px' }),
    );

    mockBreakpointObserver.isMatched.mockReturnValue(true);
    component.openInviteModal();
    expect(mockBottomSheet.open).toHaveBeenCalledWith(MemberInviteDialogComponent);
  });

  it('copies invite credentials to clipboard and shows confirmation toast in MemberInviteDialogComponent', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    const inviteFixture = TestBed.createComponent(MemberInviteDialogComponent);
    inviteFixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    inviteFixture.detectChanges();

    const inviteEl = inviteFixture.nativeElement as HTMLElement;
    expect(inviteEl.textContent).toContain('ABCD2345');

    const copyCodeBtn = inviteEl.querySelector<HTMLButtonElement>(
      'button[aria-label="Copy household invite code to clipboard"]',
    );
    expect(copyCodeBtn).toBeTruthy();
    copyCodeBtn?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(writeTextMock).toHaveBeenCalledWith('ABCD2345');
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Household invite credentials copied to clipboard.',
    );
  });

  it('opens DangerZoneDialogComponent when Leave or Delete Household is clicked', () => {
    component.confirmLeaveHousehold();
    const leaveCall = mockDialog.open.mock.calls[0] as
      [unknown, { data: DangerZoneDialogData }] | undefined;
    expect(leaveCall?.[0]).toBe(DangerZoneDialogComponent);
    expect(leaveCall?.[1].data.title).toBe('Leave Household');
    expect(leaveCall?.[1].data.confirmLabel).toBe('Leave Household');
    expect(leaveCall?.[1].data.isDestructive).toBe(true);

    component.confirmDeleteHousehold();
    const deleteCall = mockDialog.open.mock.calls[1] as
      [unknown, { data: DangerZoneDialogData }] | undefined;
    expect(deleteCall?.[0]).toBe(DangerZoneDialogComponent);
    expect(deleteCall?.[1].data.title).toBe('Delete Household');
    expect(deleteCall?.[1].data.confirmLabel).toBe('Delete Household');
    expect(deleteCall?.[1].data.isDestructive).toBe(true);
  });
});
