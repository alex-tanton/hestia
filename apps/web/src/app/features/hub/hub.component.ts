import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-hub',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule, RouterLink],
  template: `
    <div class="hub-grid">
      <!-- Inner screen views strictly demoted to <h2> per D-10 and single-<h1> hierarchy -->
      <mat-card appearance="outlined" class="hub-card">
        <mat-card-header>
          <div mat-card-avatar class="card-avatar">
            <mat-icon svgIcon="receipt_long"></mat-icon>
          </div>
          <mat-card-title>
            <h2 class="mat-title-medium card-heading">Bills & Payments</h2>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="mat-body-medium card-description">
            Track shared recurring expenses, split utility costs, and monitor upcoming due dates.
          </p>
        </mat-card-content>
        <mat-card-actions>
          <a mat-button routerLink="/deals">View Deals & Bills</a>
        </mat-card-actions>
      </mat-card>

      <mat-card appearance="outlined" class="hub-card">
        <mat-card-header>
          <div mat-card-avatar class="card-avatar">
            <mat-icon svgIcon="cleaning_services"></mat-icon>
          </div>
          <mat-card-title>
            <h2 class="mat-title-medium card-heading">Chores & Rotation</h2>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="mat-body-medium card-description">
            Assign, schedule, and rotate recurring household duties fairly among members.
          </p>
        </mat-card-content>
        <mat-card-actions>
          <button mat-button disabled>Coming Soon</button>
        </mat-card-actions>
      </mat-card>

      <mat-card appearance="outlined" class="hub-card">
        <mat-card-header>
          <div mat-card-avatar class="card-avatar">
            <mat-icon svgIcon="restaurant"></mat-icon>
          </div>
          <mat-card-title>
            <h2 class="mat-title-medium card-heading">Pantry Inventory</h2>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="mat-body-medium card-description">
            Monitor staple ingredients, track expiration dates, and restock before items run out.
          </p>
        </mat-card-content>
        <mat-card-actions>
          <a mat-button routerLink="/meals">View Pantry</a>
        </mat-card-actions>
      </mat-card>

      <mat-card appearance="outlined" class="hub-card">
        <mat-card-header>
          <div mat-card-avatar class="card-avatar">
            <mat-icon svgIcon="group"></mat-icon>
          </div>
          <mat-card-title>
            <h2 class="mat-title-medium card-heading">Household Settings & Members</h2>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="mat-body-medium card-description">
            Manage household profiles, member invitations, permissions, and synchronization.
          </p>
        </mat-card-content>
        <mat-card-actions>
          <a mat-button routerLink="/settings">Manage Household</a>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .hub-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
      }

      .hub-card {
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border-radius: 16px;
        border: 1px solid var(--mat-sys-outline-variant, #d8c2bb);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      .card-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--mat-sys-secondary-container, #ffdcc1);
        color: var(--mat-sys-on-secondary-container, #2e1505);
        border-radius: 50%;
        width: 40px;
        height: 40px;
      }

      .card-heading {
        margin: 0;
        color: var(--mat-sys-on-surface, #231a17);
        font-weight: 600;
      }

      .card-description {
        color: var(--mat-sys-on-surface-variant, #53433e);
        margin: 8px 0 0 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HubComponent {
  readonly title = 'Hub';
}
