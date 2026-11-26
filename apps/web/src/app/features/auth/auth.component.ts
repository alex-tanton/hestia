import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  OnInit,
  ViewChild,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput, MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth/auth.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="auth-viewport">
      <mat-card appearance="outlined" class="auth-card">
        <mat-card-header class="auth-header">
          <mat-card-title>
            <h1 class="mat-headline-small title-text">
              {{ mode() === 'signin' ? 'Sign in to Hestia' : 'Create your account' }}
            </h1>
          </mat-card-title>
        </mat-card-header>

        <mat-card-content class="auth-content">
          <!-- Persistent Inline Error Banner (D-04) -->
          @if (errorMessage()) {
            <div class="inline-error-banner" role="alert">
              <mat-icon svgIcon="error" class="error-icon"></mat-icon>
              <span class="error-text">{{ errorMessage() }}</span>
            </div>
          }

          <form (ngSubmit)="submit()" class="auth-form" novalidate>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email address</mat-label>
              <input
                #emailInput
                matInput
                type="email"
                formControlName="email"
                [value]="email()"
                (input)="email.set($any($event.target).value)"
                [errorStateMatcher]="emailMatcher"
                autocomplete="email"
                required
              />
              @if (emailError() === 'required') {
                <mat-error>Email is required</mat-error>
              } @else if (emailError() === 'email') {
                <mat-error>Enter a valid email address</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input
                #passwordInput
                matInput
                type="password"
                formControlName="password"
                [value]="password()"
                (input)="password.set($any($event.target).value)"
                [errorStateMatcher]="passwordMatcher"
                autocomplete="current-password"
                required
              />
              @if (passwordError() === 'required') {
                <mat-error>Password is required</mat-error>
              }
            </mat-form-field>

            <div class="action-row">
              <button
                mat-flat-button
                color="primary"
                type="button"
                (click)="submit()"
                [disabled]="isSubmitting()"
                class="primary-submit-btn"
              >
                @if (isSubmitting()) {
                  <mat-progress-spinner
                    mode="indeterminate"
                    diameter="20"
                    class="btn-spinner"
                  ></mat-progress-spinner>
                } @else {
                  <span>{{ mode() === 'signin' ? 'Sign In' : 'Create Account' }}</span>
                }
              </button>
            </div>
          </form>

          <!-- Mode Toggle: Sign In vs Create Account (D-03) -->
          <div class="mode-toggle-footer">
            <button type="button" mat-button (click)="toggleMode()" class="mode-toggle-btn">
              {{
                mode() === 'signin'
                  ? "Don't have an account? Sign up"
                  : 'Already have an account? Sign in'
              }}
            </button>
          </div>

          <!-- Dev Preview Bypass -->
          <div class="dev-preview-footer">
            <button type="button" mat-button (click)="enterDevPreview()" class="dev-preview-btn">
              <mat-icon svgIcon="dashboard"></mat-icon>
              <span>Preview Adaptive Shell</span>
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .auth-viewport {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        background-color: var(--mat-sys-surface, #fff8f6);
        padding: 16px;
        box-sizing: border-box;
      }

      .auth-card {
        width: 100%;
        max-width: 440px;
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 16px;
        padding: 8px 16px 24px;
        box-sizing: border-box;
      }

      .auth-header {
        padding: 16px 8px 8px;
      }

      .title-text {
        margin: 0;
        color: var(--mat-sys-on-surface, #231a17);
        font-weight: 600;
      }

      .auth-content {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 0 8px;
      }

      .inline-error-banner {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        border-radius: 8px;
        background-color: var(--mat-sys-error-container, #ffdad6);
        color: var(--mat-sys-on-error-container, #410002);
      }

      .error-icon {
        width: 20px;
        height: 20px;
        color: var(--mat-sys-error, #ba1a1a);
        flex-shrink: 0;
      }

      .error-text {
        font-size: 0.875rem;
        line-height: 1.4;
      }

      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .full-width {
        width: 100%;
      }

      .action-row {
        margin-top: 8px;
      }

      .primary-submit-btn {
        width: 100%;
        height: 48px;
        border-radius: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .btn-spinner {
        display: inline-block;
      }

      .mode-toggle-footer,
      .dev-preview-footer {
        display: flex;
        justify-content: center;
      }

      .dev-preview-btn {
        color: var(--mat-sys-on-surface-variant, #53433e);
        font-size: 0.8125rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthComponent implements OnInit {
  readonly title = 'Auth';
  private readonly auth = inject(AuthService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly mode = signal<'signin' | 'signup'>('signin');
  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isSubmitted = signal<boolean>(false);
  @ViewChild('emailInput', { read: MatInput }) private emailInput?: MatInput;
  @ViewChild('passwordInput', { read: MatInput }) private passwordInput?: MatInput;

  readonly email = signal<string>('');
  readonly password = signal<string>('');
  readonly code = signal<string>('');

  readonly emailError = computed<'required' | 'email' | null>(() => {
    if (!this.isSubmitted()) return null;
    const val = this.email().trim();
    if (!val) return 'required';
    if (!val.includes('@')) return 'email';
    return null;
  });

  readonly passwordError = computed<'required' | null>(() => {
    if (!this.isSubmitted()) return null;
    const val = this.password();
    if (!val) return 'required';
    return null;
  });

  readonly emailMatcher = {
    isErrorState: (): boolean => !!this.emailError(),
  };

  readonly passwordMatcher = {
    isErrorState: (): boolean => !!this.passwordError(),
  };

  get authForm(): {
    controls: {
      email: {
        value: string;
        setValue: (val: string) => void;
        hasError: (err: string) => boolean;
      };
      password: {
        value: string;
        setValue: (val: string) => void;
        hasError: (err: string) => boolean;
      };
      code: {
        value: string;
        setValue: (val: string) => void;
      };
    };
    readonly valid: boolean;
    markAllAsTouched: () => void;
  } {
    return {
      controls: {
        email: {
          value: this.email(),
          setValue: (val: string) => {
            this.email.set(val);
          },
          hasError: (err: string) => this.emailError() === err,
        },
        password: {
          value: this.password(),
          setValue: (val: string) => {
            this.password.set(val);
          },
          hasError: (err: string) => this.passwordError() === err,
        },
        code: {
          value: this.code(),
          setValue: (val: string) => {
            this.code.set(val);
          },
        },
      },
      valid: !!this.email().trim() && this.email().includes('@') && !!this.password(),
      markAllAsTouched: () => {
        this.isSubmitted.set(true);
      },
    };
  }

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.has('dev')) {
      this.enterDevPreview();
    }
  }

  toggleMode(): void {
    this.mode.set(this.mode() === 'signin' ? 'signup' : 'signin');
    this.errorMessage.set(null);
  }

  async submit(): Promise<void> {
    if (!this.authForm.valid) {
      this.authForm.markAllAsTouched();
      this.emailInput?.updateErrorState();
      this.passwordInput?.updateErrorState();
      return;
    }

    const email = this.email().trim();
    const password = this.password();
    if (!email) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    try {
      if (this.mode() === 'signin') {
        await this.auth.signInWithPassword(email, password);
      } else {
        await this.auth.signUp({ email, password });
      }
      await this.router.navigate(['/dashboard']);
    } catch (err: unknown) {
      let msg = 'Authentication failed.';
      if (err && typeof err === 'object') {
        const problem = (err as { problem?: { detail?: string } }).problem;
        const detail = (err as { detail?: string }).detail;
        const message = (err as { message?: string }).message;
        msg = problem?.detail ?? detail ?? message ?? msg;
      }
      this.errorMessage.set(msg);
    } finally {
      this.isSubmitting.set(false);
    }
  }

  enterDevPreview(): void {
    if (!this.household.activeHouseholdId()) {
      this.household.switchHousehold('dev-household-1', 'Our Home');
    }
    this.auth.setDevSession();
  }
}
