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
  let mockSelectHousehold: ReturnType<typeof vi.fn>;
  let membershipsSignal: ReturnType<
    typeof signal<
      {
        householdId: string;
        name: string;
        role: string;
        joinedAt: string;
        memberCount: number;
      }[]
    >
  >;

  beforeEach(() => {
    mockSheetRef = { dismiss: vi.fn() };
    mockSelectHousehold = vi.fn(() => Promise.resolve());
    membershipsSignal = signal([]);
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
            memberships: membershipsSignal,
            selectHousehold: mockSelectHousehold,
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

  it('lists other households and switches when one is tapped', () => {
    membershipsSignal.set([
      {
        householdId: 'hh-1',
        name: 'Maple House',
        role: 'admin',
        joinedAt: '2026-01-01T00:00:00Z',
        memberCount: 2,
      },
      {
        householdId: 'hh-2',
        name: 'Oak Street',
        role: 'member',
        joinedAt: '2026-01-02T00:00:00Z',
        memberCount: 1,
      },
    ]);
    fixture.detectChanges();

    const optionBtn = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[mat-list-item]',
    );
    expect(optionBtn?.textContent).toContain('Oak Street');
    optionBtn?.click();

    expect(mockSelectHousehold).toHaveBeenCalledWith('hh-2', 'Oak Street');
    expect(mockSheetRef.dismiss).toHaveBeenCalled();
  });
});
