import { expect, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { Component, signal, provideAppInitializer, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatIconRegistry } from '@angular/material/icon';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatBottomSheetHarness } from '@angular/material/bottom-sheet/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { MealModalService } from './meal-modal.service';
import { MealsService } from './meals.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import {
  createMockBreakpointObserver,
  type MockBreakpointController,
} from '../../../testing/breakpoint.mock';

@Component({
  selector: 'app-meal-modal-test-host',
  standalone: true,
  template: '',
})
class TestHostComponent {
  readonly label = 'host';
}

describe('MealModalService', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let rootLoader: HarnessLoader;
  let service: MealModalService;
  let mockBreakpointObserver: MockBreakpointController;

  beforeEach(async () => {
    mockBreakpointObserver = createMockBreakpointObserver('desktop');

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        MealModalService,
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
        {
          provide: MealsService,
          useValue: {
            getRecipesQuery: vi.fn(() => ({
              data: signal({ recipes: [], page: 1, pageSize: 50, total: 0, hasMore: false }),
              isLoading: signal(false),
              isError: signal(false),
            })),
            getSuggestionsQuery: vi.fn(() => ({
              data: signal({ recipes: [], dealsAsOf: null }),
              isLoading: signal(false),
              isError: signal(false),
            })),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    service = TestBed.inject(MealModalService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('opens MatBottomSheetHarness on compact mobile viewports (<600px) for meal placement', async () => {
    mockBreakpointObserver.setMatches('mobile');

    let result: unknown = 'pending';
    service
      .openMealPlacement({ date: '2026-11-24', dayName: 'Tuesday', slotName: 'dinner' })
      .subscribe((val) => {
        result = val;
      });
    fixture.detectChanges();

    const sheet = await rootLoader.getHarness(MatBottomSheetHarness);
    expect(sheet).toBeTruthy();

    const dismissBtn = await sheet.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Dismiss Meal Placement"]' }),
    );
    await dismissBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(result).toBeUndefined();
  });

  it('opens MatDialogHarness on desktop viewports (>=600px) for meal placement', async () => {
    mockBreakpointObserver.setMatches('desktop');

    let result: unknown = 'pending';
    service
      .openMealPlacement({ date: '2026-11-24', dayName: 'Tuesday', slotName: 'lunch' })
      .subscribe((val) => {
        result = val;
      });
    fixture.detectChanges();

    const dialog = await rootLoader.getHarness(MatDialogHarness);
    expect(dialog).toBeTruthy();

    const dismissBtn = await dialog.getHarness(
      MatButtonHarness.with({ selector: 'button[aria-label="Dismiss Meal Placement"]' }),
    );
    await dismissBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(result).toBeUndefined();
  });

  it('opens ListPickerDialogComponent responsively as MatBottomSheetHarness (<600px) and MatDialogHarness (>=600px)', async () => {
    mockBreakpointObserver.setMatches('mobile');
    service.openListPicker({ lists: [{ id: 'l1', name: 'Groceries' }] }).subscribe(vi.fn());
    fixture.detectChanges();

    const sheet = await rootLoader.getHarness(MatBottomSheetHarness);
    expect(sheet).toBeTruthy();
    await sheet.dismiss();
    await new Promise((resolve) => setTimeout(resolve, 0));

    mockBreakpointObserver.setMatches('desktop');
    service.openListPicker({ lists: [{ id: 'l1', name: 'Groceries' }] }).subscribe(vi.fn());
    fixture.detectChanges();

    const dialog = await rootLoader.getHarness(MatDialogHarness);
    expect(dialog).toBeTruthy();
    await dialog.close();
  });
});
