import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <div class="auth-container">
      <mat-card appearance="outlined" class="auth-card">
        <mat-card-header>
          <mat-card-title>
            <h1 class="mat-headline-small">Hestia Sign In</h1>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="mat-body-medium">Authentication views will be built in Phase 24.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .auth-container {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        background-color: var(--mat-sys-surface, #fff8f6);
        padding: 16px;
      }
      .auth-card {
        width: 100%;
        max-width: 440px;
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthComponent {
  readonly title = 'Auth';
}
