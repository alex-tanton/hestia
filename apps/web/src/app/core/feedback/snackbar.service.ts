import { Injectable, inject } from '@angular/core';
import {
  MatSnackBar,
  type MatSnackBarRef,
  type TextOnlySnackBar,
} from '@angular/material/snack-bar';

export interface SnackbarRequest {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration: number;
  isAction: boolean;
}

/**
 * Singleton SnackbarService governing application-wide toast notifications.
 * Enforces single-slot serialization (NAV-03) with FIFO queuing for transient toasts
 * and prioritized indefinite hold for Undo action toasts (D-16).
 */
@Injectable({ providedIn: 'root' })
export class SnackbarService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly queue: SnackbarRequest[] = [];
  private readonly maxQueueSize = 20; // T-23-02 queue length cap against flood DoS
  private isShowing = false;
  private currentRef: MatSnackBarRef<TextOnlySnackBar> | null = null;

  /**
   * Displays a transient notification toast with 4000ms default duration (D-16).
   */
  show(message: string, duration = 4000): void {
    this.enqueue({ message, duration, isAction: false });
  }

  /**
   * Displays a prioritized Undo action toast that holds its slot indefinitely (duration: 0)
   * until acted upon or explicitly dismissed (D-16, NAV-03).
   */
  showUndo(message: string, onUndo: () => void): void {
    this.enqueue(
      {
        message,
        actionLabel: 'Undo',
        onAction: onUndo,
        duration: 0,
        isAction: true,
      },
      true,
    );
  }

  /**
   * Dismisses the currently displayed notification toast.
   */
  dismiss(): void {
    this.currentRef?.dismiss();
  }

  private enqueue(req: SnackbarRequest, priority = false): void {
    if (this.queue.length >= this.maxQueueSize) {
      // Discard oldest transient toast to prevent memory exhaustion / DoS (T-23-02)
      const dropIndex = this.queue.findIndex((item) => !item.isAction);
      if (dropIndex !== -1) {
        this.queue.splice(dropIndex, 1);
      } else if (!priority) {
        return;
      }
    }

    if (priority) {
      this.queue.unshift(req);
    } else {
      this.queue.push(req);
    }
    this.processQueue();
  }

  private processQueue(): void {
    if (this.isShowing || this.queue.length === 0) return;
    const current = this.queue.shift();
    if (!current) return;

    this.isShowing = true;

    const ref = this.snackBar.open(current.message, current.actionLabel, {
      duration: current.duration,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });

    this.currentRef = ref;

    if (current.onAction) {
      ref.onAction().subscribe(() => {
        current.onAction?.();
      });
    }

    ref.afterDismissed().subscribe(() => {
      this.isShowing = false;
      this.currentRef = null;
      this.processQueue();
    });
  }
}
