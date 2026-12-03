import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { type IconName } from '../../core/icons/icons';

export interface HubLauncherCard {
  readonly id: 'meals' | 'bills' | 'chores' | 'settings';
  readonly title: string;
  readonly subtitle: string;
  readonly icon: IconName;
  readonly route: [string];
  readonly actionLabel: string;
  readonly ariaLabel: string;
}

export const HUB_LAUNCHER_CARDS: readonly HubLauncherCard[] = [
  {
    id: 'meals',
    title: 'Meal Planner & Recipes',
    subtitle: 'Plan meals and browse saved recipes',
    icon: 'restaurant',
    route: ['/meals'],
    actionLabel: 'Open Meal Planner',
    ariaLabel: 'Open Meal Planner & Recipes',
  },
  {
    id: 'bills',
    title: 'Bills & Subscriptions',
    subtitle: 'Track spend, recurrence, and payments',
    icon: 'receipt_long',
    route: ['/bills'],
    actionLabel: 'Open Bills',
    ariaLabel: 'Open Bills & Subscriptions',
  },
  {
    id: 'chores',
    title: 'Chores & Errands',
    subtitle: 'Manage task rotations and household errands',
    icon: 'cleaning_services',
    route: ['/chores'],
    actionLabel: 'Open Chores',
    ariaLabel: 'Open Chores & Errands',
  },
  {
    id: 'settings',
    title: 'Household Settings',
    subtitle: 'Manage profile, members, and push alerts',
    icon: 'settings',
    route: ['/settings'],
    actionLabel: 'Open Settings',
    ariaLabel: 'Open Household Settings',
  },
];

@Component({
  selector: 'app-hub',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule, RouterLink],
  template: `
    <div class="hub-canvas">
      <div class="hub-grid">
        <!-- Inner screen views strictly demoted to <h2> per D-10 and single-<h1> hierarchy -->
        @for (card of cards; track card.id) {
          <mat-card appearance="outlined" class="hub-card" [attr.data-hub-card]="card.id">
            <mat-card-header class="card-header">
              <div mat-card-avatar class="card-avatar">
                <mat-icon [svgIcon]="card.icon"></mat-icon>
              </div>
              <mat-card-title>
                <h2 class="mat-title-medium card-heading">{{ card.title }}</h2>
              </mat-card-title>
            </mat-card-header>
            <mat-card-content class="card-content">
              <p class="mat-body-medium card-description">{{ card.subtitle }}</p>
            </mat-card-content>
            <mat-card-actions class="card-actions">
              <a
                mat-flat-button
                color="primary"
                [routerLink]="card.route"
                [attr.aria-label]="card.ariaLabel"
              >
                {{ card.actionLabel }}
              </a>
            </mat-card-actions>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .hub-canvas {
        width: 100%;
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px;
        box-sizing: border-box;
      }

      .hub-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 16px;
      }

      @media (min-width: 600px) {
        .hub-canvas {
          padding: 24px;
        }

        .hub-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }
      }

      .hub-card {
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border-radius: 16px;
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      .card-header {
        padding: 16px 16px 8px;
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

      .card-content {
        padding: 0 16px 16px;
      }

      .card-description {
        color: var(--mat-sys-on-surface-variant, #53433e);
        margin: 8px 0 0 0;
      }

      .card-actions {
        padding: 0 16px 16px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HubComponent {
  readonly title = 'Household Hub';
  readonly cards = HUB_LAUNCHER_CARDS;
}
