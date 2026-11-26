import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiClientService } from '../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';

export interface StoreBanner {
  id: string;
  name: string;
}

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [
    MatStepperModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="onboarding-viewport">
      <header class="onboarding-header">
        <h1 class="mat-headline-medium brand-title">Welcome to Hestia</h1>
        <p class="mat-body-medium subtitle">Let's set up your household workspace</p>
      </header>

      <mat-card appearance="outlined" class="stepper-card">
        <mat-stepper [linear]="true" #stepper class="onboarding-stepper">
          <!-- Step 1: Household Setup -->
          <mat-step
            [stepControl]="householdForm"
            [completed]="isStep1Completed()"
            label="Household"
          >
            <div class="step-content">
              <h2 class="mat-title-medium step-heading">Create or join a household</h2>
              <div class="step-placeholder">
                <p class="mat-body-medium">Configure your active household context.</p>
              </div>

              <div class="step-nav-actions">
                <button
                  mat-flat-button
                  color="primary"
                  type="button"
                  (click)="completeStep1(stepper)"
                  [disabled]="!isStep1Valid()"
                  class="step-cta-btn"
                >
                  Continue to Store Selection
                </button>
              </div>
            </div>
          </mat-step>

          <!-- Step 2: Favorite Store Selection -->
          <mat-step [completed]="isStep2Completed()" label="Favorite Stores">
            <div class="step-content">
              <h2 class="mat-title-medium step-heading">Select favorite grocery stores</h2>
              <div class="step-placeholder">
                <p class="mat-body-medium">Choose stores to customize deals and shortcuts.</p>
              </div>

              <div class="step-nav-actions">
                <button mat-button type="button" matStepperPrevious>Back</button>
                <button
                  mat-flat-button
                  color="primary"
                  type="button"
                  (click)="completeStep2(stepper)"
                  class="step-cta-btn"
                >
                  Continue to Summary
                </button>
              </div>
            </div>
          </mat-step>

          <!-- Step 3: All Set! Summary -->
          <mat-step label="All Set">
            <div class="step-content summary-content">
              <mat-icon svgIcon="check_circle" class="success-icon"></mat-icon>
              <h2 class="mat-headline-small summary-heading">All set!</h2>
              <p class="mat-body-medium">Your household workspace is configured and ready.</p>

              <div class="step-nav-actions center-actions">
                <button
                  mat-flat-button
                  color="primary"
                  type="button"
                  (click)="finishOnboarding()"
                  class="enter-dashboard-btn"
                >
                  Enter Dashboard
                </button>
              </div>
            </div>
          </mat-step>
        </mat-stepper>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .onboarding-viewport {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background-color: var(--mat-sys-surface, #fff8f6);
        box-sizing: border-box;
      }

      .onboarding-header {
        text-align: center;
        margin-bottom: 24px;
      }

      .brand-title {
        margin: 0;
        color: var(--mat-sys-primary, #8e4c32);
        font-weight: 600;
        font-size: 1.5rem;
        line-height: 1.2;
      }

      .subtitle {
        margin: 4px 0 0;
        color: var(--mat-sys-on-surface-variant, #53433e);
        font-size: 1rem;
      }

      .stepper-card {
        width: 100%;
        max-width: 680px;
        background-color: var(--mat-sys-surface-container-low, #fff1ed);
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 16px;
        padding: 16px;
        box-sizing: border-box;
      }

      .onboarding-stepper {
        background-color: transparent;
      }

      .step-content {
        padding: 16px 0;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .step-heading {
        margin: 0;
        color: var(--mat-sys-on-surface, #231a17);
        font-weight: 600;
      }

      .step-placeholder {
        padding: 8px 0;
      }

      .step-nav-actions {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 12px;
        margin-top: 16px;
      }

      .center-actions {
        justify-content: center;
      }

      .step-cta-btn {
        height: 48px;
        border-radius: 24px;
      }

      .summary-content {
        align-items: center;
        text-align: center;
      }

      .success-icon {
        width: 56px;
        height: 56px;
        color: var(--mat-sys-primary, #8e4c32);
      }

      .enter-dashboard-btn {
        width: 100%;
        max-width: 320px;
        height: 48px;
        border-radius: 24px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingComponent {
  readonly title = 'Welcome to Hestia';
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly router = inject(Router);

  @ViewChild('stepper') readonly stepper?: MatStepper;

  readonly householdChoice = signal<'create' | 'join'>('create');
  readonly householdName = signal<string>('');
  readonly postalCode = signal<string>('00000');
  readonly inviteCode = signal<string>('');
  readonly isStep1Completed = signal<boolean>(false);
  readonly isStep2Completed = signal<boolean>(false);

  readonly createdHousehold = signal<{ id: string; name: string } | null>(null);
  readonly selectedStores = signal<string[]>([]);
  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly isStep1Valid = computed<boolean>(() => {
    if (this.householdChoice() === 'create') {
      const nameValid = this.householdName().trim().length > 0;
      const postalValid = /^[0-9]{5}$/.test(this.postalCode().trim());
      return nameValid && postalValid;
    }
    return this.inviteCode().trim().length > 0;
  });

  get householdForm(): {
    readonly invalid: boolean;
    readonly valid: boolean;
    readonly pending: boolean;
    controls: {
      name: {
        value: string;
        setValue: (val: string) => void;
      };
      postalCode: {
        value: string;
        setValue: (val: string) => void;
      };
      inviteCode: {
        value: string;
        setValue: (val: string) => void;
      };
    };
  } {
    return {
      invalid: !this.isStep1Valid(),
      valid: this.isStep1Valid(),
      pending: false,
      controls: {
        name: {
          value: this.householdName(),
          setValue: (val: string) => {
            this.householdName.set(val);
          },
        },
        postalCode: {
          value: this.postalCode(),
          setValue: (val: string) => {
            this.postalCode.set(val);
          },
        },
        inviteCode: {
          value: this.inviteCode(),
          setValue: (val: string) => {
            this.inviteCode.set(val);
          },
        },
      },
    };
  }

  completeStep1(stepper: MatStepper): void {
    if (!this.isStep1Valid()) return;
    this.isStep1Completed.set(true);
    if (stepper.selected) {
      stepper.selected.completed = true;
    }
    stepper.next();
  }

  completeStep2(stepper: MatStepper): void {
    this.isStep2Completed.set(true);
    if (stepper.selected) {
      stepper.selected.completed = true;
    }
    stepper.next();
  }

  async finishOnboarding(): Promise<void> {
    const hh = this.createdHousehold();
    if (hh) {
      this.household.switchHousehold(hh.id, hh.name);
    }
    await this.router.navigate(['/dashboard']);
  }
}
