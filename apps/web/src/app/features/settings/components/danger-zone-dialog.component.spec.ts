import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { DangerZoneDialogComponent } from './danger-zone-dialog.component';

describe('DangerZoneDialogComponent', () => {
  let fixture: ComponentFixture<DangerZoneDialogComponent>;
  let loader: HarnessLoader;
  let mockDialogRef: { close: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockDialogRef = { close: vi.fn() };
    TestBed.configureTestingModule({
      imports: [DangerZoneDialogComponent],
      providers: [
        provideNoopAnimations(),
        { provide: MatDialogRef, useValue: mockDialogRef },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            title: 'Leave Household',
            message: 'Are you sure?',
            confirmLabel: 'Leave',
            cancelLabel: 'Cancel',
            isDestructive: true,
          },
        },
      ],
    });
    fixture = TestBed.createComponent(DangerZoneDialogComponent);
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('closes with false on cancel and true on confirm', async () => {
    const cancelBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Cancel' }));
    await cancelBtn.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith(false);

    const confirmBtn = await loader.getHarness(MatButtonHarness.with({ text: 'Leave' }));
    await confirmBtn.click();
    expect(mockDialogRef.close).toHaveBeenCalledWith(true);
  });
});
