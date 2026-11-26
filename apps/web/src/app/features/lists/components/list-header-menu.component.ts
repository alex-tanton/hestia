import { Component, ChangeDetectionStrategy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-list-header-menu',
  standalone: true,
  imports: [CommonModule, MatMenuModule, MatButtonModule, MatIconModule],
  template: `
    <button mat-icon-button [matMenuTriggerFor]="menu" aria-label="List options menu">
      <mat-icon svgIcon="more_vert"></mat-icon>
    </button>

    <mat-menu #menu="matMenu" xPosition="before" class="list-options-menu">
      <button mat-menu-item (click)="renameList.emit()">
        <mat-icon svgIcon="edit"></mat-icon>
        <span>Rename list</span>
      </button>

      <button mat-menu-item (click)="clearBought.emit()">
        <mat-icon svgIcon="cleaning_services"></mat-icon>
        <span>Clear bought items</span>
      </button>

      <button mat-menu-item (click)="archiveList.emit()">
        <mat-icon svgIcon="receipt_long"></mat-icon>
        <span>Archive list</span>
      </button>

      <button mat-menu-item class="destructive-menu-item" (click)="deleteList.emit()">
        <mat-icon svgIcon="delete" class="destructive-icon"></mat-icon>
        <span class="destructive-text">Delete list</span>
      </button>
    </mat-menu>
  `,
  styles: `
    .destructive-icon {
      color: var(--mat-sys-error, #ba1a1a);
    }

    .destructive-text {
      color: var(--mat-sys-error, #ba1a1a);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListHeaderMenuComponent {
  @Output() readonly renameList = new EventEmitter<void>();
  @Output() readonly clearBought = new EventEmitter<void>();
  @Output() readonly archiveList = new EventEmitter<void>();
  @Output() readonly deleteList = new EventEmitter<void>();
}
