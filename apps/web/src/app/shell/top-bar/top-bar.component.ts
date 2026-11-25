import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [MatToolbarModule, MatIconModule],
  template: `
    <mat-toolbar class="top-bar">
      <h1 class="mat-headline-small top-bar-title">{{ title() }}</h1>
    </mat-toolbar>
  `,
  styles: [
    `
      .top-bar {
        background-color: var(--mat-sys-surface, #fff8f6);
        color: var(--mat-sys-on-surface, #231a17);
        display: flex;
        align-items: center;
        padding: 0 16px;
      }
      .top-bar-title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        line-height: 1.2;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBarComponent {
  readonly title = input<string>('Dashboard');
}
