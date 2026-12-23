import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { expect, vi } from 'vitest';
import { provideAppInitializer, inject, signal, type WritableSignal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { MatIconHarness } from '@angular/material/icon/testing';
import { MatBottomSheet, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatBottomSheetHarness } from '@angular/material/bottom-sheet/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatChipHarness } from '@angular/material/chips/testing';
import { MatListItemHarness, MatNavListHarness } from '@angular/material/list/testing';
import { DomSanitizer } from '@angular/platform-browser';
import type { Bill, ListItem, MealPlanWeekResponse, ShoppingListDetail } from '@hestia/shared';
import { DashboardComponent } from './dashboard.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { MealsService, formatCalendarDate, getWeekSunday } from '../meals/services/meals.service';
import { ChoresService, type ChoreView } from '../chores/services/chores.service';
import { BillsService } from '../bills/services/bills.service';
import { ListsService } from '../lists/services/lists.service';
import { FAB_QUICK_ACTIONS } from './fab/fab-quick-actions';
import { FabQuickActionsSheetComponent } from './fab/fab-quick-actions-sheet.component';
import {
  createMockBreakpointObserver,
  type MockBreakpointController,
} from '../../testing/breakpoint.mock';

function getTodayIso(): string {
  // Match DashboardComponent's real-clock local date calculation.
  // eslint-disable-next-line no-restricted-syntax
  const now = new Date();
  return formatCalendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function makeChore(id: string, name: string, isOverdue = false): ChoreView {
  return {
    id,
    householdId: 'hh-1',
    name,
    description: null,
    category: 'cleaning',
    assignedTo: null,
    rotation: [],
    currentTurn: null,
    nextTurn: null,
    dueDate: getTodayIso(),
    recurrenceUnit: 'day',
    interval: 1,
    isOverdue,
    lastCompletion: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    isCompleted: false,
    currentAssigneeId: null,
    currentAssigneeName: 'Unassigned',
    nextAssigneeName: null,
  } as unknown as ChoreView;
}

function makeBill(id: string, name: string, amountCents: number, isOverdue = false): Bill {
  return {
    id,
    householdId: 'hh-1',
    name,
    amountCents,
    recurrenceUnit: 'month',
    interval: 1,
    currentOccurrenceDate: '2026-12-28',
    isOverdue,
    isSubscription: false,
    autopay: false,
    archivedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  } as unknown as Bill;
}

function makeListItem(id: string, itemName: string): ListItem {
  return {
    id,
    listId: 'list-1',
    itemName,
    normalizedName: itemName.toLowerCase(),
    quantity: null,
    quantityNote: null,
    merchantId: 'm-1',
    status: 'needed',
    source: 'manual',
    priceCents: null,
    addedBy: 'u-1',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  } as unknown as ListItem;
}

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  let compiled: HTMLElement;
  let loader: HarnessLoader;
  let rootLoader: HarnessLoader;
  let mockBreakpointObserver: MockBreakpointController;
  let mealPlanSignal: WritableSignal<MealPlanWeekResponse | undefined>;
  let overdueChoresSignal: WritableSignal<ChoreView[]>;
  let todayChoresSignal: WritableSignal<ChoreView[]>;
  let overdueBillsSignal: WritableSignal<Bill[]>;
  let upcomingBillsSignal: WritableSignal<Bill[]>;
  let activeListIdSignal: WritableSignal<string | null>;
  let activeListDetailSignal: WritableSignal<ShoppingListDetail | undefined>;
  let activeHouseholdIdSignal: WritableSignal<string | null>;
  let completeChoreSpy: ReturnType<typeof vi.fn>;
  let toggleItemBoughtSpy: ReturnType<typeof vi.fn>;
  let resolveActiveListIdSpy: ReturnType<typeof vi.fn>;
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  const today = getTodayIso();
  const weekSunday = getWeekSunday(today);

  beforeEach(async () => {
    mockBreakpointObserver = createMockBreakpointObserver('desktop');
    activeHouseholdIdSignal = signal<string | null>('hh-1');
    mealPlanSignal = signal<MealPlanWeekResponse | undefined>({
      week: weekSunday,
      entries: [
        {
          id: 'm-1',
          householdId: 'hh-1',
          recipeId: 'r-1',
          recipeTitle: 'Mediterranean Grain Bowl',
          customTitle: null,
          readinessPercent: 100,
          plannedDate: today,
          mealType: 'dinner',
          addedBy: 'u-1',
          createdAt: '2026-12-01T00:00:00.000Z',
        },
        {
          id: 'm-2',
          householdId: 'hh-1',
          recipeId: null,
          recipeTitle: null,
          customTitle: 'Avocado Toast & Poached Egg',
          readinessPercent: null,
          plannedDate: today,
          mealType: 'breakfast',
          addedBy: 'u-1',
          createdAt: '2026-12-01T00:00:00.000Z',
        },
        {
          id: 'm-3',
          householdId: 'hh-1',
          recipeId: 'r-2',
          recipeTitle: 'Roasted Vegetable Soup',
          customTitle: null,
          readinessPercent: 80,
          plannedDate: today,
          mealType: 'lunch',
          addedBy: 'u-1',
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      ],
    });
    overdueChoresSignal = signal<ChoreView[]>([
      makeChore('c-1', 'Take out compost & recycling', true),
    ]);
    todayChoresSignal = signal<ChoreView[]>([
      makeChore('c-2', 'Run dishwasher cycle'),
      makeChore('c-3', 'Wipe down kitchen counters'),
    ]);
    overdueBillsSignal = signal<Bill[]>([]);
    upcomingBillsSignal = signal<Bill[]>([
      makeBill('b-1', 'Hydro Quebec Electricity', 8450),
      makeBill('b-2', 'Internet Fiber 500', 6500),
    ]);
    activeListIdSignal = signal<string | null>('list-1');
    activeListDetailSignal = signal<ShoppingListDetail | undefined>({
      id: 'list-1',
      householdId: 'hh-1',
      name: 'Weekly Groceries',
      archivedAt: null,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
      storeGroups: [
        {
          merchantId: 'm-1',
          merchantName: 'Metro',
          subtotalCents: 0,
          unpricedCount: 2,
          items: [
            makeListItem('g-1', 'Organic Almond Milk'),
            makeListItem('g-2', 'Sourdough Country Loaf'),
          ],
        },
        {
          merchantId: null,
          merchantName: null,
          subtotalCents: 0,
          unpricedCount: 1,
          items: [makeListItem('g-3', 'Fresh Basil & Mint')],
        },
      ],
      bought: [],
    } as unknown as ShoppingListDetail);

    completeChoreSpy = vi.fn().mockResolvedValue(undefined);
    toggleItemBoughtSpy = vi.fn();
    resolveActiveListIdSpy = vi.fn().mockResolvedValue('list-1');

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([
          { path: 'lists', component: DashboardComponent },
          { path: 'hub', component: DashboardComponent },
          { path: 'meals', component: DashboardComponent },
          { path: 'chores', component: DashboardComponent },
          { path: 'bills', component: DashboardComponent },
        ]),
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
        {
          provide: ActiveHouseholdService,
          useValue: { activeHouseholdId: activeHouseholdIdSignal.asReadonly() },
        },
        {
          provide: MealsService,
          useValue: {
            getMealPlanQuery: () => ({
              data: mealPlanSignal,
              isPending: signal(false),
            }),
          },
        },
        {
          provide: ChoresService,
          useValue: {
            getChoresQuery: () => ({ isPending: signal(false) }),
            overdueChores: overdueChoresSignal,
            todayChores: todayChoresSignal,
            completeChore: completeChoreSpy,
          },
        },
        {
          provide: BillsService,
          useValue: {
            getBillsQuery: () => ({ isPending: signal(false) }),
            overdueBills: overdueBillsSignal,
            upcomingBills: upcomingBillsSignal,
          },
        },
        {
          provide: ListsService,
          useValue: {
            activeListId: activeListIdSignal.asReadonly(),
            activeListQuery: {
              data: activeListDetailSignal,
              isPending: signal(false),
            },
            resolveActiveListId: resolveActiveListIdSpy,
            toggleItemBought: toggleItemBoughtSpy,
          },
        },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
    loader = TestbedHarnessEnvironment.loader(fixture);
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  });

  afterEach(() => {
    TestBed.inject(MatBottomSheet).dismiss();
    vi.restoreAllMocks();
  });

  it('creates component and renders desktop 2x2 grid by default (>=600px)', () => {
    expect(component).toBeTruthy();
    const grid = compiled.querySelector('.dashboard-grid');
    expect(grid).toBeTruthy();
    expect(grid?.classList.contains('desktop-grid')).toBe(true);
    expect(grid?.classList.contains('mobile-grid')).toBe(false);
  });

  it('switches to single-column mobile-grid when <600px breakpoint matches', () => {
    mockBreakpointObserver.setMatches('mobile');
    fixture.detectChanges();
    const grid = compiled.querySelector('.dashboard-grid');
    expect(grid?.classList.contains('mobile-grid')).toBe(true);
    expect(grid?.classList.contains('desktop-grid')).toBe(false);
  });

  it('renders all 4 category cards with titles, status chips, and category icons via harnesses', async () => {
    const cards = await loader.getAllHarnesses(
      MatCardHarness.with({ selector: '.dashboard-card' }),
    );
    expect(cards).toHaveLength(4);

    const titles = await Promise.all(cards.map((c) => c.getTitleText()));
    expect(titles).toEqual([
      "Today's Meals",
      'Urgent Chores',
      'Upcoming Bills',
      'Grocery Shortcuts',
    ]);

    const chips = await loader.getAllHarnesses(MatChipHarness.with({ selector: '.status-chip' }));
    const chipTexts = await Promise.all(chips.map((c) => c.getText()));
    expect(chipTexts).toEqual(['3 planned', '3 due', '2 upcoming', '3 items']);

    const avatarIcons = await loader.getAllHarnesses(
      MatIconHarness.with({ ancestor: '.category-avatar' }),
    );
    expect(avatarIcons).toHaveLength(4);
  });

  it('resolves active list id when household is active and no list is selected', () => {
    activeListIdSignal.set(null);
    fixture.detectChanges();
    TestBed.flushEffects();
    expect(resolveActiveListIdSpy).toHaveBeenCalledWith('hh-1');
  });

  it('collapses category card into mini-status-banner when meals count is 0', async () => {
    mealPlanSignal.set({ week: weekSunday, entries: [] });
    fixture.detectChanges();

    expect(
      await loader.getAllHarnesses(MatCardHarness.with({ selector: '.meals-card' })),
    ).toHaveLength(0);

    const banner = compiled.querySelector('a.mini-status-banner[href="/meals"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('No meals scheduled today — tap to plan');
    expect(banner?.getAttribute('aria-label')).toBe('No meals scheduled today — tap to plan');
  });

  it('collapses category card into completed mini-status-banner when chores count is 0', async () => {
    overdueChoresSignal.set([]);
    todayChoresSignal.set([]);
    fixture.detectChanges();

    expect(
      await loader.getAllHarnesses(MatCardHarness.with({ selector: '.chores-card' })),
    ).toHaveLength(0);

    const banner = compiled.querySelector('a.mini-status-banner.completed[href="/chores"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('All chores completed');
    expect(banner?.getAttribute('aria-label')).toBe('All chores completed');
  });

  it('collapses category card into mini-status-banner when bills count is 0', async () => {
    overdueBillsSignal.set([]);
    upcomingBillsSignal.set([]);
    fixture.detectChanges();

    expect(
      await loader.getAllHarnesses(MatCardHarness.with({ selector: '.bills-card' })),
    ).toHaveLength(0);

    const banner = compiled.querySelector('a.mini-status-banner[href="/bills"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('No upcoming bills');
    expect(banner?.getAttribute('aria-label')).toBe('No upcoming bills');
  });

  it('collapses category card into mini-status-banner when grocery items count is 0', async () => {
    activeListDetailSignal.set(undefined);
    fixture.detectChanges();

    expect(
      await loader.getAllHarnesses(MatCardHarness.with({ selector: '.groceries-card' })),
    ).toHaveLength(0);

    const banner = compiled.querySelector('a.mini-status-banner[href="/lists"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('Shopping list is empty');
    expect(banner?.getAttribute('aria-label')).toBe('Shopping list is empty');
  });

  it('caps visible items at 3 when more than 3 items exist in a category', async () => {
    mealPlanSignal.set({
      week: weekSunday,
      entries: [1, 2, 3, 4, 5].map((n) => ({
        id: String(n),
        householdId: 'hh-1',
        recipeId: null,
        recipeTitle: null,
        customTitle: `Meal ${String(n)}`,
        readinessPercent: null,
        plannedDate: today,
        mealType: 'dinner' as const,
        addedBy: 'u-1',
        createdAt: '2026-12-01T00:00:00.000Z',
      })),
    });
    fixture.detectChanges();

    expect(component.mealsCount()).toBe(5);
    expect(component.visibleMeals()).toHaveLength(3);

    const mealsCard = await loader.getHarness(MatCardHarness.with({ selector: '.meals-card' }));
    const listItems = await mealsCard.getAllHarnesses(MatListItemHarness);
    expect(listItems).toHaveLength(3);

    const chip = await mealsCard.getHarness(MatChipHarness.with({ selector: '.status-chip' }));
    expect(await chip.getText()).toContain('5 planned');
  });

  it('renders accessible icon-only navigation links with aria-label for category headers', async () => {
    const headerButtons = await loader.getAllHarnesses(
      MatButtonHarness.with({ selector: 'a.header-link-btn' }),
    );
    expect(headerButtons).toHaveLength(4);

    const expected = [
      { label: 'View all meals', href: '/meals' },
      { label: 'View all urgent chores', href: '/chores' },
      { label: 'View upcoming bills', href: '/bills' },
      { label: 'View shopping lists', href: '/lists' },
    ];

    for (let i = 0; i < expected.length; i++) {
      const host = await headerButtons[i]!.host();
      expect(await host.getAttribute('aria-label')).toBe(expected[i]!.label);
      expect(await host.getAttribute('href')).toBe(expected[i]!.href);
    }
  });

  it('delegates chore completion via MatCheckboxHarness to ChoresService.completeChore', async () => {
    const choreToComplete = component.chores()[0]!;
    expect(choreToComplete).toBeDefined();

    const choresCard = await loader.getHarness(MatCardHarness.with({ selector: '.chores-card' }));
    const checkboxes = await choresCard.getAllHarnesses(MatCheckboxHarness);
    expect(checkboxes.length).toBeGreaterThan(0);

    await checkboxes[0]!.check();

    expect(completeChoreSpy).toHaveBeenCalledWith(choreToComplete.raw);
  });

  it('delegates grocery item check-off via MatCheckboxHarness to ListsService.toggleItemBought', async () => {
    const itemToCheckoff = component.groceryItems()[0]!;
    expect(itemToCheckoff).toBeDefined();

    const groceriesCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.groceries-card' }),
    );
    const checkboxes = await groceriesCard.getAllHarnesses(MatCheckboxHarness);
    expect(checkboxes.length).toBeGreaterThan(0);

    await checkboxes[0]!.check();

    expect(toggleItemBoughtSpy).toHaveBeenCalledWith('list-1', itemToCheckoff.raw);
  });

  it('renders primary FAB button with accessible aria-label and add icon', async () => {
    const fab = await loader.getHarness(MatButtonHarness.with({ selector: 'button.primary-fab' }));
    const fabHost = await fab.host();
    expect(await fabHost.getAttribute('aria-label')).toBe('Open quick actions menu');

    const icon = await fab.getHarness(MatIconHarness);
    expect(await icon.getName()).toBe('add');
  });

  it('opens MatBottomSheetHarness on <600px mobile when primary FAB is clicked and navigates on selection', async () => {
    mockBreakpointObserver.setMatches('mobile');
    fixture.detectChanges();

    const fab = await loader.getHarness(MatButtonHarness.with({ selector: 'button.primary-fab' }));
    const fabHost = await fab.host();
    expect(await fabHost.hasClass('mobile-fab')).toBe(true);

    await fab.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const bottomSheet = await rootLoader.getHarness(MatBottomSheetHarness);
    expect(bottomSheet).toBeTruthy();

    const navList = await rootLoader.getHarness(MatNavListHarness);
    const sheetItems = await navList.getItems();
    expect(sheetItems).toHaveLength(4);

    await sheetItems[0]!.click();
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith(['/lists']);
  });

  it('opens MatMenuHarness on >=600px desktop when primary FAB is clicked and navigates on selection', async () => {
    mockBreakpointObserver.setMatches('desktop');
    fixture.detectChanges();

    const fab = await loader.getHarness(MatButtonHarness.with({ selector: 'button.primary-fab' }));
    const fabHost = await fab.host();
    expect(await fabHost.hasClass('mobile-fab')).toBe(false);

    await fab.click();

    const menu = await rootLoader.getHarness(MatMenuHarness);
    expect(await menu.isOpen()).toBe(true);

    const items = await menu.getItems();
    expect(items).toHaveLength(4);
    const labels = await Promise.all(items.map((item) => item.getText()));
    expect(labels).toEqual([
      expect.stringContaining('Add Grocery Item'),
      expect.stringContaining('Log Chore'),
      expect.stringContaining('Plan a Meal'),
      expect.stringContaining('Record Bill Payment'),
    ]);

    await items[2]!.click();
    expect(navigateSpy).toHaveBeenCalledWith(['/meals']);
  });
});

describe('FabQuickActionsSheetComponent', () => {
  let fixture: ComponentFixture<FabQuickActionsSheetComponent>;
  let loader: HarnessLoader;
  let mockBottomSheetRef: { dismiss: ReturnType<typeof vi.fn> };
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    mockBottomSheetRef = {
      dismiss: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [FabQuickActionsSheetComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([
          { path: 'lists', component: DashboardComponent },
          { path: 'hub', component: DashboardComponent },
          { path: 'meals', component: DashboardComponent },
          { path: 'chores', component: DashboardComponent },
          { path: 'bills', component: DashboardComponent },
        ]),
        {
          provide: MatBottomSheetRef,
          useValue: mockBottomSheetRef,
        },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(FabQuickActionsSheetComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all 4 quick actions in MatNavListHarness', async () => {
    const navList = await loader.getHarness(MatNavListHarness);
    const items = await navList.getItems();
    expect(items).toHaveLength(4);

    const titles = await Promise.all(items.map((item) => item.getTitle()));
    expect(titles).toEqual(['Add Grocery Item', 'Log Chore', 'Plan a Meal', 'Record Bill Payment']);
  });

  it('dismisses bottom sheet and navigates when action is clicked', async () => {
    const navList = await loader.getHarness(MatNavListHarness);
    const items = await navList.getItems();
    await items[0]!.click();

    expect(mockBottomSheetRef.dismiss).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith([FAB_QUICK_ACTIONS[0]!.route]);
  });
});
