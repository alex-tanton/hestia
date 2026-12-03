import { describe, expect, it, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { MealModalService, type SubscribableResult } from './meal-modal.service';
import { MealPlacementDialogComponent } from '../components/meal-placement-dialog.component';
import { ListPickerDialogComponent } from '../components/list-picker-dialog.component';
import { COMPACT_BREAKPOINT } from '../../../shell/shell.component';

describe('MealModalService', () => {
  let service: MealModalService;
  let mockBreakpointObserver: { isMatched: ReturnType<typeof vi.fn> };
  let mockBottomSheet: { open: ReturnType<typeof vi.fn> };
  let mockDialog: { open: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockBreakpointObserver = {
      isMatched: vi.fn().mockReturnValue(false),
    };
    const stubObservable = <T>(val: T): SubscribableResult<T> => ({
      subscribe: (observer: (v: T) => void) => {
        observer(val);
        return { unsubscribe: vi.fn() };
      },
    });
    mockBottomSheet = {
      open: vi.fn().mockReturnValue({
        afterDismissed: () => stubObservable({ kind: 'custom', customTitle: 'Leftovers' }),
      }),
    };
    mockDialog = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => stubObservable({ kind: 'custom', customTitle: 'Tacos' }),
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        MealModalService,
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
        { provide: MatBottomSheet, useValue: mockBottomSheet },
        { provide: MatDialog, useValue: mockDialog },
      ],
    });

    service = TestBed.inject(MealModalService);
  });

  it('opens MatBottomSheet on compact mobile viewports (<600px) for meal placement', () => {
    mockBreakpointObserver.isMatched.mockReturnValue(true);

    let result: unknown;
    service
      .openMealPlacement({ date: '2026-11-24', dayName: 'Tuesday', slotName: 'dinner' })
      .subscribe((val) => {
        result = val;
      });

    expect(mockBreakpointObserver.isMatched).toHaveBeenCalledWith(COMPACT_BREAKPOINT);
    expect(mockBottomSheet.open).toHaveBeenCalledWith(MealPlacementDialogComponent, {
      data: { date: '2026-11-24', dayName: 'Tuesday', slotName: 'dinner' },
      panelClass: 'meal-placement-bottom-sheet',
    });
    expect(mockDialog.open).not.toHaveBeenCalled();
    expect(result).toEqual({ kind: 'custom', customTitle: 'Leftovers' });
  });

  it('opens 560px MatDialog on desktop viewports (>=600px) for meal placement', () => {
    mockBreakpointObserver.isMatched.mockReturnValue(false);

    let result: unknown;
    service
      .openMealPlacement({ date: '2026-11-24', dayName: 'Tuesday', slotName: 'lunch' })
      .subscribe((val) => {
        result = val;
      });

    expect(mockDialog.open).toHaveBeenCalledWith(MealPlacementDialogComponent, {
      data: { date: '2026-11-24', dayName: 'Tuesday', slotName: 'lunch' },
      width: '560px',
      maxWidth: '90vw',
      panelClass: 'meal-placement-dialog',
    });
    expect(mockBottomSheet.open).not.toHaveBeenCalled();
    expect(result).toEqual({ kind: 'custom', customTitle: 'Tacos' });
  });

  it('opens ListPickerDialogComponent responsively based on breakpoint', () => {
    mockBreakpointObserver.isMatched.mockReturnValue(true);
    service.openListPicker({ lists: [{ id: 'l1', name: 'Groceries' }] }).subscribe(vi.fn());
    expect(mockBottomSheet.open).toHaveBeenCalledWith(ListPickerDialogComponent, {
      data: { lists: [{ id: 'l1', name: 'Groceries' }] },
      panelClass: 'list-picker-bottom-sheet',
    });

    mockBreakpointObserver.isMatched.mockReturnValue(false);
    service.openListPicker({ lists: [{ id: 'l1', name: 'Groceries' }] }).subscribe(vi.fn());
    expect(mockDialog.open).toHaveBeenCalledWith(ListPickerDialogComponent, {
      data: { lists: [{ id: 'l1', name: 'Groceries' }] },
      width: '480px',
      maxWidth: '90vw',
      panelClass: 'list-picker-dialog',
    });
  });
});
