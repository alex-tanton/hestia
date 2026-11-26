import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { provideAppInitializer, inject } from '@angular/core';
import { provideRouter } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DashboardComponent } from './dashboard.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  let compiled: HTMLElement;
  let isMobileMatches: boolean;
  let breakpointListeners: ((result: { matches: boolean }) => void)[];

  beforeEach(async () => {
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

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        {
          provide: BreakpointObserver,
          useValue: mockBreakpointObserver,
        },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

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

    const banner = compiled.querySelector('a.mini-status-banner.completed[href="/hub"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('All chores completed');
    expect(banner?.getAttribute('aria-label')).toBe('All chores completed');
  });

  it('collapses category card into mini-status-banner when bills count is 0', () => {
    component.bills.set([]);
    fixture.detectChanges();

    const banner = compiled.querySelector('a.mini-status-banner[href="/hub"]');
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
    expect(choresLink?.getAttribute('href')).toBe('/hub');

    const billsLink = compiled.querySelector('a[aria-label="View upcoming bills"]');
    expect(billsLink).toBeTruthy();
    expect(billsLink?.getAttribute('href')).toBe('/hub');

    const listsLink = compiled.querySelector('a[aria-label="View shopping lists"]');
    expect(listsLink).toBeTruthy();
    expect(listsLink?.getAttribute('href')).toBe('/lists');
  });
});
