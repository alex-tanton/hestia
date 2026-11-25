import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule],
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
          <p class="mat-body-small auth-note">
            For development preview of the adaptive shell and navigation, you can continue to the
            dashboard below.
          </p>
        </mat-card-content>
        <mat-card-actions class="auth-actions">
          <button mat-flat-button (click)="enterDevPreview()" class="dev-preview-btn">
            <mat-icon svgIcon="dashboard"></mat-icon>
            <span>Preview Adaptive Shell</span>
          </button>
        </mat-card-actions>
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
      .auth-note {
        margin-top: 8px;
        color: var(--mat-sys-on-surface-variant);
      }
      .auth-actions {
        display: flex;
        justify-content: flex-end;
        padding: 16px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthComponent implements OnInit {
  readonly title = 'Auth';
  private readonly auth = inject(AuthService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.has('dev')) {
      this.enterDevPreview();
    }
  }

  enterDevPreview(): void {
    if (!this.household.activeHouseholdId()) {
      this.household.switchHousehold('dev-household-1', 'Our Home');
    }
    this.auth.setDevSession();
  }
}
