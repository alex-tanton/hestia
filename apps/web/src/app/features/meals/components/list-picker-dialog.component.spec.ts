import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { inject, provideAppInitializer } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import { ListPickerDialogComponent } from './list-picker-dialog.component';

describe('ListPickerDialogComponent', () => {
  let fixture: ComponentFixture<ListPickerDialogComponent>;
  let loader: HarnessLoader;
  let mockDialogRef: { close: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockDialogRef = { close: vi.fn() };
    TestBed.configureTestingModule({
      imports: [ListPickerDialogComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        { provide: MatDialogRef, useValue: mockDialogRef },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            title: 'Pick List',
            lists: [
              { id: 'l1', name: 'Groceries' },
              { id: 'l2', name: 'Costco' },
            ],
          },
        },
      ],
    });
    fixture = TestBed.createComponent(ListPickerDialogComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('selects a list and closes on cancel', async () => {
    fixture.componentInstance.selectList('l1');
    expect(mockDialogRef.close).toHaveBeenCalledWith('l1');

    const cancelBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Cancel' }));
    await cancelBtn.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith(undefined);
  });
});
