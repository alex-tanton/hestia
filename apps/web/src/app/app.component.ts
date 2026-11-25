import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from './core/auth/auth.service';
import { ThemeService } from './core/theme/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MatProgressSpinnerModule, MatIconModule],
  template: `
    @if (!authService.isInitialized()) {
      <div class="splash-screen" role="status" aria-label="Loading application">
        <mat-icon svgIcon="dashboard" class="splash-icon"></mat-icon>
        <mat-progress-spinner mode="indeterminate" diameter="36" />
      </div>
    } @else {
      <router-outlet />
    }
  `,
  styles: [
    `
      .splash-screen {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100vh;
        width: 100vw;
        background-color: var(--mat-sys-surface-container-lowest, #fff);
        gap: 16px;
      }
      .splash-icon {
        width: 48px;
        height: 48px;
        color: var(--mat-sys-primary, #8e4c32);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly themeService = inject(ThemeService);
  readonly authService = inject(AuthService);
}
