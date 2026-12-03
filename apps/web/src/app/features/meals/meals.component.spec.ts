import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { BreakpointObserver, type BreakpointState } from '@angular/cdk/layout';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MealsComponent } from './meals.component';
import { EXPANDED_BREAKPOINT, MEAL_SLOTS } from './components/meal-planner-board.component';
import { MealsService, getNextWeek, getPreviousWeek } from './services/meals.service';
import { MealModalService } from './services/meal-modal.service';
import { ListsService } from '../lists/services/lists.service';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import type {
  MealPlanWeekResponse,
  Recipe,
  RecipeListResponse,
  SuggestionsResponse,
} from '@hestia/shared';

describe('MealsComponent & MealPlannerBoardComponent', () => {
  let fixture: ComponentFixture<MealsComponent>;
  let component: MealsComponent;
  let router: Router;
  let navigateSpy: { mockRestore(): void };
  let scrollToSpy: { mockRestore(): void };
  const mockSnackbar = {
    show: vi.fn(),
    showUndo: vi.fn(),
  };

  const queryListeners: ((params: { get: (key: string) => string | null }) => void)[] = [];
  const currentQueryParams = new Map<string, string>();
  const bpListeners: ((state: BreakpointState) => void)[] = [];
  let isDesktopMatched = false;

  const mockWeekData = signal<MealPlanWeekResponse>({
    week: '2026-11-22',
    entries: [],
  });
  const mockIsLoading = signal(false);

  const mockRecipesData = signal<RecipeListResponse>({
    recipes: [],
    page: 1,
    pageSize: 50,
    total: 0,
    hasMore: false,
  });

  const mockSuggestionsData = signal<SuggestionsResponse>({
    recipes: [],
    dealsAsOf: null,
  });

  const mockListsData = signal([
    {
      id: '11111111-1111-4111-8111-111111111111',
      householdId: '22222222-2222-4222-8222-222222222222',
      name: 'Weekly Groceries',
      archivedAt: null,
      createdBy: '33333333-3333-4333-8333-333333333333',
      createdAt: '2026-11-22T10:00:00Z',
      updatedAt: '2026-11-22T10:00:00Z',
      itemCount: 0,
      outstandingCount: 0,
    },
  ]);

  const mockMealsService = {
    getMealPlanQuery: vi.fn(() => ({
      data: mockWeekData,
      isLoading: mockIsLoading,
      isError: signal(false),
    })),
    getRecipesQuery: vi.fn(() => ({
      data: mockRecipesData,
      isLoading: signal(false),
      isError: signal(false),
    })),
    getSuggestionsQuery: vi.fn(() => ({
      data: mockSuggestionsData,
      isLoading: signal(false),
      isError: signal(false),
    })),
    placeMealMutation: vi.fn(() => ({ mutateAsync: vi.fn() })),
    removeMealMutation: vi.fn(() => ({ mutateAsync: vi.fn() })),
    exportWeekToListMutation: vi.fn(() => ({ mutateAsync: vi.fn() })),
    exportEntryToListMutation: vi.fn(() => ({ mutateAsync: vi.fn() })),
    exportRecipeToListMutation: vi.fn(() => ({ mutateAsync: vi.fn() })),
  };

  beforeEach(async () => {
    queryListeners.length = 0;
    bpListeners.length = 0;
    currentQueryParams.clear();
    isDesktopMatched = false;
    mockWeekData.set({ week: '2026-11-22', entries: [] });
    mockIsLoading.set(false);

    scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(vi.fn());

    await TestBed.configureTestingModule({
      imports: [MealsComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: {
              subscribe: (fn: (params: { get: (key: string) => string | null }) => void) => {
                queryListeners.push(fn);
                fn({ get: (key: string) => currentQueryParams.get(key) ?? null });
                return { unsubscribe: vi.fn() };
              },
            },
          },
        },
        {
          provide: BreakpointObserver,
          useValue: {
            isMatched: vi.fn(() => isDesktopMatched),
            observe: vi.fn(() => ({
              subscribe: (fn: (state: BreakpointState) => void) => {
                bpListeners.push(fn);
                fn({
                  matches: isDesktopMatched,
                  breakpoints: { [EXPANDED_BREAKPOINT]: isDesktopMatched },
                });
                return { unsubscribe: vi.fn() };
              },
            })),
          },
        },
        { provide: MealsService, useValue: mockMealsService },
        { provide: SnackbarService, useValue: mockSnackbar },
        {
          provide: MealModalService,
          useValue: {
            openMealPlacement: vi.fn(),
            openListPicker: vi.fn(),
          },
        },
        {
          provide: ListsService,
          useValue: {
            getListsQuery: vi.fn(() => ({
              data: mockListsData,
              isLoading: signal(false),
              isError: signal(false),
            })),
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(MealsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    scrollToSpy.mockRestore();
    navigateSpy.mockRestore();
  });

  it('synchronizes Primary Tabs with ?tab query parameter and resets scroll on tab change', () => {
    expect(component.selectedTabIndex()).toBe(0);

    // Simulate ?tab=recipes in URL
    currentQueryParams.set('tab', 'recipes');
    for (const listener of queryListeners) {
      listener({ get: (key: string) => currentQueryParams.get(key) ?? null });
    }
    expect(component.selectedTabIndex()).toBe(1);

    // Switch back to Planner tab
    component.onTabChange(0);
    expect(component.selectedTabIndex()).toBe(0);
    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: { tab: 'planner' },
        queryParamsHandling: 'merge',
      }),
    );
    expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
  });

  it('advances and decrements week navigation by 7 days', () => {
    const host = fixture.nativeElement as HTMLElement;
    const initialLabel = (host.querySelector('.week-range-label')?.textContent ?? '').trim();
    const nextBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Next week"]');
    const prevBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Previous week"]');

    nextBtn?.click();
    fixture.detectChanges();
    const nextLabel = (host.querySelector('.week-range-label')?.textContent ?? '').trim();
    expect(nextLabel).not.toBe(initialLabel);

    prevBtn?.click();
    fixture.detectChanges();
    expect((host.querySelector('.week-range-label')?.textContent ?? '').trim()).toBe(initialLabel);

    // Also verify date math helpers directly
    expect(getNextWeek('2026-11-22')).toBe('2026-11-29');
    expect(getPreviousWeek('2026-11-22')).toBe('2026-11-15');
  });

  it('switches responsively between mobile vertical agenda with day-jump chips (<840px) and desktop 7-column board (>=840px)', () => {
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.agenda-list')).not.toBeNull();
    expect(host.querySelector('.day-jump-bar')).not.toBeNull();
    expect(host.querySelector('.board-grid')).toBeNull();

    // Emit desktop breakpoint match
    for (const listener of bpListeners) {
      listener({ matches: true, breakpoints: { [EXPANDED_BREAKPOINT]: true } });
    }
    fixture.detectChanges();

    expect(host.querySelector('.board-grid')).not.toBeNull();
    expect(host.querySelector('.agenda-list')).toBeNull();
    expect(host.querySelector('.day-jump-bar')).toBeNull();
  });

  it('renders "No meals planned this week" empty state card when meal plan has 0 entries', () => {
    const host = fixture.nativeElement as HTMLElement;
    const headline = host.querySelector('.empty-headline');
    expect((headline?.textContent ?? '').trim()).toBe('No meals planned this week');
  });

  it('strictly limits meal slots to Breakfast, Lunch, and Dinner without Snack', () => {
    expect(MEAL_SLOTS.map((s) => s.type)).toEqual(['breakfast', 'lunch', 'dinner']);
    expect(MEAL_SLOTS.map((s) => s.label)).toEqual(['Breakfast', 'Lunch', 'Dinner']);
  });

  it('switches to Planner tab and prompts user when Add to Plan is requested from Recipes', () => {
    component.onTabChange(1);
    expect(component.selectedTabIndex()).toBe(1);

    const mockRecipe: Recipe = {
      id: '44444444-4444-4444-8444-444444444444',
      householdId: '22222222-2222-4222-8222-222222222222',
      title: 'Garlic Pasta',
      servings: 4,
      sourceUrl: null,
      instructions: null,
      createdBy: '33333333-3333-4333-8333-333333333333',
      createdAt: '2026-11-22T10:00:00Z',
    };
    component.onAddRecipeToPlan(mockRecipe);

    expect(component.selectedTabIndex()).toBe(0);
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Select a meal slot on the planner to add "Garlic Pasta".',
    );
  });
});
