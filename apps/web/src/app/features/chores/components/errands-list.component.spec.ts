import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer, signal } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import type { Errand } from '@hestia/shared';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { ChoresService } from '../services/chores.service';
import { ErrandsListComponent } from './errands-list.component';

describe('ErrandsListComponent', () => {
  let fixture: ComponentFixture<ErrandsListComponent>;
  let loader: HarnessLoader;

  const openErrand: Errand = {
    id: 'err-1',
    householdId: 'hh-1',
    name: 'Drop off dry cleaning',
    dueDate: null,
    status: 'open',
    addedBy: 'u1',
    assignedTo: null,
    completedAt: null,
    completedBy: null,
    createdAt: '2026-12-03T09:00:00Z',
  };

  const doneErrand: Errand = {
    ...openErrand,
    id: 'err-2',
    name: 'Pick up hardware nails',
    status: 'done',
    completedAt: '2026-12-03T11:00:00Z',
  };

  const openErrandsSig = signal<Errand[]>([]);
  const doneErrandsSig = signal<Errand[]>([]);

  let mockChoresService: {
    getErrandsQuery: ReturnType<typeof vi.fn>;
    openErrands: ReturnType<typeof openErrandsSig.asReadonly>;
    doneErrands: ReturnType<typeof doneErrandsSig.asReadonly>;
    createErrand: ReturnType<typeof vi.fn>;
    completeErrand: ReturnType<typeof vi.fn>;
    deleteErrand: ReturnType<typeof vi.fn>;
  };

  let mockSnackbar: { show: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    openErrandsSig.set([]);
    doneErrandsSig.set([]);

    mockChoresService = {
      getErrandsQuery: vi.fn().mockReturnValue({ isPending: () => false, isError: () => false }),
      openErrands: openErrandsSig.asReadonly(),
      doneErrands: doneErrandsSig.asReadonly(),
      createErrand: vi.fn().mockResolvedValue(openErrand),
      completeErrand: vi.fn().mockResolvedValue(doneErrand),
      deleteErrand: vi.fn().mockResolvedValue(undefined),
    };
    mockSnackbar = { show: vi.fn() };

    TestBed.configureTestingModule({
      imports: [ErrandsListComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: ChoresService, useValue: mockChoresService },
        { provide: SnackbarService, useValue: mockSnackbar },
      ],
    });

    fixture = TestBed.createComponent(ErrandsListComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('renders empty state card when no errands exist and supports add/cancel form', async () => {
    const emptyCard = await loader.getHarness(MatCardHarness);
    expect(await emptyCard.getText()).toContain('No active errands');

    const addBtn = await loader.getHarness(MatButtonHarness.with({ text: '+ Add Errand' }));
    await addBtn.click();
    fixture.detectChanges();

    const input = await loader.getHarness(MatInputHarness);
    await input.setValue('Buy stamps');

    const cancelBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Cancel' }));
    await cancelBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.isAdding()).toBe(false);

    const addBtn2 = await loader.getHarness(MatButtonHarness.with({ text: '+ Add Errand' }));
    await addBtn2.click();
    fixture.detectChanges();
    const input2 = await loader.getHarness(MatInputHarness);
    await input2.setValue('Buy stamps');
    const submitBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Add' }));
    await submitBtn.click();

    expect(mockChoresService.createErrand).toHaveBeenCalledWith({ name: 'Buy stamps' });
  });

  it('toggles and deletes open and done errands and shows snackbar on error', async () => {
    openErrandsSig.set([openErrand]);
    doneErrandsSig.set([doneErrand]);
    fixture.detectChanges();

    const checkboxes = await loader.getAllHarnesses(MatCheckboxHarness);
    expect(checkboxes).toHaveLength(2);
    await checkboxes[0]?.toggle();
    expect(mockChoresService.completeErrand).toHaveBeenCalledWith('err-1', 'done');

    await checkboxes[1]?.toggle();
    expect(mockChoresService.completeErrand).toHaveBeenCalledWith('err-2', 'open');

    const deleteBtns = await loader.getAllHarnesses(
      MatButtonHarness.with({ selector: '[aria-label^="Delete errand"]' }),
    );
    await deleteBtns[0]?.click();
    expect(mockChoresService.deleteErrand).toHaveBeenCalledWith('err-1');

    // Error handling
    mockChoresService.createErrand.mockRejectedValueOnce(new Error('fail'));
    fixture.componentInstance.startAdding();
    fixture.componentInstance.newErrandName.set('Err');
    await fixture.componentInstance.submitNewErrand();
    expect(mockSnackbar.show).toHaveBeenCalledWith('Failed to add errand.');

    mockChoresService.completeErrand.mockRejectedValueOnce(new Error('fail'));
    await fixture.componentInstance.onToggleErrand(openErrand);
    expect(mockSnackbar.show).toHaveBeenCalledWith('Failed to update errand.');

    mockChoresService.deleteErrand.mockRejectedValueOnce(new Error('fail'));
    await fixture.componentInstance.onDeleteErrand(openErrand);
    expect(mockSnackbar.show).toHaveBeenCalledWith('Failed to delete errand.');

    // Empty name submit is no-op, onNameInput and cancelAdding reset state
    fixture.componentInstance.startAdding();
    fixture.componentInstance.onNameInput({ target: { value: '   ' } } as unknown as Event);
    await fixture.componentInstance.submitNewErrand();
    fixture.componentInstance.cancelAdding();
    expect(fixture.componentInstance.isAdding()).toBe(false);
  });
});
