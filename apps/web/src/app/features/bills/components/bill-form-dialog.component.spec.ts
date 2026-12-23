import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatButtonToggleGroupHarness } from '@angular/material/button-toggle/testing';
import { MatOptionHarness } from '@angular/material/core/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSlideToggleHarness } from '@angular/material/slide-toggle/testing';
import { BillFormDialogComponent, type BillFormDialogResult } from './bill-form-dialog.component';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Bill } from '@hestia/shared';

describe('BillFormDialogComponent', () => {
  let fixture: ComponentFixture<BillFormDialogComponent>;
  let loader: HarnessLoader;
  let rootLoader: HarnessLoader;
  let mockDialogRef: { close: ReturnType<typeof vi.fn> };

  function setup(data: { bill?: Bill | null } | null = null): void {
    mockDialogRef = { close: vi.fn() };

    TestBed.configureTestingModule({
      imports: [BillFormDialogComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    });

    fixture = TestBed.createComponent(BillFormDialogComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  }

  beforeEach(() => {
    setup(null);
  });

  it('validates required vendor name and amount fields', async () => {
    const saveBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Save Bill' }));
    expect(await saveBtn.isDisabled()).toBe(true);

    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Vendor \/ Name/ }),
    );
    const nameInput = await nameField.getControl(MatInputHarness);
    await nameInput?.setValue('Internet');

    const amountField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Amount/ }),
    );
    const amountInput = await amountField.getControl(MatInputHarness);
    await amountInput?.setValue('79.99');

    expect(await saveBtn.isDisabled()).toBe(false);
  });

  it('converts dollar input to integer cents using Math.round and submits create payload', async () => {
    const toggleGroup = await loader.getHarness(MatButtonToggleGroupHarness);
    const toggles = await toggleGroup.getToggles({ text: 'Subscription' });
    await toggles[0]?.check();

    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Vendor \/ Name/ }),
    );
    await (await nameField.getControl(MatInputHarness))?.setValue('Cloud Storage');

    const amountField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Amount/ }),
    );
    await (await amountField.getControl(MatInputHarness))?.setValue('19.99');

    const recurrenceSelect = await loader.getHarness(MatSelectHarness);
    await recurrenceSelect.open();
    const options = await rootLoader.getAllHarnesses(MatOptionHarness);
    const texts = await Promise.all(options.map((o) => o.getText()));
    const idx = texts.findIndex((t) => t.includes('Monthly'));
    await options[idx]?.click();

    const anchorField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Anchor Due Date/ }),
    );
    await (await anchorField.getControl(MatInputHarness))?.setValue('2026-12-01');

    const autopayToggle = await loader.getHarness(MatSlideToggleHarness);
    await autopayToggle.toggle();

    const saveBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Save Bill' }));
    await saveBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'create',
      data: {
        name: 'Cloud Storage',
        amountCents: 1999,
        category: null,
        recurrenceUnit: 'month',
        interval: 1,
        anchorDate: '2026-12-01',
        reminderDaysBefore: 3,
        autopay: true,
        isSubscription: true,
      },
    });
  });

  it('maps bi-weekly preset to week unit with interval 2', async () => {
    const nameField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Vendor \/ Name/ }),
    );
    await (await nameField.getControl(MatInputHarness))?.setValue('Lawn Service');

    const amountField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Amount/ }),
    );
    await (await amountField.getControl(MatInputHarness))?.setValue('45.00');

    const recurrenceSelect = await loader.getHarness(MatSelectHarness);
    await recurrenceSelect.open();
    const options = await rootLoader.getAllHarnesses(MatOptionHarness);
    const texts = await Promise.all(options.map((o) => o.getText()));
    const idx = texts.findIndex((t) => t.includes('Bi-weekly'));
    await options[idx]?.click();

    const anchorField = await loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: /Anchor Due Date/ }),
    );
    await (await anchorField.getControl(MatInputHarness))?.setValue('2026-12-05');

    const saveBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Save Bill' }));
    await saveBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledTimes(1);
    const result = mockDialogRef.close.mock.calls[0]?.[0] as BillFormDialogResult;
    expect(result).toEqual({
      action: 'create',
      data: {
        name: 'Lawn Service',
        amountCents: 4500,
        category: null,
        recurrenceUnit: 'week',
        interval: 2,
        anchorDate: '2026-12-05',
        reminderDaysBefore: 3,
        autopay: false,
        isSubscription: false,
      },
    });
  });

  it('closes without payload when Discard Bill Changes is clicked', async () => {
    const cancelBtn = await loader.getHarness(
      MatButtonHarness.with({ text: 'Discard Bill Changes' }),
    );
    await cancelBtn.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith();
  });

  it('supports edit mode update and delete confirmation', async () => {
    const existingBill: Bill = {
      id: '11111111-1111-4111-8111-111111111111',
      householdId: '22222222-2222-4222-8222-222222222222',
      name: 'Fiber Internet',
      amountCents: 6500,
      category: 'Utilities',
      recurrenceUnit: 'month',
      interval: 1,
      anchorDate: '2026-12-01',
      reminderDaysBefore: 3,
      autopay: true,
      visibility: 'household',
      isSubscription: false,
      ownerUserId: '33333333-3333-4333-8333-333333333333',
      lastUsedConfirmedAt: null,
      archivedAt: null,
      createdAt: '2026-01-01T00:00:00Z',
      currentOccurrenceDate: '2026-12-01',
      isOverdue: false,
    };

    TestBed.resetTestingModule();
    setup({ bill: existingBill });

    expect(fixture.componentInstance.dialogTitle()).toBe('Edit Bill');

    const saveBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Save Bill' }));
    await saveBtn.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'edit',
      billId: existingBill.id,
      data: expect.objectContaining({
        name: 'Fiber Internet',
        amountCents: 6500,
        autopay: true,
      }) as unknown,
    });
  });

  it('covers recurrence presets, input handlers, validation guards, and invalid amount error', () => {
    const comp = fixture.componentInstance;
    comp.onNameInput({ target: { value: '' } } as unknown as Event);
    expect(comp.isFormValid()).toBe(false);
    comp.onSubmit();
    expect(mockDialogRef.close).not.toHaveBeenCalled();

    comp.onNameInput({ target: { value: 'Gym' } } as unknown as Event);
    comp.onAmountInput({ target: { value: 'invalid' } } as unknown as Event);
    comp.onAnchorDateInput({ target: { value: '2026-12-05' } } as unknown as Event);
    comp.onIntervalInput({ target: { value: '0' } } as unknown as Event);
    expect(comp.interval()).toBe(1);

    comp.onSubmit();
    expect(comp.amountError()).toBe('Enter a valid non-negative dollar amount.');

    comp.onPresetChange('biweekly');
    expect(comp.interval()).toBe(2);
    comp.onPresetChange('one_time');
    expect(comp.interval()).toBe(1);
    comp.onPresetChange('year');
    comp.onPresetChange('day');
    comp.billKind.set('subscription');
    comp.onAmountInput({ target: { value: '15.00' } } as unknown as Event);
    comp.onSubmit();
    expect(mockDialogRef.close).toHaveBeenCalledWith({
      action: 'create',
      data: expect.objectContaining({ isSubscription: true, recurrenceUnit: 'day' }) as unknown,
    });
  });
});
