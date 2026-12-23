import { expect, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { BreakpointObserver } from '@angular/cdk/layout';
import { signal, provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { MatTabGroupHarness } from '@angular/material/tabs/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatChipOptionHarness } from '@angular/material/chips/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { MealsComponent } from './meals.component';
import { MEAL_SLOTS } from './components/meal-planner-board.component';
import { MealsService, getNextWeek, getPreviousWeek } from './services/meals.service';
import { MealModalService } from './services/meal-modal.service';
import { ListsService } from '../lists/services/lists.service';
import { SnackbarService } from '../../core/feedback/snackbar.service';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import {
  createMockBreakpointObserver,
  type MockBreakpointController,
} from '../../testing/breakpoint.mock';
import type {
  MealPlanWeekResponse,
  Recipe,
  RecipeListResponse,
  SuggestionsResponse,
} from '@hestia/shared';

describe('MealsComponent & MealPlannerBoardComponent', () => {
  let fixture: ComponentFixture<MealsComponent>;
  let component: MealsComponent;
  let loader: HarnessLoader;
  let router: Router;
  let navigateSpy: { mockRestore(): void };
  let scrollToSpy: { mockRestore(): void };
  let mockBreakpointObserver: MockBreakpointController;

  const mockSnackbar = {
    show: vi.fn(),
    showUndo: vi.fn(),
  };

  const queryListeners: ((params: { get: (key: string) => string | null }) => void)[] = [];
  const currentQueryParams = new Map<string, string>();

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
    currentQueryParams.clear();
    mockBreakpointObserver = createMockBreakpointObserver('tablet');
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
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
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
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  afterEach(() => {
    scrollToSpy.mockRestore();
    navigateSpy.mockRestore();
    vi.clearAllMocks();
  });

  it('synchronizes MatTabGroupHarness Primary Tabs with ?tab query parameter and resets scroll on tab change', async () => {
    const tabGroup = await loader.getHarness(MatTabGroupHarness);
    const tabs = await tabGroup.getTabs();
    expect(tabs).toHaveLength(2);
    expect(await (await tabGroup.getSelectedTab()).getLabel()).toBe('Planner');
    expect(component.selectedTabIndex()).toBe(0);

    // Simulate ?tab=recipes in URL
    currentQueryParams.set('tab', 'recipes');
    for (const listener of queryListeners) {
      listener({ get: (key: string) => currentQueryParams.get(key) ?? null });
    }
    fixture.detectChanges();
    expect(component.selectedTabIndex()).toBe(1);
    expect(await (await tabGroup.getSelectedTab()).getLabel()).toBe('Recipes');

    // Switch back to Planner tab via harness
    await tabs[0]!.select();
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

  it('advances and decrements week navigation by 7 days via MatButtonHarness', async () => {
    const host = fixture.nativeElement as HTMLElement;
    const initialLabel = (host.querySelector('.week-range-label')?.textContent ?? '').trim();

    const nextBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Next week"]' }),
    );
    const prevBtn = await loader.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Previous week"]' }),
    );

    await nextBtn.click();
    const nextLabel = (host.querySelector('.week-range-label')?.textContent ?? '').trim();
    expect(nextLabel).not.toBe(initialLabel);

    await prevBtn.click();
    expect((host.querySelector('.week-range-label')?.textContent ?? '').trim()).toBe(initialLabel);

    // Also verify date math helpers directly
    expect(getNextWeek('2026-11-22')).toBe('2026-11-29');
    expect(getPreviousWeek('2026-11-22')).toBe('2026-11-15');
  });

  it('switches responsively between <840px mobile agenda with day-jump MatChipOptionHarness and >=840px 7-column board', async () => {
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.agenda-list')).not.toBeNull();
    expect(host.querySelector('.day-jump-bar')).not.toBeNull();
    expect(host.querySelector('.board-grid')).toBeNull();

    const dayChips = await loader.getAllHarnesses(MatChipOptionHarness);
    expect(dayChips).toHaveLength(7);

    // Emit desktop breakpoint match (>=840px)
    mockBreakpointObserver.setMatches('desktop');
    fixture.detectChanges();

    expect(host.querySelector('.board-grid')).not.toBeNull();
    expect(host.querySelector('.agenda-list')).toBeNull();
    expect(host.querySelector('.day-jump-bar')).toBeNull();

    const dayCards = await loader.getAllHarnesses(MatCardHarness.with({ selector: '.day-card' }));
    expect(dayCards).toHaveLength(7);
  });

  it('renders "No meals planned this week" empty state MatCardHarness when meal plan has 0 entries', async () => {
    const emptyCard = await loader.getHarness(
      MatCardHarness.with({ selector: '.empty-week-card' }),
    );
    expect(await emptyCard.getText()).toContain('No meals planned this week');
  });

  it('strictly limits meal slots to Breakfast, Lunch, and Dinner without Snack', () => {
    expect(MEAL_SLOTS.map((s) => s.type)).toEqual(['breakfast', 'lunch', 'dinner']);
    expect(MEAL_SLOTS.map((s) => s.label)).toEqual(['Breakfast', 'Lunch', 'Dinner']);
  });

  it('switches to Planner tab via MatTabGroupHarness and prompts user when Add to Plan is requested from Recipes', async () => {
    const tabGroup = await loader.getHarness(MatTabGroupHarness);
    const tabs = await tabGroup.getTabs();
    await tabs[1]!.select();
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
    fixture.detectChanges();

    expect(component.selectedTabIndex()).toBe(0);
    expect(mockSnackbar.show).toHaveBeenCalledWith(
      'Select a meal slot on the planner to add "Garlic Pasta".',
    );
  });
});
