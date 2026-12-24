import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
  type OnInit,
  type OnDestroy,
} from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  Router,
  NavigationEnd,
  ActivatedRoute,
} from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { ScrollDispatcher } from '@angular/cdk/scrolling';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatRippleModule } from '@angular/material/core';
import { TopBarComponent } from './top-bar/top-bar.component';
import { ActiveHouseholdService } from '../core/household/active-household.service';
import { ListsService } from '../features/lists/services/lists.service';
import { ChoresService } from '../features/chores/services/chores.service';
import { BillsService } from '../features/bills/services/bills.service';
import {
  NAV_DESTINATIONS,
  SETTINGS_DESTINATION,
  type NavDestination,
} from './navigation/nav-destinations';

export const COMPACT_BREAKPOINT = '(max-width: 599.98px)';

interface TeardownLogic {
  unsubscribe(): void;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatDividerModule,
    MatIconModule,
    MatBadgeModule,
    MatRippleModule,
    TopBarComponent,
  ],
  template: `
    <div
      class="shell-layout"
      [class.mobile-layout]="isMobile()"
      [class.desktop-layout]="!isMobile()"
    >
      @if (!isMobile()) {
        <!-- Desktop 80px Compact Navigation Rail (D-17, D-18, D-19) -->
        <nav class="nav-rail" aria-label="Desktop Navigation">
          <div class="nav-rail-destinations">
            @for (item of destinations; track item.route) {
              <a
                [routerLink]="item.route"
                routerLinkActive="active"
                #rla="routerLinkActive"
                class="nav-rail-item"
                [attr.aria-label]="item.label"
                matRipple
              >
                <div
                  class="active-indicator"
                  [matBadge]="getBadgeCount(item.badgeKey)"
                  [matBadgeHidden]="!getBadgeCount(item.badgeKey)"
                  matBadgeSize="small"
                >
                  <mat-icon [svgIcon]="rla.isActive ? item.iconFilled : item.icon"></mat-icon>
                </div>
                <span class="nav-rail-label">{{ item.label }}</span>
              </a>
            }
          </div>

          <div class="nav-rail-footer">
            <a
              [routerLink]="settingsDestination.route"
              routerLinkActive="active"
              #settingsRla="routerLinkActive"
              class="nav-rail-item"
              [attr.aria-label]="settingsDestination.label"
              matRipple
            >
              <div class="active-indicator">
                <mat-icon
                  [svgIcon]="
                    settingsRla.isActive ? settingsDestination.iconFilled : settingsDestination.icon
                  "
                ></mat-icon>
              </div>
              <span class="nav-rail-label">{{ settingsDestination.label }}</span>
            </a>
          </div>
        </nav>
        <mat-divider [vertical]="true" class="rail-divider"></mat-divider>
      }

      <!-- Main Canvas Area -->
      <div class="main-canvas" (scroll)="onCanvasScroll($event)">
        <app-top-bar [title]="pageTitle()" [isMobile]="isMobile()" [isElevated]="isElevated()" />

        <!-- Centered 1200px Content Canvas (D-20) -->
        <main class="content-container">
          <router-outlet />
        </main>
      </div>

      @if (isMobile()) {
        <!-- Mobile 5-destination Bottom Navigation Bar (D-01, D-04, D-05, D-07) -->
        <nav class="bottom-nav-bar" aria-label="Mobile Navigation">
          @for (item of destinations; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="active"
              #mobileRla="routerLinkActive"
              class="bottom-nav-item"
              [attr.aria-label]="item.label"
              matRipple
            >
              <div
                class="active-indicator"
                [matBadge]="getBadgeCount(item.badgeKey)"
                [matBadgeHidden]="!getBadgeCount(item.badgeKey)"
                matBadgeSize="small"
              >
                <mat-icon [svgIcon]="mobileRla.isActive ? item.iconFilled : item.icon"></mat-icon>
              </div>
              <span class="bottom-nav-label">{{ item.label }}</span>
            </a>
          }
        </nav>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100vh;
        width: 100vw;
        overflow: hidden;
      }

      .shell-layout {
        display: flex;
        height: 100%;
        width: 100%;
        overflow: hidden;
        background-color: var(--mat-sys-surface, #fff8f6);
        color: var(--mat-sys-on-surface, #231a17);

        &.mobile-layout {
          flex-direction: column;
        }

        &.desktop-layout {
          flex-direction: row;
        }
      }

      /* Desktop Navigation Rail (D-17, D-18, D-19) */
      .nav-rail {
        width: 80px;
        min-width: 80px;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        background-color: var(--mat-sys-surface-container, #faece7);
        box-sizing: border-box;
        z-index: 5;
      }

      .nav-rail-destinations {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        width: 100%;
      }

      .nav-rail-footer {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
        padding-bottom: 8px;
      }

      .nav-rail-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        text-decoration: none;
        color: var(--mat-sys-on-surface-variant, #53433e);
        cursor: pointer;
        border-radius: 16px;
        padding: 4px 0;
        width: 72px;
        outline: none;
        transition: color 150ms ease;

        &.active {
          color: var(--mat-sys-on-surface, #231a17);
          font-weight: 700;

          .active-indicator {
            background-color: var(--mat-sys-secondary-container, #ffdcc1);
            color: var(--mat-sys-on-secondary-container, #2e1505);
          }
        }
      }

      .active-indicator {
        width: 56px;
        height: 32px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition:
          background-color 200ms ease,
          color 200ms ease;
        position: relative;
      }

      .nav-rail-label,
      .bottom-nav-label {
        font-size: 0.75rem;
        line-height: 1.2;
        text-align: center;
        max-width: 72px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 500;
      }

      .rail-divider {
        height: 100%;
        border-right-width: 1px !important;
        border-right-style: solid !important;
        border-right-color: var(--mat-sys-outline-variant, #d8c2bb) !important;
      }

      /* Main Content Canvas (D-20) */
      .main-canvas {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        min-height: 0;
        min-width: 0;
        background-color: var(--mat-sys-surface, #fff8f6);
      }

      .content-container {
        max-width: 1200px;
        width: 100%;
        margin: 0 auto;
        padding: 24px;
        box-sizing: border-box;
        flex: 1;
      }

      .mobile-layout .content-container {
        padding-bottom: 96px; /* Clearance for mobile bottom nav and FAB per D-12 */
      }

      /* Mobile Bottom Navigation Bar (D-01, D-04, D-05, D-07) */
      .bottom-nav-bar {
        height: 80px;
        min-height: 80px;
        display: flex;
        align-items: center;
        justify-content: space-around;
        background-color: var(--mat-sys-surface-container, #faece7);
        border-top: 1px solid var(--mat-sys-outline-variant, #d8c2bb);
        width: 100%;
        box-sizing: border-box;
        z-index: 10;
      }

      .bottom-nav-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 100%;
        text-decoration: none;
        color: var(--mat-sys-on-surface-variant, #53433e);
        cursor: pointer;
        outline: none;
        transition: color 150ms ease;

        &.active {
          color: var(--mat-sys-on-surface, #231a17);
          font-weight: 700;

          .active-indicator {
            background-color: var(--mat-sys-secondary-container, #ffdcc1);
            color: var(--mat-sys-on-secondary-container, #2e1505);
          }
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly scrollDispatcher = inject(ScrollDispatcher);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly activeHousehold = inject(ActiveHouseholdService, { optional: true });
  private readonly listsService = inject(ListsService, { optional: true });
  private readonly choresService = inject(ChoresService, { optional: true });
  private readonly billsService = inject(BillsService, { optional: true });

  readonly destinations: readonly NavDestination[] = NAV_DESTINATIONS;
  readonly settingsDestination: NavDestination = SETTINGS_DESTINATION;

  readonly isMobile = signal<boolean>(false);
  readonly pageTitle = signal<string>('Dashboard');
  readonly isElevated = signal<boolean>(false);
  readonly badgeCounts = computed<Record<'lists' | 'hub', number>>(() => {
    if (!this.activeHousehold?.activeHouseholdId()) {
      return { lists: 0, hub: 0 };
    }

    const lists = (this.listsService?.householdListsQuery.data() ?? []).reduce(
      (sum, list) => sum + list.outstandingCount,
      0,
    );

    const choresCount =
      (this.choresService?.overdueChores().length ?? 0) +
      (this.choresService?.todayChores().length ?? 0);

    const todayIso = this.choresService?.getTodayIso() ?? '';
    const overdueBillsCount = this.billsService?.overdueBills().length ?? 0;
    const dueTodayBillsCount = todayIso
      ? (this.billsService?.upcomingBills() ?? []).filter(
          (bill) => bill.currentOccurrenceDate <= todayIso,
        ).length
      : 0;

    return {
      lists,
      hub: choresCount + overdueBillsCount + dueTodayBillsCount,
    };
  });

  private breakpointSub?: TeardownLogic;
  private routerSub?: TeardownLogic;
  private scrollSub?: TeardownLogic;

  constructor() {
    this.updateTitle();
    this.choresService?.getChoresQuery();
    this.billsService?.getBillsQuery();

    this.breakpointSub = this.breakpointObserver.observe(COMPACT_BREAKPOINT).subscribe((result) => {
      this.isMobile.set(result.matches);
    });

    this.routerSub = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.updateTitle();
        if (typeof window !== 'undefined') {
          window.scrollTo(0, 0);
        }
        this.resetCanvasScroll();
        this.isElevated.set(false);
      }
    });
  }

  ngOnInit(): void {
    this.updateTitle();
    void this.activeHousehold?.hydrateFromServer();

    this.scrollSub = this.scrollDispatcher.scrolled().subscribe((scrollable) => {
      if (scrollable) {
        this.isElevated.set(scrollable.measureScrollOffset('top') > 8);
      } else if (typeof window !== 'undefined') {
        this.isElevated.set(window.scrollY > 8);
      }
    });
  }

  ngOnDestroy(): void {
    this.breakpointSub?.unsubscribe();
    this.routerSub?.unsubscribe();
    this.scrollSub?.unsubscribe();
  }

  getBadgeCount(key?: 'lists' | 'hub'): number | null {
    if (!key) return null;
    const count = this.badgeCounts()[key];
    return count > 0 ? count : null;
  }

  onCanvasScroll(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (target !== null) {
      this.isElevated.set(target.scrollTop > 8);
    }
  }

  private resetCanvasScroll(): void {
    if (typeof document !== 'undefined') {
      const canvas = document.querySelector('.main-canvas');
      if (canvas) {
        canvas.scrollTo(0, 0);
      }
    }
  }

  private updateTitle(): void {
    let route = this.activatedRoute;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const snapshot = route.snapshot as { data?: Record<string, unknown> } | undefined;
    const data = snapshot?.data ?? {};
    const title = typeof data['title'] === 'string' ? data['title'] : 'Dashboard';
    this.pageTitle.set(title);
  }
}
