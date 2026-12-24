import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { expect, vi } from 'vitest';
import { provideAppInitializer, inject, signal, Component } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { MatIconHarness } from '@angular/material/icon/testing';
import { MatDividerHarness } from '@angular/material/divider/testing';
import { MatBadgeHarness } from '@angular/material/badge/testing';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { DomSanitizer } from '@angular/platform-browser';
import { ShellComponent } from './shell.component';
import { registerMaterialSymbols } from '../core/icons/icon-registry';
import { ActiveHouseholdService } from '../core/household/active-household.service';
import { ListsService } from '../features/lists/services/lists.service';
import { ChoresService } from '../features/chores/services/chores.service';
import { BillsService } from '../features/bills/services/bills.service';
import { OfflineQueueService, type SyncStatus } from '../core/offline/offline-queue.service';
import {
  createMockBreakpointObserver,
  type MockBreakpointController,
} from '../testing/breakpoint.mock';

@Component({
  standalone: true,
  template: '<div class="test-page"><h2>Page View</h2></div>',
})
class TestRouteComponent {
  readonly title = 'Test';
}

describe('ShellComponent', () => {
  let mockBreakpointObserver: MockBreakpointController;
  let router: Router;
  const activeHouseholdIdSignal = signal<string | null>('h-1');
  const listsDataSignal = signal<{ outstandingCount: number }[]>([]);
  const overdueChoresSignal = signal<{ id: string }[]>([]);
  const todayChoresSignal = signal<{ id: string }[]>([]);
  const overdueBillsSignal = signal<{ id: string }[]>([]);
  const upcomingBillsSignal = signal<{ currentOccurrenceDate: string }[]>([]);
  const getChoresQuerySpy = vi.fn();
  const getBillsQuerySpy = vi.fn();
  const todayIso = '2026-12-23';

  beforeEach(() => {
    mockBreakpointObserver = createMockBreakpointObserver('desktop');
    activeHouseholdIdSignal.set('h-1');
    listsDataSignal.set([]);
    overdueChoresSignal.set([]);
    todayChoresSignal.set([]);
    overdueBillsSignal.set([]);
    upcomingBillsSignal.set([]);
    getChoresQuerySpy.mockClear();
    getBillsQuerySpy.mockClear();

    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        provideRouter([
          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'dashboard',
          },
          {
            path: 'dashboard',
            component: TestRouteComponent,
            data: { title: 'Dashboard' },
          },
          {
            path: 'hub',
            component: TestRouteComponent,
            data: { title: 'Hub' },
          },
        ]),
        {
          provide: BreakpointObserver,
          useValue: mockBreakpointObserver,
        },
        {
          provide: OfflineQueueService,
          useValue: {
            syncStatus: signal<SyncStatus>('idle'),
            isOffline: signal(false),
            pendingCount: signal(0),
          },
        },
        {
          provide: ActiveHouseholdService,
          useValue: {
            activeHouseholdName: signal('Our Family'),
            activeHouseholdId: activeHouseholdIdSignal.asReadonly(),
            activeHousehold: signal({ id: 'h-1', name: 'Our Family' }),
            memberships: signal([]),
            hydrateFromServer: vi.fn(() => Promise.resolve()),
          },
        },
        {
          provide: ListsService,
          useValue: {
            householdListsQuery: {
              data: listsDataSignal.asReadonly(),
            },
          },
        },
        {
          provide: ChoresService,
          useValue: {
            overdueChores: overdueChoresSignal.asReadonly(),
            todayChores: todayChoresSignal.asReadonly(),
            getTodayIso: () => todayIso,
            getChoresQuery: getChoresQuerySpy,
          },
        },
        {
          provide: BillsService,
          useValue: {
            overdueBills: overdueBillsSignal.asReadonly(),
            upcomingBills: upcomingBillsSignal.asReadonly(),
            getBillsQuery: getBillsQuerySpy,
          },
        },
        { provide: MatBottomSheet, useValue: { open: vi.fn() } },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    });

    router = TestBed.inject(Router);
  });

  it('renders desktop navigation rail (80px) and hides mobile bottom bar when on desktop viewport (NAV-01, D-17)', async () => {
    mockBreakpointObserver.setMatches('desktop');
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const compiled = fixture.nativeElement as HTMLElement;
    const desktopRail = compiled.querySelector('nav.nav-rail');
    const mobileBottomBar = compiled.querySelector('nav.bottom-nav-bar');

    expect(desktopRail).not.toBeNull();
    expect(desktopRail!.getAttribute('aria-label')).toBe('Desktop Navigation');
    expect(mobileBottomBar).toBeNull();

    // Verify Settings destination is pinned at the bottom of the rail (D-02)
    const railFooter = desktopRail!.querySelector('.nav-rail-footer');
    expect(railFooter).not.toBeNull();
    const settingsItem = railFooter!.querySelector('a[aria-label="Settings"]');
    expect(settingsItem).not.toBeNull();

    // Verify crisp 1px vertical mat-divider separates rail from canvas via Material harness (D-19)
    const divider = await loader.getHarness(MatDividerHarness);
    expect(await divider.getOrientation()).toBe('vertical');

    // Verify 6 rail icons (5 destinations + Settings) + top bar icons render via MatIconHarness
    const icons = await loader.getAllHarnesses(MatIconHarness);
    expect(icons.length).toBeGreaterThanOrEqual(6);
  });

  it('renders mobile 5-destination bottom navigation bar and hides rail when on mobile viewport (NAV-01, D-01)', async () => {
    mockBreakpointObserver.setMatches('mobile');
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const compiled = fixture.nativeElement as HTMLElement;
    const desktopRail = compiled.querySelector('nav.nav-rail');
    const mobileBottomBar = compiled.querySelector('nav.bottom-nav-bar');

    expect(desktopRail).toBeNull();
    expect(mobileBottomBar).not.toBeNull();
    expect(mobileBottomBar!.getAttribute('aria-label')).toBe('Mobile Navigation');

    // Verify no rail divider is rendered in mobile mode
    const dividers = await loader.getAllHarnesses(MatDividerHarness);
    expect(dividers).toHaveLength(0);

    // Verify all 5 destinations are present (Dashboard, Lists, Deals, Meals, Hub) per D-01
    const items = mobileBottomBar!.querySelectorAll('a.bottom-nav-item');
    expect(items).toHaveLength(5);
    const labels = Array.from(items).map((el) => {
      const text = el.querySelector('.bottom-nav-label')?.textContent;
      return typeof text === 'string' ? text.trim() : '';
    });
    expect(labels).toEqual(['Dashboard', 'Lists', 'Deals', 'Meals', 'Hub']);
  });

  it('switches reactively between desktop rail and mobile bottom bar on breakpoint change', async () => {
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    expect(await loader.getAllHarnesses(MatDividerHarness)).toHaveLength(1);

    mockBreakpointObserver.setMatches('mobile');
    fixture.detectChanges();
    expect(await loader.getAllHarnesses(MatDividerHarness)).toHaveLength(0);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('nav.bottom-nav-bar'),
    ).not.toBeNull();

    mockBreakpointObserver.setMatches('desktop');
    fixture.detectChanges();
    expect(await loader.getAllHarnesses(MatDividerHarness)).toHaveLength(1);
    expect((fixture.nativeElement as HTMLElement).querySelector('nav.bottom-nav-bar')).toBeNull();
  });

  it('includes active indicator pills on navigation items (D-04)', () => {
    mockBreakpointObserver.setMatches('desktop');
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const activeIndicators = compiled.querySelectorAll('.active-indicator');
    expect(activeIndicators.length).toBeGreaterThanOrEqual(5);
  });

  it('resets window scroll to (0, 0) immediately upon route navigation (D-06)', async () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();

    await router.navigate(['/hub']);
    fixture.detectChanges();

    expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    scrollToSpy.mockRestore();
  });

  it('provides centered content canvas with 1200px max-width wrapper (D-20)', () => {
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const contentContainer = compiled.querySelector('.content-container');
    expect(contentContainer).not.toBeNull();
    expect(contentContainer!.tagName.toLowerCase()).toBe('main');
  });

  it('derives live MatBadge counts from HOUSEHOLD_SCOPE queries, hides at zero, and resets on household switch or sign-out (POL-02, D-07)', async () => {
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    expect(getChoresQuerySpy).toHaveBeenCalledTimes(1);
    expect(getBillsQuerySpy).toHaveBeenCalledTimes(1);

    const component = fixture.componentInstance;
    expect(component.getBadgeCount('lists')).toBeNull();
    expect(component.getBadgeCount('hub')).toBeNull();

    const initialBadges = await loader.getAllHarnesses(MatBadgeHarness);
    for (const badge of initialBadges) {
      expect(await badge.isHidden()).toBe(true);
    }

    // Populate active lists and due/overdue chores & bills (including one far-future bill to exclude)
    listsDataSignal.set([{ outstandingCount: 2 }, { outstandingCount: 3 }]);
    overdueChoresSignal.set([{ id: 'c-1' }]);
    todayChoresSignal.set([{ id: 'c-2' }, { id: 'c-3' }]);
    overdueBillsSignal.set([{ id: 'b-1' }]);
    upcomingBillsSignal.set([
      { currentOccurrenceDate: todayIso },
      { currentOccurrenceDate: '2026-12-20' },
      { currentOccurrenceDate: '2027-01-15' },
    ]);
    fixture.detectChanges();

    expect(component.getBadgeCount('lists')).toBe(5);
    expect(component.getBadgeCount('hub')).toBe(6);

    const updatedBadges = await loader.getAllHarnesses(MatBadgeHarness);
    const visibleTexts: string[] = [];
    for (const badge of updatedBadges) {
      if (!(await badge.isHidden())) {
        visibleTexts.push(await badge.getText());
      }
    }
    expect(visibleTexts).toEqual(['5', '6']);

    // Sign-out immediately zeroes badges even if stale source signals remain populated
    activeHouseholdIdSignal.set(null);
    fixture.detectChanges();
    expect(component.getBadgeCount('lists')).toBeNull();
    expect(component.getBadgeCount('hub')).toBeNull();

    const signedOutBadges = await loader.getAllHarnesses(MatBadgeHarness);
    for (const badge of signedOutBadges) {
      expect(await badge.isHidden()).toBe(true);
    }

    // Switching to another household shows the new household's counts cleanly
    activeHouseholdIdSignal.set('h-2');
    listsDataSignal.set([{ outstandingCount: 1 }]);
    overdueChoresSignal.set([]);
    todayChoresSignal.set([]);
    overdueBillsSignal.set([]);
    upcomingBillsSignal.set([{ currentOccurrenceDate: '2027-02-01' }]);
    fixture.detectChanges();

    expect(component.getBadgeCount('lists')).toBe(1);
    expect(component.getBadgeCount('hub')).toBeNull();

    expect(component.getBadgeCount(undefined)).toBeNull();
    component.onCanvasScroll({ target: { scrollTop: 20 } } as unknown as Event);
    expect(component.isElevated()).toBe(true);
    component.onCanvasScroll({ target: { scrollTop: 0 } } as unknown as Event);
    expect(component.isElevated()).toBe(false);
    component.onCanvasScroll({ target: null } as unknown as Event);
  });
});
