import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  inject,
  signal,
  computed,
  ViewChild,
  type AfterViewInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule, MatChipSelectionChange } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { householdSchema, type Household, type CreateHouseholdRequest } from '@hestia/shared';
import { ApiClientService } from '../../core/api/api-client.service';
import { ActiveHouseholdService } from '../../core/household/active-household.service';

export interface StoreBanner {
  id: string;
  name: string;
}

export interface Step1FormControls {
  name: { value: string; setValue: (val: string) => void };
  postalCode: { value: string; setValue: (val: string) => void };
  inviteCode: { value: string; setValue: (val: string) => void };
}

export interface Step1Form {
  readonly invalid: boolean;
  readonly valid: boolean;
  readonly pending: boolean;
  readonly controls: Step1FormControls;
}

export class Step1FormAdapter implements Step1Form {
  constructor(private readonly comp: OnboardingComponent) {}

  get invalid(): boolean {
    return !this.comp.isStep1Valid();
  }

  get valid(): boolean {
    return this.comp.isStep1Valid();
  }

  readonly pending = false;

  get controls(): Step1FormControls {
    return {
      name: {
        value: this.comp.householdName(),
        setValue: (val: string): void => {
          this.comp.householdName.set(val);
        },
      },
      postalCode: {
        value: this.comp.postalCode(),
        setValue: (val: string): void => {
          this.comp.postalCode.set(val);
        },
      },
      inviteCode: {
        value: this.comp.inviteCode(),
        setValue: (val: string): void => {
          this.comp.inviteCode.set(val);
        },
      },
    };
  }
}

export const POPULAR_BANNERS: StoreBanner[] = [
  { id: 'walmart', name: 'Walmart' },
  { id: 'metro', name: 'Metro' },
  { id: 'super_c', name: 'Super C' },
  { id: 'maxi', name: 'Maxi' },
  { id: 'iga', name: 'IGA' },
  { id: 'costco', name: 'Costco' },
];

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
          <!-- Step 1: Create vs Join Household (D-06) -->
          <mat-step
            [stepControl]="$any(householdForm)"
            [completed]="isStep1Completed()"
            label="Household"
          >
            <div class="step-content">
              <h2 class="mat-title-medium step-heading">Create or join a household</h2>

              <!-- Persistent Inline Error Banner (D-04, UI-SPEC error) -->
              @if (errorMessage()) {
                <div class="inline-error-banner" role="alert">
                  <mat-icon svgIcon="error" class="error-icon"></mat-icon>
                  <span class="error-text">{{ errorMessage() }}</span>
                </div>
              }

              <!-- Option Cards Grid (D-06) -->
              <div class="option-cards-grid">
                <mat-card
                  appearance="outlined"
                  class="choice-card"
                  [class.selected]="householdChoice() === 'create'"
                  (click)="setHouseholdChoice('create')"
                  tabindex="0"
                  role="button"
                  aria-label="Create a new household group"
                >
                  <mat-icon svgIcon="home" class="choice-icon"></mat-icon>
                  <div class="choice-info">
                    <span class="choice-title">Create a new household</span>
                    <span class="choice-desc">Set up a new space for your family or roommates</span>
                  </div>
                </mat-card>

                <mat-card
                  appearance="outlined"
                  class="choice-card"
                  [class.selected]="householdChoice() === 'join'"
                  (click)="setHouseholdChoice('join')"
                  tabindex="0"
                  role="button"
                  aria-label="Join an existing household with invite code"
                >
                  <mat-icon svgIcon="group" class="choice-icon"></mat-icon>
                  <div class="choice-info">
                    <span class="choice-title">Join an existing household</span>
                    <span class="choice-desc">Enter an invite token or 8-character code</span>
                  </div>
                </mat-card>
              </div>

              <!-- Form Inputs -->
              <div class="step-form">
                @if (householdChoice() === 'create') {
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Household name</mat-label>
                    <input
                      matInput
                      [value]="householdName()"
                      (input)="householdName.set($any($event.target).value)"
                      placeholder="e.g. Our Family, Maple Street Home"
                      required
                    />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Postal Code (5-digit)</mat-label>
                    <input
                      matInput
                      [value]="postalCode()"
                      (input)="postalCode.set($any($event.target).value)"
                      placeholder="12345"
                      maxlength="5"
                      required
                    />
                  </mat-form-field>
                } @else {
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Invite Code</mat-label>
                    <input
                      matInput
                      [value]="inviteCode()"
                      (input)="inviteCode.set($any($event.target).value)"
                      placeholder="Enter 8-character code or token"
                      required
                    />
                  </mat-form-field>
                }
              </div>

              <div class="step-nav-actions">
                <button
                  mat-flat-button
                  color="primary"
                  type="button"
                  (click)="submitStep1(stepper)"
                  [disabled]="!isStep1Valid() || isSubmitting()"
                  class="step-cta-btn"
                >
                  @if (isSubmitting()) {
                    <mat-progress-spinner
                      mode="indeterminate"
                      diameter="20"
                      class="btn-spinner"
                    ></mat-progress-spinner>
                  } @else {
                    <span>{{
                      householdChoice() === 'create'
                        ? 'Continue to Store Selection'
                        : 'Join Household Group'
                    }}</span>
                  }
                </button>
              </div>
            </div>
          </mat-step>

          <!-- Step 2: Favorite Store Selection (D-07) -->
          <mat-step [completed]="isStep2Completed()" label="Favorite Stores">
            <div class="step-content">
              <h2 class="mat-title-medium step-heading">Select favorite grocery stores</h2>
              <p class="mat-body-medium subtitle-desc">
                Choose stores to customize deal flyers and weekly grocery shortcuts.
              </p>

              <!-- Search Filter Input -->
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Search stores</mat-label>
                <mat-icon matPrefix svgIcon="search" class="search-prefix-icon"></mat-icon>
                <input
                  matInput
                  [value]="storeFilterQuery()"
                  (input)="storeFilterQuery.set($any($event.target).value)"
                  placeholder="Filter popular stores..."
                />
              </mat-form-field>

              <!-- Store Chips / Empty State -->
              @if (filteredBanners().length === 0) {
                <div class="empty-stores-state">
                  <h3 class="mat-title-small empty-title">No matching stores found</h3>
                  <p class="mat-body-small empty-desc">
                    No stores match your search query. Try another name or tap "Skip for now" to
                    continue.
                  </p>
                </div>
              } @else {
                <mat-chip-listbox
                  [multiple]="true"
                  class="store-chip-set"
                  aria-label="Favorite store selection"
                >
                  @for (banner of filteredBanners(); track banner.id) {
                    <mat-chip-option
                      [selected]="isStoreSelected(banner.id)"
                      (selectionChange)="onStoreSelectionChange($event, banner.id)"
                    >
                      <mat-icon svgIcon="shopping_cart" matChipAvatar></mat-icon>
                      {{ banner.name }}
                    </mat-chip-option>
                  }
                </mat-chip-listbox>
              }

              <div class="step-nav-actions split-nav-actions">
                <button mat-button type="button" matStepperPrevious>Back</button>
                <div class="right-nav-group">
                  <button
                    mat-button
                    type="button"
                    (click)="skipStores(stepper)"
                    class="skip-stores-btn"
                  >
                    Skip store selection for now
                  </button>
                  <button
                    mat-flat-button
                    color="primary"
                    type="button"
                    (click)="submitStep2(stepper)"
                    [disabled]="isSubmitting()"
                    class="step-cta-btn"
                  >
                    @if (isSubmitting()) {
                      <mat-progress-spinner
                        mode="indeterminate"
                        diameter="20"
                        class="btn-spinner"
                      ></mat-progress-spinner>
                    } @else {
                      <span>Continue to Summary</span>
                    }
                  </button>
                </div>
              </div>
            </div>
          </mat-step>

          <!-- Step 3: All Set! Summary (D-08) -->
          <mat-step label="All Set">
            <div class="step-content summary-content">
              <mat-icon svgIcon="check_circle" class="success-icon"></mat-icon>
              <h2 class="mat-headline-small summary-heading">All set!</h2>
              <p class="mat-body-medium">Your household workspace is configured and ready.</p>

              <div class="summary-details">
                <div class="detail-row">
                  <span class="detail-label">Household:</span>
                  <span
                    class="detail-value household-name-truncated"
                    [title]="createdHousehold()?.name || householdName() || 'Joined Household'"
                  >
                    {{ createdHousehold()?.name || householdName() || 'Joined Household' }}
                  </span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Favorite Stores:</span>
                  <span class="detail-value">
                    {{ selectedStores().length }} store{{
                      selectedStores().length === 1 ? '' : 's'
                    }}
                    selected
                  </span>
                </div>
              </div>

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

      .subtitle-desc {
        margin: 0;
        color: var(--mat-sys-on-surface-variant, #53433e);
        font-size: 0.9375rem;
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

      .option-cards-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 16px;
      }

      .choice-card {
        padding: 16px;
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 16px;
        cursor: pointer;
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 12px;
        background-color: var(--mat-sys-surface, #fff8f6);
        transition:
          border-color 150ms ease,
          background-color 150ms ease;

        &.selected {
          border-color: var(--mat-sys-primary, #8e4c32);
          background-color: var(--mat-sys-primary-container, #ffdbcf);
        }
      }

      .choice-icon {
        width: 32px;
        height: 32px;
        color: var(--mat-sys-primary, #8e4c32);
        flex-shrink: 0;
      }

      .choice-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .choice-title {
        font-weight: 600;
        font-size: 0.9375rem;
        color: var(--mat-sys-on-surface, #231a17);
      }

      .choice-desc {
        font-size: 0.8125rem;
        color: var(--mat-sys-on-surface-variant, #53433e);
        line-height: 1.3;
      }

      .step-form {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .full-width {
        width: 100%;
      }

      .search-prefix-icon {
        margin-right: 8px;
        color: var(--mat-sys-on-surface-variant, #53433e);
      }

      .store-chip-set {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .empty-stores-state {
        padding: 24px 16px;
        text-align: center;
        border: 1px dashed var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 12px;
      }

      .empty-title {
        margin: 0 0 4px;
        color: var(--mat-sys-on-surface, #231a17);
      }

      .empty-desc {
        margin: 0;
        color: var(--mat-sys-on-surface-variant, #53433e);
      }

      .step-nav-actions {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 12px;
        margin-top: 16px;
      }

      .split-nav-actions {
        justify-content: space-between;
      }

      .right-nav-group {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .center-actions {
        justify-content: center;
      }

      .step-cta-btn {
        height: 48px;
        border-radius: 24px;
      }

      .btn-spinner {
        display: inline-block;
      }

      .skip-stores-btn {
        color: var(--mat-sys-on-surface-variant, #53433e);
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

      .summary-details {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 16px 24px;
        background-color: var(--mat-sys-surface, #fff8f6);
        border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
        border-radius: 12px;
        width: 100%;
        max-width: 360px;
        box-sizing: border-box;
      }

      .detail-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        font-size: 0.9375rem;
      }

      .detail-label {
        font-weight: 600;
        color: var(--mat-sys-on-surface-variant, #53433e);
      }

      .detail-value {
        color: var(--mat-sys-on-surface, #231a17);
      }

      .household-name-truncated {
        max-width: 240px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        display: inline-block;
        vertical-align: bottom;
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
export class OnboardingComponent implements AfterViewInit {
  readonly title = 'Welcome to Hestia';
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly api = inject(ApiClientService);
  private readonly household = inject(ActiveHouseholdService);
  private readonly router = inject(Router);

  @ViewChild('stepper') readonly stepper?: MatStepper;

  ngAfterViewInit(): void {
    const host = this.elementRef.nativeElement as HTMLElement;
    const stepperEl = host.querySelector('mat-stepper');
    const headerContainer = host.querySelector('.mat-horizontal-stepper-header-container');
    if (stepperEl && headerContainer) {
      stepperEl.setAttribute('role', 'region');
      stepperEl.setAttribute('aria-label', 'Onboarding steps');
      stepperEl.removeAttribute('aria-orientation');
      headerContainer.setAttribute('role', 'tablist');
      headerContainer.setAttribute('aria-orientation', 'horizontal');
      headerContainer.querySelectorAll('.mat-stepper-horizontal-line').forEach((line: Element) => {
        line.setAttribute('role', 'presentation');
      });
    }
  }

  readonly popularBanners = POPULAR_BANNERS;
  readonly householdChoice = signal<'create' | 'join'>('create');
  readonly householdName = signal<string>('');
  readonly postalCode = signal<string>('00000');
  readonly inviteCode = signal<string>('');
  readonly isStep1Completed = signal<boolean>(false);
  readonly isStep2Completed = signal<boolean>(false);

  readonly createdHousehold = signal<{ id: string; name: string } | null>(null);
  readonly selectedStores = signal<string[]>([]);
  readonly storeFilterQuery = signal<string>('');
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

  readonly filteredBanners = computed<StoreBanner[]>(() => {
    const q = this.storeFilterQuery().toLowerCase().trim();
    if (!q) return this.popularBanners;
    return this.popularBanners.filter((b) => b.name.toLowerCase().includes(q));
  });

  readonly householdForm: Step1Form;

  constructor() {
    this.householdForm = new Step1FormAdapter(this);
  }

  setHouseholdChoice(choice: 'create' | 'join'): void {
    this.householdChoice.set(choice);
    this.errorMessage.set(null);
  }

  isStoreSelected(id: string): boolean {
    return this.selectedStores().includes(id);
  }

  onStoreSelectionChange(event: MatChipSelectionChange, id: string): void {
    if (!event.isUserInput) return;
    const current = this.selectedStores();
    if (event.selected) {
      if (!current.includes(id)) {
        this.selectedStores.set([...current, id]);
      }
    } else {
      this.selectedStores.set(current.filter((s) => s !== id));
    }
  }

  toggleStore(id: string): void {
    const current = this.selectedStores();
    if (current.includes(id)) {
      this.selectedStores.set(current.filter((s) => s !== id));
    } else {
      this.selectedStores.set([...current, id]);
    }
  }

  completeStep1(stepper: MatStepper): void {
    if (!this.isStep1Valid()) return;
    this.isStep1Completed.set(true);
    if (stepper.selected) {
      stepper.selected.completed = true;
    }
    stepper.next();
  }

  async submitStep1(stepper: MatStepper): Promise<void> {
    if (!this.isStep1Valid() || this.isSubmitting()) return;
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    try {
      let result: Household;
      if (this.householdChoice() === 'create') {
        const timezone =
          typeof Intl !== 'undefined'
            ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
            : 'UTC';
        const payload: CreateHouseholdRequest = {
          name: this.householdName().trim(),
          postalCode: this.postalCode().trim(),
          timezone,
        };
        result = await this.api.post<Household>('/api/households', payload, householdSchema);
      } else {
        const payload = {
          tokenOrCode: this.inviteCode().trim(),
        };
        result = await this.api.post<Household>('/api/households/join', payload, householdSchema);
      }

      this.createdHousehold.set({ id: result.id, name: result.name });
      this.isStep1Completed.set(true);
      if (stepper.selected) {
        stepper.selected.completed = true;
      }
      stepper.next();
    } catch {
      if (this.householdChoice() === 'create') {
        this.errorMessage.set(
          'Could not create household: Please check that your household name is not blank and postal code has 5 digits, then tap "Try Again".',
        );
      } else {
        this.errorMessage.set(
          'Could not join household: The invite code is invalid or expired. Check the code with your household administrator and tap "Try Again".',
        );
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }

  async submitStep2(stepper: MatStepper): Promise<void> {
    if (this.isSubmitting()) return;
    const household = this.createdHousehold();
    const stores = this.selectedStores();

    if (household && stores.length > 0) {
      this.isSubmitting.set(true);
      this.errorMessage.set(null);
      try {
        await Promise.all(
          stores.map((storeId) => {
            const banner = this.popularBanners.find((b) => b.id === storeId);
            return this.api.post(`/api/households/${household.id}/favorite-stores`, {
              merchantId: storeId,
              merchantName: banner ? banner.name : storeId,
            });
          }),
        );
      } catch {
        // Non-blocking favorite store persistence failure
      } finally {
        this.isSubmitting.set(false);
      }
    }

    this.isStep2Completed.set(true);
    if (stepper.selected) {
      stepper.selected.completed = true;
    }
    stepper.next();
  }

  skipStores(stepper: MatStepper): void {
    this.selectedStores.set([]);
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
