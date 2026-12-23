import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { expect } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { MatToolbarHarness } from '@angular/material/toolbar/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatBottomSheetHarness } from '@angular/material/bottom-sheet/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { TopBarComponent } from './top-bar.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { OfflineQueueService, SyncStatus } from '../../core/offline/offline-queue.service';

describe('TopBarComponent', () => {
  let statusSignal: ReturnType<typeof signal<SyncStatus>>;
  let isOfflineSignal: ReturnType<typeof signal<boolean>>;
  let householdNameSignal: ReturnType<typeof signal<string>>;

  beforeEach(() => {
    statusSignal = signal<SyncStatus>('idle');
    isOfflineSignal = signal<boolean>(false);
    householdNameSignal = signal<string>('Our Family');

    TestBed.configureTestingModule({
      imports: [TopBarComponent, MatBottomSheetModule],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        {
          provide: OfflineQueueService,
          useValue: {
            syncStatus: statusSignal,
            isOffline: isOfflineSignal,
            pendingCount: signal(0),
            triggerSync: () => Promise.resolve(),
          },
        },
        {
          provide: ActiveHouseholdService,
          useValue: {
            activeHouseholdName: householdNameSignal,
            activeHouseholdId: signal('h-1'),
            activeHousehold: signal({ id: 'h-1', name: 'Our Family' }),
            memberships: signal([]),
            selectHousehold: () => Promise.resolve(),
          },
        },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });
  });

  const createComponent = (inputs: {
    title: string;
    isMobile: boolean;
    isElevated?: boolean;
    householdName?: string;
  }) => {
    const fixture = TestBed.createComponent(TopBarComponent);
    fixture.componentRef.setInput('title', inputs.title);
    fixture.componentRef.setInput('isMobile', inputs.isMobile);
    if (inputs.isElevated !== undefined) {
      fixture.componentRef.setInput('isElevated', inputs.isElevated);
    }
    if (inputs.householdName !== undefined) {
      fixture.componentRef.setInput('householdName', inputs.householdName);
    }
    fixture.detectChanges();
    return fixture;
  };

  it('strictly renders single <h1> heading displaying the active screen title inside MatToolbar (NAV-02, D-10)', async () => {
    const fixture = createComponent({
      title: 'Meal Planner',
      isMobile: false,
    });
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const toolbar = await loader.getHarness(MatToolbarHarness);
    const rows = await toolbar.getRowsAsText();
    expect(rows[0]).toContain('Meal Planner');

    const compiled = fixture.nativeElement as HTMLElement;
    const headings = compiled.querySelectorAll('h1');
    expect(headings).toHaveLength(1);
    expect(headings[0]!.textContent).toContain('Meal Planner');
    expect(headings[0]!.classList.contains('top-bar-title')).toBe(true);
  });

  it('applies elevated class on MatToolbar when isElevated input is true (D-09)', async () => {
    const fixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
      isElevated: false,
    });
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const toolbar = await loader.getHarness(MatToolbarHarness);
    const host = await toolbar.host();
    expect(await host.hasClass('elevated')).toBe(false);

    fixture.componentRef.setInput('isElevated', true);
    fixture.detectChanges();

    expect(await host.hasClass('elevated')).toBe(true);
  });

  it('renders Settings icon button with aria-label on mobile and omits it on desktop (D-01, D-11)', async () => {
    const mobileFixture = createComponent({
      title: 'Dashboard',
      isMobile: true,
    });
    const mobileLoader = TestbedHarnessEnvironment.loader(mobileFixture);

    const mobileSettingsBtn = await mobileLoader.getHarnessOrNull(
      MatButtonHarness.with({ selector: 'a[aria-label="Open settings"]' }),
    );
    expect(mobileSettingsBtn).not.toBeNull();

    const desktopFixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
    });
    const desktopLoader = TestbedHarnessEnvironment.loader(desktopFixture);

    const desktopSettingsBtn = await desktopLoader.getHarnessOrNull(
      MatButtonHarness.with({ selector: 'a[aria-label="Open settings"]' }),
    );
    expect(desktopSettingsBtn).toBeNull();
  });

  it('opens MatBottomSheet on mobile and MatMenu on desktop for household switcher (D-03)', async () => {
    const mobileFixture = createComponent({
      title: 'Dashboard',
      isMobile: true,
    });
    const mobileLoader = TestbedHarnessEnvironment.loader(mobileFixture);
    const mobileRootLoader = TestbedHarnessEnvironment.documentRootLoader(mobileFixture);

    const mobileSwitcher = await mobileLoader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Switch active household"]' }),
    );
    await mobileSwitcher.click();

    const sheet = await mobileRootLoader.getHarness(MatBottomSheetHarness);
    expect(sheet).toBeTruthy();
    await sheet.dismiss();

    const desktopFixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
    });
    const desktopLoader = TestbedHarnessEnvironment.loader(desktopFixture);

    const menu = await desktopLoader.getHarness(MatMenuHarness);
    await menu.open();
    const items = await menu.getItems();
    expect(items).toHaveLength(2);
    expect(await items[0]!.getText()).toContain('No other households');
    expect(await items[1]!.getText()).toContain('Manage Household Group');
    await menu.close();
  });

  it('renders offline status pill and opens OfflineStatusSheetComponent via MatBottomSheet when tapped (D-13, D-14)', async () => {
    statusSignal.set('offline');
    isOfflineSignal.set(true);

    const fixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
    });
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);

    const statusPill = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="View offline sync status"]' }),
    );
    expect(await (await statusPill.host()).hasClass('status-offline')).toBe(true);

    await statusPill.click();
    const sheet = await rootLoader.getHarness(MatBottomSheetHarness);
    expect(sheet).toBeTruthy();
    await sheet.dismiss();
  });

  it('renders indeterminate MatProgressSpinner when syncStatus is syncing', async () => {
    statusSignal.set('syncing');
    isOfflineSignal.set(false);

    const fixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
    });
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const spinner = await loader.getHarness(MatProgressSpinnerHarness);
    expect(await spinner.getMode()).toBe('indeterminate');

    // Non-signal and signal inputs + openHouseholdSwitcher desktop no-op
    fixture.componentInstance.title = 'Custom';
    fixture.componentInstance.isElevated = true;
    fixture.componentInstance.householdName = 'Home';
    fixture.componentInstance.openHouseholdSwitcher();
    expect(fixture.componentInstance.displayHouseholdName()).toBe('Home');
    fixture.componentInstance.isMobile = signal(true);
    fixture.componentInstance.isElevated = signal(false);
    fixture.componentInstance.householdName = signal('SigHome');
    fixture.componentInstance.openHouseholdSwitcher();
    expect(fixture.componentInstance.displayHouseholdName()).toBe('SigHome');
    fixture.componentInstance.switchToHousehold('h-2', 'Oak Street');
  });
});
