import { vi } from 'vitest';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MatIconRegistry } from '@angular/material/icon';
import { PushPreferencesComponent } from './components/push-preferences.component';
import { DomSanitizer } from '@angular/platform-browser';
import { MatDialog } from '@angular/material/dialog';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { BreakpointObserver } from '@angular/cdk/layout';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatButtonToggleGroupHarness } from '@angular/material/button-toggle/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatChipHarness } from '@angular/material/chips/testing';
import { MatOptionHarness } from '@angular/material/core/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSlideToggleHarness } from '@angular/material/slide-toggle/testing';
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
import {
  createMockBreakpointObserver,
  type MockBreakpointController,
} from '../../testing/breakpoint.mock';
import { MemberInviteDialogComponent } from './components/member-invite-dialog.component';
import {
  DangerZoneDialogComponent,
  type DangerZoneDialogData,
} from './components/danger-zone-dialog.component';

describe('SettingsComponent', () => {
  let fixture: ComponentFixture<SettingsComponent>;
  let loader: HarnessLoader;
  let rootLoader: HarnessLoader;
  let breakpointMock: MockBreakpointController;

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

  beforeEach(async () => {
    localStorage.removeItem('hestia-theme');
    document.documentElement.classList.remove('dark-theme');
    permissionStatusSignal.set('granted');
    breakpointMock = createMockBreakpointObserver('desktop');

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

    await TestBed.configureTestingModule({
      imports: [SettingsComponent],
      providers: [
        provideRouter([]),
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
        { provide: BreakpointObserver, useValue: breakpointMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  });

  afterEach(() => {
    localStorage.removeItem('hestia-theme');
    document.documentElement.classList.remove('dark-theme');
    vi.restoreAllMocks();
  });

  it('renders 6 categorized surface cards with h2 Household Settings title and zero h1', async () => {
    const h2 = (fixture.nativeElement as HTMLElement).querySelector('h2.settings-title');
    expect(h2?.textContent).toContain('Household Settings');
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')).toBeNull();

    const cards = await loader.getAllHarnesses(MatCardHarness);
    expect(cards.length).toBe(6);
    expect(await cards[0]!.getTitleText()).toBe('Household Profile');
    expect(await cards[1]!.getTitleText()).toBe('Appearance');
    expect(await cards[2]!.getTitleText()).toBe('Favorite Stores');
    expect(await cards[3]!.getTitleText()).toBe('Push Notifications');
    expect(await cards[4]!.getTitleText()).toBe('Members & Invites');
    expect(await cards[5]!.getTitleText()).toBe('Danger Zone');
  });

  it('switches Appearance preference via MatButtonToggleGroupHarness, updates html.dark-theme, and persists to localStorage', async () => {
    const group = await loader.getHarness(
      MatButtonToggleGroupHarness.with({ selector: '[data-testid="appearance-toggle-group"]' }),
    );
    const toggles = await group.getToggles();
    const texts = await Promise.all(toggles.map((t) => t.getText()));
    expect(texts).toEqual(['System', 'Light', 'Dark']);
    expect(await toggles[0]!.isChecked()).toBe(true);

    await toggles[2]!.check();
    TestBed.tick();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
    expect(localStorage.getItem('hestia-theme')).toBe('dark');

    await toggles[1]!.check();
    TestBed.tick();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
    expect(localStorage.getItem('hestia-theme')).toBe('light');

    await toggles[0]!.check();
    TestBed.tick();
    fixture.detectChanges();
    expect(localStorage.getItem('hestia-theme')).toBe('auto');
  });

  it('updates timezone via MatSelectHarness and saves household profile', async () => {
    const tzField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Timezone' }),
    );
    const tzSelect = await tzField.getControl(MatSelectHarness);
    await tzSelect?.open();
    const options = await rootLoader.getAllHarnesses(MatOptionHarness);
    const texts = await Promise.all(options.map((o) => o.getText()));
    const utcIdx = texts.findIndex((t) => t === 'UTC');
    await options[utcIdx]?.click();

    const saveBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Save Household Settings' }),
    );
    await saveBtn.click();

    expect(mockSettingsService.updateHouseholdProfile).toHaveBeenCalledWith(
      expect.objectContaining({ timezone: 'UTC' }),
    );
  });

  it('renders push status banner and all 7 notification preference toggles', async () => {
    const pushCard = await loader.getHarness(
      MatCardHarness.with({ selector: '[data-testid="card-push-notifications"]' }),
    );
    expect(await pushCard.getText()).toContain('Push active on this device');
    expect(await pushCard.getText()).toContain('Send Test Notification');

    const toggles = await loader.getAllHarnesses(MatSlideToggleHarness);
    expect(toggles.length).toBe(7);

    permissionStatusSignal.set('denied');
    fixture.detectChanges();
    expect(await pushCard.getText()).toContain('Push disabled in browser settings');
  });

  it('triggers WebPushService preference update when a slide toggle changes', async () => {
    const toggles = await loader.getAllHarnesses(MatSlideToggleHarness);
    const labels = await Promise.all(toggles.map((t) => t.getAriaLabel()));
    const choreIdx = labels.findIndex((l) => l === 'Toggle notifications for Chore due alerts');
    expect(choreIdx).toBeGreaterThanOrEqual(0);

    await toggles[choreIdx]!.toggle();

    expect(mockWebPushService.updateNotificationPreference).toHaveBeenCalledWith('chore_due', true);
  });

  it('displays member roster with role chips and opens responsive invite modal', async () => {
    const membersCard = await loader.getHarness(
      MatCardHarness.with({ selector: '[data-testid="card-members-invites"]' }),
    );
    const cardText = await membersCard.getText();
    expect(cardText).toContain('Alex Rivera');
    expect(cardText).toContain('Jordan Lee');

    const chips = await loader.getAllHarnesses(MatChipHarness);
    const chipTexts = await Promise.all(chips.map((c) => c.getText()));
    expect(chipTexts).toContain('Admin');
    expect(chipTexts).toContain('Member');

    const inviteBtn = await membersCard.getHarness(
      MatButtonHarness.with({ text: 'Invite Member' }),
    );
    expect(await inviteBtn.isDisabled()).toBe(false);

    fixture.componentInstance.openInviteModal();
    expect(mockDialog.open).toHaveBeenCalledWith(
      MemberInviteDialogComponent,
      expect.objectContaining({ width: '560px' }),
    );

    breakpointMock.setMatches('mobile');
    fixture.componentInstance.openInviteModal();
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

    const inviteLoader = TestbedHarnessEnvironment.loader(inviteFixture);
    const linkField = await inviteLoader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: 'Invite Link' }),
    );
    const linkInput = await linkField.getControl(MatInputHarness);
    expect(await linkInput?.getValue()).toBe('https://hestia.aberrance.app/join/ABCD2345');

    const copyCodeBtn = await inviteLoader.getHarness(
      MatButtonHarness.with({
        selector: 'button[aria-label="Copy household invite code to clipboard"]',
      }),
    );
    await copyCodeBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(writeTextMock).toHaveBeenCalledWith('ABCD2345');
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Household invite credentials copied to clipboard.',
    );
  });

  it('opens DangerZoneDialogComponent when Leave or Delete Household is clicked', async () => {
    const leaveBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Leave Household' }));
    await leaveBtn.click();
    const leaveCall = mockDialog.open.mock.calls[0] as
      [unknown, { data: DangerZoneDialogData }] | undefined;
    expect(leaveCall?.[0]).toBe(DangerZoneDialogComponent);
    expect(leaveCall?.[1].data.title).toBe('Leave Household');
    expect(leaveCall?.[1].data.confirmLabel).toBe('Leave Household');
    expect(leaveCall?.[1].data.isDestructive).toBe(true);

    const deleteBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Delete Household' }));
    await deleteBtn.click();
    const deleteCall = mockDialog.open.mock.calls[1] as
      [unknown, { data: DangerZoneDialogData }] | undefined;
    expect(deleteCall?.[0]).toBe(DangerZoneDialogComponent);
    expect(deleteCall?.[1].data.title).toBe('Delete Household');
    expect(deleteCall?.[1].data.confirmLabel).toBe('Delete Household');
    expect(deleteCall?.[1].data.isDestructive).toBe(true);
  });

  it('executes leave/delete household, mobile invite sheet, and favorite store add/remove', async () => {
    const comp = fixture.componentInstance;

    // Mobile invite modal
    breakpointMock.setMatches('mobile');
    comp.openInviteModal();
    expect(mockBottomSheet.open).toHaveBeenCalled();

    // Add & remove favorite store + error handling
    mockSettingsService.addFavoriteStore.mockResolvedValueOnce({
      id: 'f1',
      merchantId: 'm1',
      merchantName: 'No Frills',
    });
    const merchant = { merchantId: 'm1', name: 'No Frills', logoUrl: null, isFavorite: false };
    await comp.onAddStore(merchant);
    expect(mockSettingsService.addFavoriteStore).toHaveBeenCalled();

    mockSettingsService.addFavoriteStore.mockRejectedValueOnce(new Error('fail'));
    await comp.onAddStore(merchant);

    mockSettingsService.removeFavoriteStore.mockResolvedValueOnce(undefined);
    await comp.onRemoveStore('m1');
    expect(mockSettingsService.removeFavoriteStore).toHaveBeenCalledWith('m1');

    mockSettingsService.removeFavoriteStore.mockRejectedValueOnce(new Error('fail'));
    await comp.onRemoveStore('m1');

    // Confirmed leave & delete
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    mockDialog.open.mockReturnValue({
      afterClosed: () => ({
        subscribe: (cb: (val: boolean) => void) => {
          cb(true);
        },
      }),
    });
    mockSettingsService.leaveHousehold.mockResolvedValueOnce(undefined);
    comp.confirmLeaveHousehold();
    expect(mockSettingsService.leaveHousehold).toHaveBeenCalled();

    mockSettingsService.deleteHousehold.mockResolvedValueOnce(undefined);
    comp.confirmDeleteHousehold();
    expect(mockSettingsService.deleteHousehold).toHaveBeenCalledWith('Maple House');

    // Error paths for profile save, leave/delete, and null profile guard
    mockSettingsService.updateHouseholdProfile.mockRejectedValueOnce(new Error('save fail'));
    await comp.onSaveProfile();
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Failed to save profile: Could not update household settings.',
    );

    mockSettingsService.leaveHousehold.mockRejectedValueOnce(new Error('leave fail'));
    comp.confirmLeaveHousehold();
    await new Promise((r) => setTimeout(r, 0));

    mockSettingsService.deleteHousehold.mockRejectedValueOnce(new Error('del fail'));
    comp.confirmDeleteHousehold();
    await new Promise((r) => setTimeout(r, 0));

    // Profile loading guard & savingProfile re-entrancy guard
    comp.savingProfile.set(true);
    await comp.onSaveProfile();
    mockHousehold.set(null);
    comp.householdName.set('');
    comp.confirmLeaveHousehold();
    comp.confirmDeleteHousehold();
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Household profile is still loading. Please try again.',
    );

    // PushPreferencesComponent Send Test Notification (success + error + guard)
    const pushPrefs = fixture.debugElement.query(By.directive(PushPreferencesComponent))
      .componentInstance as PushPreferencesComponent;
    mockWebPushService.sendTestNotification.mockResolvedValueOnce(undefined);
    await pushPrefs.onSendTestNotification();
    expect(mockWebPushService.sendTestNotification).toHaveBeenCalled();

    mockWebPushService.sendTestNotification.mockRejectedValueOnce(new Error('push fail'));
    await pushPrefs.onSendTestNotification();
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Failed to send test notification: Web Push service was unable to deliver test alert.',
    );

    pushPrefs.sendingTest.set(true);
    await pushPrefs.onSendTestNotification();
    pushPrefs.sendingTest.set(false);
  });
});
