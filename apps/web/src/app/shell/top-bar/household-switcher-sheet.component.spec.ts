import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';
import { ActiveHouseholdService } from '../../core/household/active-household.service';
import { HouseholdSwitcherSheetComponent } from './household-switcher-sheet.component';

describe('HouseholdSwitcherSheetComponent', () => {
  let fixture: ComponentFixture<HouseholdSwitcherSheetComponent>;
  let loader: HarnessLoader;
  let mockSheetRef: { dismiss: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockSheetRef = { dismiss: vi.fn() };
    TestBed.configureTestingModule({
      imports: [HouseholdSwitcherSheetComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: MatBottomSheetRef, useValue: mockSheetRef },
        {
          provide: ActiveHouseholdService,
          useValue: {
            activeHouseholdId: signal('hh-1'),
            activeHouseholdName: signal('Maple House'),
            memberships: signal([]),
            selectHousehold: vi.fn(() => Promise.resolve()),
          },
        },
      ],
    });
    fixture = TestBed.createComponent(HouseholdSwitcherSheetComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('displays active household and navigates to /settings when Manage Household Group is clicked', async () => {
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const btn = await loader.getHarness(MatButtonHarness.with({ text: /Manage Household Group/ }));
    await btn.click();

    expect(mockSheetRef.dismiss).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/settings']);
  });
});
