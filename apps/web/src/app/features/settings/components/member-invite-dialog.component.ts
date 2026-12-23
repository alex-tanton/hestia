import { ChangeDetectionStrategy, Component, inject, signal, type OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import type { CreatedInvite } from '@hestia/shared';
import { SettingsService } from '../services/settings.service';
import { SnackbarService } from '../../../core/feedback/snackbar.service';

@Component({
  selector: 'app-member-invite-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="invite-modal">
      <div class="invite-header">
        <h2 class="invite-title">Invite Household Member</h2>
        <button mat-icon-button aria-label="Close dialog" (click)="close()">
          <mat-icon svgIcon="close"></mat-icon>
        </button>
      </div>

      @if (loading()) {
        <div class="invite-loading">
          <mat-spinner diameter="32"></mat-spinner>
          <span>Generating invitation credentials...</span>
        </div>
      } @else if (error()) {
        <div class="invite-error">
          <p>{{ error() }}</p>
          <button mat-flat-button color="primary" (click)="generateInvite()">
            Retry Connection
          </button>
        </div>
      } @else {
        @if (invite(); as creds) {
          <div class="invite-credentials">
            <p class="invite-description">
              Share this link or 8-character code with a family member or roommate to invite them to
              your household.
            </p>

            <mat-form-field appearance="outline" class="link-field">
              <mat-label>Invite Link</mat-label>
              <input matInput readonly [value]="creds.link" aria-label="Household invite link" />
              <button
                mat-icon-button
                matSuffix
                type="button"
                aria-label="Copy household invite link to clipboard"
                (click)="copyToClipboard(creds.link)"
              >
                <mat-icon svgIcon="content_copy"></mat-icon>
              </button>
            </mat-form-field>

            <div class="code-box">
              <div class="code-meta">
                <span class="code-label">8-Character Invite Code</span>
                <span class="code-value">{{ creds.code }}</span>
              </div>
              <button
                mat-flat-button
                color="primary"
                type="button"
                aria-label="Copy household invite code to clipboard"
                (click)="copyToClipboard(creds.code)"
              >
                <mat-icon svgIcon="content_copy"></mat-icon>
                Copy Invite Code
              </button>
            </div>
          </div>
        }
      }

      <div class="invite-actions">
        <button mat-button type="button" (click)="close()">Close Invite Dialog</button>
      </div>
    </div>
  `,
  styles: `
    .invite-modal {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 24px;
    }

    .invite-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .invite-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .invite-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 24px 0;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .invite-error {
      display: flex;
      flex-direction: column;
      gap: 12px;
      color: var(--mat-sys-error, #ba1a1a);
    }

    .invite-credentials {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .invite-description {
      margin: 0;
      font-size: 16px;
      line-height: 1.5;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .link-field {
      width: 100%;
    }

    .code-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 16px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container-low, #fff1ed);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .code-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .code-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .code-value {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 24px;
      font-weight: 600;
      letter-spacing: 0.12em;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .invite-actions {
      display: flex;
      justify-content: flex-end;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberInviteDialogComponent implements OnInit {
  private readonly settingsService = inject(SettingsService);
  private readonly snackbar = inject(SnackbarService);
  private readonly dialogRef = inject(MatDialogRef<MemberInviteDialogComponent>, {
    optional: true,
  });
  private readonly sheetRef = inject(MatBottomSheetRef<MemberInviteDialogComponent>, {
    optional: true,
  });

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly invite = signal<CreatedInvite | null>(null);

  ngOnInit(): void {
    void this.generateInvite();
  }

  async generateInvite(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const created = await this.settingsService.createInvite();
      this.invite.set(created);
    } catch {
      this.error.set('Failed to create invite: Could not generate invitation credentials.');
    } finally {
      this.loading.set(false);
    }
  }

  async copyToClipboard(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.snackbar.show('Household invite credentials copied to clipboard.');
    } catch {
      this.snackbar.show('Unable to copy to clipboard.');
    }
  }

  close(): void {
    this.dialogRef?.close();
    this.sheetRef?.dismiss();
  }
}
