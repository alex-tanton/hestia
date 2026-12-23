import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { expect, vi } from 'vitest';
import { SnackbarService } from './snackbar.service';

@Component({
  standalone: true,
  template: '',
})
class SnackbarHostComponent {
  readonly host = true;
}

describe('SnackbarService', () => {
  let service: SnackbarService;
  let fixture: ComponentFixture<SnackbarHostComponent>;
  let rootLoader: HarnessLoader;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SnackbarHostComponent, MatSnackBarModule],
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        SnackbarService,
      ],
    });

    fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    service = TestBed.inject(SnackbarService);
  });

  afterEach(() => {
    (service as unknown as { queue: unknown[] }).queue.length = 0;
    service.dismiss();
  });

  it('uses default 4000ms duration when duration is omitted per D-16', () => {
    const snackBar = TestBed.inject(MatSnackBar);
    const openSpy = vi.spyOn(snackBar, 'open');

    service.show('Item added to shopping list');

    expect(openSpy).toHaveBeenCalledWith('Item added to shopping list', undefined, {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });
  });

  it('displays transient notifications via MatSnackBarHarness per D-16', async () => {
    service.show('Item added to shopping list', 0);
    fixture.detectChanges();

    const snackBar = await rootLoader.getHarness(MatSnackBarHarness);
    expect(await snackBar.getMessage()).toBe('Item added to shopping list');
    expect(await snackBar.hasAction()).toBe(false);
  });

  it('enforces single-slot FIFO serialization by queuing subsequent toasts until previous dismisses (NAV-03)', async () => {
    service.show('First notification', 0);
    service.show('Second notification', 0);
    fixture.detectChanges();

    const firstSnackBar = await rootLoader.getHarness(MatSnackBarHarness);
    expect(await firstSnackBar.getMessage()).toBe('First notification');

    service.dismiss();
    fixture.detectChanges();

    const secondSnackBar = await rootLoader.getHarness(MatSnackBarHarness);
    expect(await secondSnackBar.getMessage()).toBe('Second notification');
  });

  it('prioritizes Undo action notifications to front of queue and invokes callback on action (D-16)', async () => {
    service.show('Initial toast', 0);
    service.show('Queued toast 1', 0);

    const onUndo = vi.fn();
    service.showUndo('Item removed', onUndo);
    fixture.detectChanges();

    const initialSnackBar = await rootLoader.getHarness(MatSnackBarHarness);
    expect(await initialSnackBar.getMessage()).toBe('Initial toast');

    service.dismiss();
    fixture.detectChanges();

    const undoSnackBar = await rootLoader.getHarness(MatSnackBarHarness);
    expect(await undoSnackBar.getMessage()).toBe('Item removed');
    expect(await undoSnackBar.hasAction()).toBe(true);
    expect(await undoSnackBar.getActionDescription()).toBe('Undo');

    await undoSnackBar.dismissWithAction();
    expect(onUndo).toHaveBeenCalledTimes(1);

    fixture.detectChanges();
    const nextSnackBar = await rootLoader.getHarness(MatSnackBarHarness);
    expect(await nextSnackBar.getMessage()).toBe('Queued toast 1');
  });

  it('caps queue size to 20 items to prevent flood DoS attacks (T-23-02)', async () => {
    service.show('Active toast', 0);
    for (let i = 1; i <= 25; i++) {
      service.show('Queued toast ' + String(i), 0);
    }
    fixture.detectChanges();

    service.dismiss();
    fixture.detectChanges();

    const nextSnackBar = await rootLoader.getHarness(MatSnackBarHarness);
    expect(await nextSnackBar.getMessage()).toBe('Queued toast 6');

    // When queue is full of action (priority) toasts, non-priority show() is dropped
    (service as unknown as { queue: unknown[] }).queue.length = 0;
    for (let i = 1; i <= 20; i++) {
      service.showUndo('Undo ' + String(i), () => undefined);
    }
    service.show('Dropped transient', 0);
    expect((service as unknown as { queue: unknown[] }).queue.length).toBe(20);
  });
});
