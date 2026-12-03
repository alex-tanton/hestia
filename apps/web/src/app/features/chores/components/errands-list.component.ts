import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import type { Errand } from '@hestia/shared';
import { SnackbarService } from '../../../core/feedback/snackbar.service';
import { ChoresService } from '../services/chores.service';

@Component({
  selector: 'app-errands-list',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  template: `
    <div class="errands-container">
      <div class="errands-header">
        <h2 class="section-heading">Errands</h2>
        @if (!isAdding()) {
          <button mat-flat-button color="primary" type="button" (click)="startAdding()">
            <mat-icon svgIcon="add"></mat-icon>
            Add Errand
          </button>
        }
      </div>

      @if (isAdding()) {
        <form class="add-errand-form" (submit)="$event.preventDefault(); submitNewErrand()">
          <mat-form-field appearance="outline" class="errand-input-field">
            <mat-label>Errand description</mat-label>
            <input
              matInput
              type="text"
              [value]="newErrandName()"
              (input)="onNameInput($event)"
              placeholder="e.g., Drop off dry cleaning"
              required
            />
          </mat-form-field>
          <div class="add-errand-actions">
            <button mat-button type="button" (click)="cancelAdding()">Cancel</button>
            <button
              mat-flat-button
              color="primary"
              type="submit"
              [disabled]="newErrandName().trim().length === 0 || isSaving()"
            >
              Add
            </button>
          </div>
        </form>
      }

      @if (openErrands().length === 0 && doneErrands().length === 0) {
        <mat-card class="empty-errands-card" appearance="outlined">
          <mat-card-content class="empty-errands-content">
            <mat-icon svgIcon="task_alt" class="empty-icon"></mat-icon>
            <h3 class="empty-title">No active errands</h3>
            <p class="empty-subtitle">Add one-off household tasks or quick trips to track here.</p>
            @if (!isAdding()) {
              <button mat-flat-button color="primary" type="button" (click)="startAdding()">
                + Add Errand
              </button>
            }
          </mat-card-content>
        </mat-card>
      } @else {
        <div class="errands-list">
          @for (errand of openErrands(); track errand.id) {
            <div class="errand-row">
              <mat-checkbox
                [checked]="false"
                [attr.aria-label]="'Mark errand ' + errand.name + ' as completed'"
                (change)="onToggleErrand(errand)"
              ></mat-checkbox>
              <span class="errand-name">{{ errand.name }}</span>
              <button
                mat-icon-button
                type="button"
                [attr.aria-label]="'Delete errand ' + errand.name"
                (click)="onDeleteErrand(errand)"
              >
                <mat-icon svgIcon="delete"></mat-icon>
              </button>
            </div>
          }

          @for (errand of doneErrands(); track errand.id) {
            <div class="errand-row errand-done">
              <mat-checkbox
                [checked]="true"
                [attr.aria-label]="'Mark errand ' + errand.name + ' as open'"
                (change)="onToggleErrand(errand)"
              ></mat-checkbox>
              <span class="errand-name text-strikethrough">{{ errand.name }}</span>
              <button
                mat-icon-button
                type="button"
                [attr.aria-label]="'Delete errand ' + errand.name"
                (click)="onDeleteErrand(errand)"
              >
                <mat-icon svgIcon="delete"></mat-icon>
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .errands-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 16px;
    }

    .errands-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    .section-heading {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .add-errand-form {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 16px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .errand-input-field {
      width: 100%;
    }

    .add-errand-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    .errands-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .errand-row {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 48px;
      padding: 4px 12px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .errand-row.errand-done {
      opacity: 0.7;
    }

    .errand-name {
      flex: 1;
      font-size: 16px;
      font-weight: 400;
      line-height: 1.5;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .text-strikethrough {
      text-decoration: line-through;
      opacity: 0.5;
    }

    .empty-errands-card {
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border-color: var(--mat-sys-outline-variant, #d7c2bb);
    }

    .empty-errands-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 32px 16px;
      gap: 12px;
    }

    .empty-icon {
      width: 40px;
      height: 40px;
      color: var(--mat-sys-primary, #8e4c32);
    }

    .empty-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .empty-subtitle {
      margin: 0;
      font-size: 16px;
      color: var(--mat-sys-on-surface-variant, #52433e);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrandsListComponent {
  private readonly choresService = inject(ChoresService);
  private readonly snackbar = inject(SnackbarService);

  readonly errandsQuery = this.choresService.getErrandsQuery();
  readonly openErrands = this.choresService.openErrands;
  readonly doneErrands = this.choresService.doneErrands;

  readonly isAdding = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);
  readonly newErrandName = signal<string>('');

  startAdding(): void {
    this.newErrandName.set('');
    this.isAdding.set(true);
  }

  cancelAdding(): void {
    this.newErrandName.set('');
    this.isAdding.set(false);
  }

  onNameInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.newErrandName.set(target.value);
  }

  async submitNewErrand(): Promise<void> {
    const name = this.newErrandName().trim();
    if (!name) return;

    this.isSaving.set(true);
    try {
      await this.choresService.createErrand({ name });
      this.newErrandName.set('');
      this.isAdding.set(false);
    } catch {
      this.snackbar.show('Failed to add errand.');
    } finally {
      this.isSaving.set(false);
    }
  }

  async onToggleErrand(errand: Errand): Promise<void> {
    const nextStatus = errand.status === 'done' ? 'open' : 'done';
    try {
      await this.choresService.completeErrand(errand.id, nextStatus);
    } catch {
      this.snackbar.show('Failed to update errand.');
    }
  }

  async onDeleteErrand(errand: Errand): Promise<void> {
    try {
      await this.choresService.deleteErrand(errand.id);
    } catch {
      this.snackbar.show('Failed to delete errand.');
    }
  }
}
