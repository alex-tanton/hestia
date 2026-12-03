import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { MatBottomSheet, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { DomSanitizer } from '@angular/platform-browser';
import { DashboardComponent } from './dashboard.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { FAB_QUICK_ACTIONS } from './fab/fab-quick-actions';
import { FabQuickActionsSheetComponent } from './fab/fab-quick-actions-sheet.component';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  let compiled: HTMLElement;
  let isMobileMatches: boolean;
  let breakpointListeners: ((result: { matches: boolean }) => void)[];
  let mockSnackbarService: {
    showUndo: ReturnType<typeof vi.fn>;
    show: ReturnType<typeof vi.fn>;
    dismiss: ReturnType<typeof vi.fn>;
  };
  let mockBottomSheet: {
    open: ReturnType<typeof vi.fn>;
  };
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    isMobileMatches = false;
    breakpointListeners = [];

    mockSnackbarService = {
      showUndo: vi.fn(),
      show: vi.fn(),
      dismiss: vi.fn(),
    };

    mockBottomSheet = {
      open: vi.fn(),
    };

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

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([
          { path: 'lists', component: DashboardComponent },
          { path: 'hub', component: DashboardComponent },
          { path: 'meals', component: DashboardComponent },
          { path: 'chores', component: DashboardComponent },
          { path: 'bills', component: DashboardComponent },
        ]),
        {
          provide: BreakpointObserver,
          useValue: mockBreakpointObserver,
        },
        {
          provide: SnackbarService,
          useValue: mockSnackbarService,
        },
        {
          provide: MatBottomSheet,
          useValue: mockBottomSheet,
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
  });

  const setMobile = (matches: boolean) => {
    isMobileMatches = matches;
    for (const listener of breakpointListeners) {
      listener({ matches });
    }
    fixture.detectChanges();
  };

  it('creates component and renders desktop 2x2 grid by default', () => {
    expect(component).toBeTruthy();
    const grid = compiled.querySelector('.dashboard-grid');
    expect(grid).toBeTruthy();
    expect(grid?.classList.contains('desktop-grid')).toBe(true);
    expect(grid?.classList.contains('mobile-grid')).toBe(false);
  });

  it('switches to single-column mobile-grid when compact breakpoint matches', () => {
    setMobile(true);
    const grid = compiled.querySelector('.dashboard-grid');
    expect(grid?.classList.contains('mobile-grid')).toBe(true);
    expect(grid?.classList.contains('desktop-grid')).toBe(false);
  });

  it('renders all 4 category cards with avatars, h2 titles, and status chips when populated', () => {
    const cards = compiled.querySelectorAll('.dashboard-card');
    expect(cards.length).toBe(4);

    const mealHeading = compiled.querySelector('.meals-card h2.card-heading');
    expect(mealHeading?.textContent).toContain("Today's Meals");

    const choresHeading = compiled.querySelector('.chores-card h2.card-heading');
    expect(choresHeading?.textContent).toContain('Urgent Chores');

    const billsHeading = compiled.querySelector('.bills-card h2.card-heading');
    expect(billsHeading?.textContent).toContain('Upcoming Bills');

    const groceriesHeading = compiled.querySelector('.groceries-card h2.card-heading');
    expect(groceriesHeading?.textContent).toContain('Grocery Shortcuts');

    const mealChip = compiled.querySelector('.meals-card .status-chip');
    expect(mealChip?.textContent).toContain('3 planned');

    const choresChip = compiled.querySelector('.chores-card .status-chip');
    expect(choresChip?.textContent).toContain('3 due');

    const billsChip = compiled.querySelector('.bills-card .status-chip');
    expect(billsChip?.textContent).toContain('2 upcoming');

    const groceriesChip = compiled.querySelector('.groceries-card .status-chip');
    expect(groceriesChip?.textContent).toContain('3 items');

    const avatars = compiled.querySelectorAll('.category-avatar mat-icon');
    expect(avatars.length).toBe(4);
  });

  it('collapses category card into mini-status-banner when meals count is 0', () => {
    component.meals.set([]);
    fixture.detectChanges();

    const banner = compiled.querySelector('a.mini-status-banner[href="/meals"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('No meals scheduled today — tap to plan');
    expect(banner?.getAttribute('aria-label')).toBe('No meals scheduled today — tap to plan');
  });

  it('collapses category card into completed mini-status-banner when chores count is 0', () => {
    component.chores.set([]);
    fixture.detectChanges();

    const banner = compiled.querySelector('a.mini-status-banner.completed[href="/chores"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('All chores completed');
    expect(banner?.getAttribute('aria-label')).toBe('All chores completed');
  });

  it('collapses category card into mini-status-banner when bills count is 0', () => {
    component.bills.set([]);
    fixture.detectChanges();

    const banner = compiled.querySelector('a.mini-status-banner[href="/bills"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('No upcoming bills');
    expect(banner?.getAttribute('aria-label')).toBe('No upcoming bills');
  });

  it('collapses category card into mini-status-banner when grocery items count is 0', () => {
    component.groceryItems.set([]);
    fixture.detectChanges();

    const banner = compiled.querySelector('a.mini-status-banner[href="/lists"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('Shopping list is empty');
    expect(banner?.getAttribute('aria-label')).toBe('Shopping list is empty');
  });

  it('caps visible items at 3 when more than 3 items exist in a category', () => {
    component.meals.set([
      { id: '1', name: 'Meal 1', mealType: 'Breakfast' },
      { id: '2', name: 'Meal 2', mealType: 'Lunch' },
      { id: '3', name: 'Meal 3', mealType: 'Dinner' },
      { id: '4', name: 'Meal 4', mealType: 'Snack' },
      { id: '5', name: 'Meal 5', mealType: 'Dessert' },
    ]);
    fixture.detectChanges();

    expect(component.mealsCount()).toBe(5);
    expect(component.visibleMeals().length).toBe(3);

    const mealCard = compiled.querySelector('.meals-card');
    const renderedItems = mealCard?.querySelectorAll('.dashboard-list-item');
    expect(renderedItems?.length).toBe(3);

    const chip = mealCard?.querySelector('.status-chip');
    expect(chip?.textContent).toContain('5 planned');
  });

  it('renders accessible navigation links for category headers', () => {
    const mealsLink = compiled.querySelector('a[aria-label="View all meals"]');
    expect(mealsLink).toBeTruthy();
    expect(mealsLink?.getAttribute('href')).toBe('/meals');

    const choresLink = compiled.querySelector('a[aria-label="View all urgent chores"]');
    expect(choresLink).toBeTruthy();
    expect(choresLink?.getAttribute('href')).toBe('/chores');

    const billsLink = compiled.querySelector('a[aria-label="View upcoming bills"]');
    expect(billsLink).toBeTruthy();
    expect(billsLink?.getAttribute('href')).toBe('/bills');

    const listsLink = compiled.querySelector('a[aria-label="View shopping lists"]');
    expect(listsLink).toBeTruthy();
    expect(listsLink?.getAttribute('href')).toBe('/lists');
  });

  it('renders interactive chore checkboxes and handles completion with Undo toast', () => {
    const initialChores = component.chores();
    const choreToComplete = initialChores[0]!;
    expect(choreToComplete).toBeDefined();

    component.onCompleteChore(choreToComplete);
    fixture.detectChanges();

    expect(component.chores().find((c) => c.id === choreToComplete.id)).toBeUndefined();
    expect(mockSnackbarService.showUndo).toHaveBeenCalledWith(
      'Chore completed. Tap "Undo" to restore.',
      expect.any(Function) as () => void,
    );

    // Test undo restoration
    const undoCalls = mockSnackbarService.showUndo.mock.calls as [string, () => void][];
    expect(undoCalls.length).toBeGreaterThan(0);
    const undoCallback = undoCalls[0]![1];
    undoCallback();
    fixture.detectChanges();

    expect(component.chores().find((c) => c.id === choreToComplete.id)).toBeDefined();
  });

  it('renders interactive grocery checkboxes and handles checkoff with Undo toast', () => {
    const initialItems = component.groceryItems();
    const itemToCheckoff = initialItems[0]!;
    expect(itemToCheckoff).toBeDefined();

    component.onCheckoffItem(itemToCheckoff);
    fixture.detectChanges();

    expect(component.groceryItems().find((i) => i.id === itemToCheckoff.id)).toBeUndefined();
    expect(mockSnackbarService.showUndo).toHaveBeenCalledWith(
      'Item checked off list. Tap "Undo" to restore.',
      expect.any(Function) as () => void,
    );

    // Test undo restoration
    const undoCalls = mockSnackbarService.showUndo.mock.calls as [string, () => void][];
    expect(undoCalls.length).toBeGreaterThan(0);
    const undoCallback = undoCalls[0]![1];
    undoCallback();
    fixture.detectChanges();

    expect(component.groceryItems().find((i) => i.id === itemToCheckoff.id)).toBeDefined();
  });

  it('renders primary FAB button with accessible label and add icon', () => {
    const fab = compiled.querySelector('button.primary-fab');
    expect(fab).toBeTruthy();
    expect(fab?.getAttribute('aria-label')).toBe('Open quick actions menu');

    const icon = fab?.querySelector('mat-icon');
    expect(icon?.getAttribute('ng-reflect-svg-icon') ?? icon?.getAttribute('svgIcon')).toBe('add');
  });

  it('opens MatBottomSheet on mobile when primary FAB is clicked', () => {
    setMobile(true);
    const fab = compiled.querySelector('button.primary-fab');
    expect(fab?.classList.contains('mobile-fab')).toBe(true);

    component.onFabClick();
    expect(mockBottomSheet.open).toHaveBeenCalledWith(FabQuickActionsSheetComponent);
  });

  it('navigates to target route when handleAction is called on desktop', async () => {
    setMobile(false);
    const fab = compiled.querySelector('button.primary-fab');
    expect(fab?.classList.contains('mobile-fab')).toBe(false);

    await component.handleAction(FAB_QUICK_ACTIONS[0]!);
    expect(navigateSpy).toHaveBeenCalledWith(['/lists']);

    await component.handleAction(FAB_QUICK_ACTIONS[1]!);
    expect(navigateSpy).toHaveBeenCalledWith(['/chores']);

    await component.handleAction(FAB_QUICK_ACTIONS[2]!);
    expect(navigateSpy).toHaveBeenCalledWith(['/meals']);

    await component.handleAction(FAB_QUICK_ACTIONS[3]!);
    expect(navigateSpy).toHaveBeenCalledWith(['/bills']);
  });
});

describe('FabQuickActionsSheetComponent', () => {
  let fixture: ComponentFixture<FabQuickActionsSheetComponent>;
  let component: FabQuickActionsSheetComponent;
  let compiled: HTMLElement;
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
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
  });

  it('renders all 4 quick actions in bottom sheet list', () => {
    const items = compiled.querySelectorAll('.action-item');
    expect(items.length).toBe(4);

    const labels = compiled.querySelectorAll('.action-label');
    expect(labels[0]?.textContent).toContain('Add Grocery Item');
    expect(labels[1]?.textContent).toContain('Log Chore');
    expect(labels[2]?.textContent).toContain('Plan a Meal');
    expect(labels[3]?.textContent).toContain('Record Bill Payment');
  });

  it('dismisses bottom sheet and navigates when action is selected', async () => {
    await component.selectAction(FAB_QUICK_ACTIONS[0]!);
    expect(mockBottomSheetRef.dismiss).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/lists']);
  });
});
