import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <div class="dashboard-view">
      <mat-card appearance="outlined" class="overview-card">
        <mat-card-header>
          <mat-card-title>
            <h2 class="mat-title-medium card-heading">Welcome to Hestia</h2>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="mat-body-medium">
            Your unified household assistant. Manage shopping lists, meal plans, grocery deals, and
            chores from one calm, responsive workspace.
          </p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .dashboard-view {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .overview-card {
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border-radius: 16px;
      }
      .card-heading {
        margin: 0;
        color: var(--mat-sys-on-surface);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  readonly title = 'Dashboard';
}
