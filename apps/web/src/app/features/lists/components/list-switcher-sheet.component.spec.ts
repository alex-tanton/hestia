import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import type { ShoppingList } from '@hestia/shared';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import { ListsService } from '../services/lists.service';
import { ListSwitcherSheetComponent } from './list-switcher-sheet.component';

describe('ListSwitcherSheetComponent', () => {
  let fixture: ComponentFixture<ListSwitcherSheetComponent>;
  let loader: HarnessLoader;
  let mockSheetRef: { dismiss: ReturnType<typeof vi.fn> };
  let mockListsService: {
    activeListId: ReturnType<typeof signal<string | null>>;
    householdListsQuery: { data: ReturnType<typeof signal<ShoppingList[]>> };
    archivedListsQuery: { data: ReturnType<typeof signal<ShoppingList[]>> };
    setActiveList: ReturnType<typeof vi.fn>;
    unarchiveList: ReturnType<typeof vi.fn>;
  };

  const activeList: ShoppingList = {
    id: 'l1',
    householdId: 'hh-1',
    name: 'Groceries',
    archivedAt: null,
    createdBy: 'u1',
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: '2026-11-01T00:00:00Z',
    itemCount: 3,
    outstandingCount: 2,
  };

  const archivedList: ShoppingList = {
    ...activeList,
    id: 'l2',
    name: 'Holiday',
    archivedAt: '2026-11-10T00:00:00Z',
  };

  beforeEach(() => {
    mockSheetRef = { dismiss: vi.fn() };
    mockListsService = {
      activeListId: signal('l1'),
      householdListsQuery: { data: signal([activeList]) },
      archivedListsQuery: { data: signal([archivedList]) },
      setActiveList: vi.fn().mockResolvedValue(undefined),
      unarchiveList: vi.fn().mockResolvedValue(archivedList),
    };

    TestBed.configureTestingModule({
      imports: [ListSwitcherSheetComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: MatBottomSheetRef, useValue: mockSheetRef },
        { provide: ListsService, useValue: mockListsService },
      ],
    });

    fixture = TestBed.createComponent(ListSwitcherSheetComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('selects active list, restores archived list, and dismisses with create action', async () => {
    const comp = fixture.componentInstance;
    comp.selectList('l1');
    expect(mockListsService.setActiveList).toHaveBeenCalledWith('l1');
    expect(mockSheetRef.dismiss).toHaveBeenCalledWith('l1');

    comp.restoreList('l2');
    expect(mockListsService.unarchiveList).toHaveBeenCalledWith('l2');

    const createBtn = await loader.getHarness(
      MatButtonHarness.with({ text: /Create Shopping List/ }),
    );
    await createBtn.click();
    expect(mockSheetRef.dismiss).toHaveBeenCalledWith({ action: 'create' });

    mockListsService.householdListsQuery.data.set([]);
    mockListsService.archivedListsQuery.data.set([]);
    fixture.detectChanges();
    expect(comp.activeLists()).toEqual([]);
  });
});
