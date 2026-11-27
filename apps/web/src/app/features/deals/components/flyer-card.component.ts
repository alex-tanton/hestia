import {
  Component,
  ChangeDetectionStrategy,
  computed,
  signal,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import type { Flyer } from '@hestia/shared';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatDateSafe(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length < 3) return dateStr;
  const monthIdx = parseInt(parts[1] ?? '', 10) - 1;
  const day = parseInt(parts[2] ?? '', 10);
  const month = MONTH_NAMES[monthIdx] ?? parts[1] ?? '';
  return `${month} ${String(day)}`;
}

export function formatFlyerDateRange(validFrom: string, validTo: string): string {
  return `${formatDateSafe(validFrom)} – ${formatDateSafe(validTo)}`;
}

@Component({
  selector: 'app-flyer-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatChipsModule, MatIconModule],
  template: `
    @if (flyerData(); as flyer) {
      <mat-card class="flyer-card" appearance="outlined">
        <div class="flyer-card-header">
          <div class="store-avatar">
            @if (flyer.logoUrl && !imgError()) {
              <img
                [src]="flyer.logoUrl"
                [alt]="flyer.merchantName + ' logo'"
                class="store-logo-img"
                (error)="imgError.set(true)"
              />
            } @else {
              <span class="avatar-initial">{{ merchantInitial() }}</span>
            }
          </div>
          <div class="store-details">
            <h2 class="store-name">{{ flyer.merchantName }}</h2>
            <div class="date-range">{{ dateRangeText() }}</div>
          </div>
        </div>

        <mat-card-content class="flyer-card-body">
          <div class="meta-row">
            <span class="deal-count-badge">{{ flyer.itemCount }} deals</span>
          </div>
        </mat-card-content>

        <mat-card-actions class="flyer-card-actions">
          <button
            mat-flat-button
            color="primary"
            class="browse-btn"
            (click)="browse.emit(flyer)"
            [attr.aria-label]="'Browse ' + flyer.merchantName + ' weekly flyer'"
          >
            Browse Flyer
          </button>
        </mat-card-actions>
      </mat-card>
    }
  `,
  styles: `
    .flyer-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
      border-radius: 16px;
      padding: 16px;
      box-sizing: border-box;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
      transition:
        box-shadow 200ms ease,
        transform 200ms ease;
    }

    .flyer-card:hover {
      box-shadow: var(--mat-sys-level1, 0px 1px 3px 1px rgba(0, 0, 0, 0.15));
      transform: translateY(-2px);
    }

    .flyer-card-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 12px;
    }

    .store-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background-color: var(--mat-sys-surface-container-high, #f5e2dc);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      flex-shrink: 0;
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .store-logo-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-initial {
      font-size: 20px;
      font-weight: 700;
      color: var(--mat-sys-primary, #9c4123);
    }

    .store-details {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      flex: 1;
    }

    .store-name {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      line-height: 1.3;
      color: var(--mat-sys-on-surface, #231a17);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    @media (min-width: 600px) {
      .store-name {
        font-size: 20px;
      }
    }

    .date-range {
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .flyer-card-body {
      padding: 0;
      margin: 8px 0;
    }

    .meta-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .deal-count-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      background-color: var(--mat-sys-surface-container, #faece7);
      color: var(--mat-sys-on-surface-variant, #53433e);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .flyer-card-actions {
      padding: 0;
      margin-top: 12px;
      display: flex;
      justify-content: flex-end;
    }

    .browse-btn {
      width: 100%;
    }

    @media (min-width: 600px) {
      .browse-btn {
        width: auto;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlyerCardComponent {
  private readonly _flyer = signal<Flyer | null>(null);
  readonly flyerData = this._flyer.asReadonly();

  @Input({ required: true })
  set flyer(val: Flyer | null) {
    this._flyer.set(val);
  }
  get flyer(): Flyer | null {
    return this._flyer();
  }

  @Output() readonly browse = new EventEmitter<Flyer>();

  readonly imgError = signal<boolean>(false);

  readonly merchantInitial = computed(() => {
    return this._flyer()?.merchantName.charAt(0).toUpperCase() ?? '';
  });

  readonly dateRangeText = computed(() => {
    const f = this._flyer();
    if (!f) return '';
    return formatFlyerDateRange(f.validFrom, f.validTo);
  });
}
