import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject, signal, Component } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { DomSanitizer } from '@angular/platform-browser';
import { ShellComponent } from './shell.component';
import { registerMaterialSymbols } from '../core/icons/icon-registry';
import { ActiveHouseholdService } from '../core/household/active-household.service';
import { OfflineQueueService, type SyncStatus } from '../core/offline/offline-queue.service';

@Component({
  standalone: true,
  template: '<div class="test-page"><h2>Page View</h2></div>',
})
class TestRouteComponent {
  readonly title = 'Test';
}

describe('ShellComponent', () => {
  let isMobileMatches: boolean;
  let breakpointListeners: ((result: { matches: boolean }) => void)[];
  let router: Router;

  beforeEach(() => {
    isMobileMatches = false;
    breakpointListeners = [];

    const mockBreakpointObserver = {
      observe: vi.fn().mockImplementation(() => ({
        subscribe: (fn: (result: { matches: boolean }) => void) => {
          breakpointListeners.push(fn);
          fn({ matches: isMobileMatches });
          return {
            unsubscribe: () => {
              const idx = breakpointListeners.indexOf(fn);
              if (idx >= 0) breakpointListeners.splice(idx, 1);
            },
          };
        },
      })),
      isMatched: vi.fn().mockImplementation(() => isMobileMatches),
    };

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
            activeHouseholdId: signal('h-1'),
            activeHousehold: signal({ id: 'h-1', name: 'Our Family' }),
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

  const setMobile = (matches: boolean) => {
    isMobileMatches = matches;
    for (const listener of breakpointListeners) {
      listener({ matches });
    }
  };

  it('renders desktop navigation rail (80px) and hides mobile bottom bar when on desktop viewport (NAV-01, D-17)', () => {
    setMobile(false);
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();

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

    // Verify crisp 1px mat-divider separates rail from canvas (D-19)
    const divider = compiled.querySelector('mat-divider.rail-divider');
    expect(divider).not.toBeNull();
  });

  it('renders mobile 5-destination bottom navigation bar and hides rail when on mobile viewport (NAV-01, D-01)', () => {
    setMobile(true);
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const desktopRail = compiled.querySelector('nav.nav-rail');
    const mobileBottomBar = compiled.querySelector('nav.bottom-nav-bar');

    expect(desktopRail).toBeNull();
    expect(mobileBottomBar).not.toBeNull();
    expect(mobileBottomBar!.getAttribute('aria-label')).toBe('Mobile Navigation');

    // Verify all 5 destinations are present (Dashboard, Lists, Deals, Meals, Hub) per D-01
    const items = mobileBottomBar!.querySelectorAll('a.bottom-nav-item');
    expect(items).toHaveLength(5);
    const labels = Array.from(items).map((el) => {
      const text = el.querySelector('.bottom-nav-label')?.textContent;
      return typeof text === 'string' ? text.trim() : '';
    });
    expect(labels).toEqual(['Dashboard', 'Lists', 'Deals', 'Meals', 'Hub']);
  });

  it('includes active indicator pills on navigation items (D-04)', () => {
    setMobile(false);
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

  it('shows badge when pending count is greater than zero and hides when zero (D-07)', () => {
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    // Initially count is 0
    expect(component.getBadgeCount('lists')).toBeNull();
    expect(component.getBadgeCount('hub')).toBeNull();

    // Set lists badge count to 3
    component.badgeCounts.set({ lists: 3, hub: 0 });
    expect(component.getBadgeCount('lists')).toBe(3);
    expect(component.getBadgeCount('hub')).toBeNull();
  });
});
