import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { DomSanitizer } from '@angular/platform-browser';
import { TopBarComponent } from './top-bar.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { OfflineQueueService, SyncStatus } from '../../core/offline/offline-queue.service';
import { HouseholdSwitcherSheetComponent } from './household-switcher-sheet.component';
import { OfflineStatusSheetComponent } from './offline-status-sheet.component';

describe('TopBarComponent', () => {
  let mockBottomSheet: { open: ReturnType<typeof vi.fn> };
  let statusSignal: ReturnType<typeof signal<SyncStatus>>;
  let isOfflineSignal: ReturnType<typeof signal<boolean>>;
  let householdNameSignal: ReturnType<typeof signal<string>>;

  beforeEach(() => {
    statusSignal = signal<SyncStatus>('idle');
    isOfflineSignal = signal<boolean>(false);
    householdNameSignal = signal<string>('Our Family');
    mockBottomSheet = { open: vi.fn() };

    TestBed.configureTestingModule({
      imports: [TopBarComponent],
      providers: [
        provideRouter([]),
        {
          provide: OfflineQueueService,
          useValue: {
            syncStatus: statusSignal,
            isOffline: isOfflineSignal,
            pendingCount: signal(0),
          },
        },
        {
          provide: ActiveHouseholdService,
          useValue: {
            activeHouseholdName: householdNameSignal,
            activeHouseholdId: signal('h-1'),
            activeHousehold: signal({ id: 'h-1', name: 'Our Family' }),
          },
        },
        { provide: MatBottomSheet, useValue: mockBottomSheet },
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

  it('strictly renders single <h1> heading displaying the active screen title (NAV-02, D-10)', () => {
    const fixture = createComponent({
      title: 'Meal Planner',
      isMobile: false,
    });

    const compiled = fixture.nativeElement as HTMLElement;
    const headings = compiled.querySelectorAll('h1');
    expect(headings).toHaveLength(1);
    const heading = headings[0]!;
    expect(heading.textContent).toContain('Meal Planner');
    expect(heading.classList.contains('top-bar-title')).toBe(true);
  });

  it('applies elevated class when isElevated input is true (D-09)', () => {
    const fixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
      isElevated: false,
    });

    const toolbar = (fixture.nativeElement as HTMLElement).querySelector('mat-toolbar');
    expect(toolbar).not.toBeNull();
    expect(toolbar!.classList.contains('elevated')).toBe(false);

    fixture.componentRef.setInput('isElevated', true);
    fixture.detectChanges();

    expect(toolbar!.classList.contains('elevated')).toBe(true);
  });

  it('renders Settings icon button on mobile and omits it on desktop (D-01, D-11)', () => {
    const mobileFixture = createComponent({
      title: 'Dashboard',
      isMobile: true,
    });

    const mobileCompiled = mobileFixture.nativeElement as HTMLElement;
    const mobileSettingsBtn = mobileCompiled.querySelector('a[aria-label="Open settings"]');
    expect(mobileSettingsBtn).not.toBeNull();

    const desktopFixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
    });

    const desktopCompiled = desktopFixture.nativeElement as HTMLElement;
    const desktopSettingsBtn = desktopCompiled.querySelector('a[aria-label="Open settings"]');
    expect(desktopSettingsBtn).toBeNull();
  });

  it('triggers MatBottomSheet on mobile and mat-menu on desktop for household switcher (D-03)', () => {
    const mobileFixture = createComponent({
      title: 'Dashboard',
      isMobile: true,
    });

    const mobileSwitcher = mobileFixture.debugElement.query(
      By.css('button[aria-label="Switch active household"]'),
    );
    expect(mobileSwitcher).not.toBeNull();

    mobileSwitcher.triggerEventHandler('click', null);
    expect(mockBottomSheet.open).toHaveBeenCalledWith(HouseholdSwitcherSheetComponent);

    mockBottomSheet.open.mockClear();

    const desktopFixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
    });

    const desktopSwitcher = desktopFixture.debugElement.query(
      By.css('button[aria-label="Switch active household"]'),
    );
    expect(desktopSwitcher).not.toBeNull();

    desktopSwitcher.triggerEventHandler('click', null);
    expect(mockBottomSheet.open).not.toHaveBeenCalled();
    const desktopBtn = desktopSwitcher.nativeElement as HTMLButtonElement;
    expect(desktopBtn.getAttribute('aria-haspopup')).toBe('menu');
  });

  it('renders offline status pill and opens OfflineStatusSheetComponent when tapped (D-13, D-14)', () => {
    statusSignal.set('offline');
    isOfflineSignal.set(true);

    const fixture = createComponent({
      title: 'Dashboard',
      isMobile: false,
    });

    const statusPill = fixture.debugElement.query(
      By.css('button[aria-label="View offline sync status"]'),
    );

    expect(statusPill).not.toBeNull();
    const statusBtn = statusPill.nativeElement as HTMLButtonElement;
    expect(statusBtn.classList.contains('status-offline')).toBe(true);

    statusPill.triggerEventHandler('click', null);
    expect(mockBottomSheet.open).toHaveBeenCalledWith(OfflineStatusSheetComponent);
  });
});
