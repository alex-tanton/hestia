import { describe, expect, it, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BillFormDialogComponent, type BillFormDialogResult } from './bill-form-dialog.component';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Bill } from '@hestia/shared';

describe('BillFormDialogComponent', () => {
  let fixture: ComponentFixture<BillFormDialogComponent>;
  let component: BillFormDialogComponent;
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
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(() => {
    setup(null);
  });

  it('validates required vendor name and amount fields', () => {
    expect(component.isFormValid()).toBe(false);

    component.name.set('Internet');
    component.amountDollars.set('79.99');
    expect(component.isFormValid()).toBe(true);
  });

  it('converts dollar input to integer cents using Math.round and submits create payload', () => {
    component.billKind.set('subscription');
    component.name.set('Cloud Storage');
    component.amountDollars.set('19.99');
    component.onPresetChange('month');
    component.anchorDate.set('2026-12-01');
    component.autopay.set(true);

    component.onSubmit();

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

  it('maps bi-weekly preset to week unit with interval 2', () => {
    component.name.set('Lawn Service');
    component.amountDollars.set('45.00');
    component.onPresetChange('biweekly');
    component.anchorDate.set('2026-12-05');

    component.onSubmit();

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

  it('closes without payload when Discard Bill Changes is clicked', () => {
    component.onCancel();
    expect(mockDialogRef.close).toHaveBeenCalledWith();
  });
});
