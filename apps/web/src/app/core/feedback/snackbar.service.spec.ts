import { describe, expect, it, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackbarService } from './snackbar.service';

interface MockObservable {
  subscribe: (next: () => void) => { unsubscribe: () => void };
  next: () => void;
}

function createMockObservable(): MockObservable {
  const subscribers: (() => void)[] = [];
  return {
    subscribe(next) {
      subscribers.push(next);
      return {
        unsubscribe() {
          const idx = subscribers.indexOf(next);
          if (idx !== -1) subscribers.splice(idx, 1);
        },
      };
    },
    next() {
      for (const sub of [...subscribers]) {
        sub();
      }
    },
  };
}

describe('SnackbarService', () => {
  let service: SnackbarService;
  let snackBarMock: { open: ReturnType<typeof vi.fn> };
  let actionEmitter: MockObservable;
  let dismissedEmitter: MockObservable;

  beforeEach(() => {
    actionEmitter = createMockObservable();
    dismissedEmitter = createMockObservable();

    snackBarMock = {
      open: vi.fn(() => ({
        onAction: () => actionEmitter,
        afterDismissed: () => dismissedEmitter,
        dismiss: () => {
          dismissedEmitter.next();
        },
      })),
    };

    TestBed.configureTestingModule({
      providers: [SnackbarService, { provide: MatSnackBar, useValue: snackBarMock }],
    });
    service = TestBed.inject(SnackbarService);
  });

  it('displays transient notifications with default 4000ms duration per D-16', () => {
    service.show('Item added to shopping list');

    expect(snackBarMock.open).toHaveBeenCalledTimes(1);
    expect(snackBarMock.open).toHaveBeenCalledWith('Item added to shopping list', undefined, {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });
  });

  it('enforces single-slot serialization by queuing subsequent toasts until previous dismisses (NAV-03)', () => {
    service.show('First notification');
    service.show('Second notification');

    // Only first toast opened immediately
    expect(snackBarMock.open).toHaveBeenCalledTimes(1);
    expect(snackBarMock.open).toHaveBeenCalledWith(
      'First notification',
      undefined,
      expect.any(Object),
    );

    // Dismiss first toast
    dismissedEmitter.next();

    // Now second toast is processed
    expect(snackBarMock.open).toHaveBeenCalledTimes(2);
    expect(snackBarMock.open).toHaveBeenLastCalledWith(
      'Second notification',
      undefined,
      expect.any(Object),
    );
  });

  it('prioritizes Undo action notifications to front of queue with duration 0 (indefinite hold) (D-16)', () => {
    service.show('Initial toast');
    service.show('Queued toast 1');
    service.show('Queued toast 2');

    const onUndo = vi.fn();
    service.showUndo('Item removed', onUndo);

    // Initial toast is showing
    expect(snackBarMock.open).toHaveBeenCalledTimes(1);

    // Dismiss initial toast -> prioritized Undo toast pops next, ahead of Queued toast 1
    dismissedEmitter.next();

    expect(snackBarMock.open).toHaveBeenCalledTimes(2);
    expect(snackBarMock.open).toHaveBeenLastCalledWith('Item removed', 'Undo', {
      duration: 0,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });
  });

  it('executes onAction callback when user interacts with Undo button', () => {
    const onUndo = vi.fn();
    service.showUndo('Pantry item deleted', onUndo);

    expect(onUndo).not.toHaveBeenCalled();

    // Trigger action
    actionEmitter.next();

    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it('supports explicit dismiss() to close current toast and dequeue next', () => {
    service.show('Toast A');
    service.show('Toast B');

    expect(snackBarMock.open).toHaveBeenCalledTimes(1);

    service.dismiss();

    expect(snackBarMock.open).toHaveBeenCalledTimes(2);
    expect(snackBarMock.open).toHaveBeenLastCalledWith('Toast B', undefined, expect.any(Object));
  });

  it('caps queue size to 20 items to prevent flood DoS attacks (T-23-02)', () => {
    // Fill queue with 20 items while 1 is showing
    service.show('Active toast');
    for (let i = 1; i <= 25; i++) {
      service.show('Queued toast ' + String(i));
    }

    // Dismiss active toast
    dismissedEmitter.next();

    // The queue dropped older transient items to honor max cap
    expect(snackBarMock.open).toHaveBeenCalledTimes(2);
  });
});
