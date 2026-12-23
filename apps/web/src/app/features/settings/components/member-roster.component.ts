import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-member-roster',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatChipsModule, MatIconModule, MatListModule],
  template: `
    <div class="member-roster">
      <div class="roster-header">
        <p class="roster-summary">
          {{ members().length }}
          {{ members().length === 1 ? 'member' : 'members' }} in this household
        </p>
        <button mat-flat-button color="primary" (click)="inviteRequested.emit()">
          Invite Member
        </button>
      </div>

      @if (members().length > 0) {
        <mat-list class="member-list">
          @for (member of members(); track member.userId) {
            <mat-list-item class="member-row">
              <div class="member-content">
                <div class="member-identity">
                  <div class="member-avatar" aria-hidden="true">
                    {{ getInitial(member.displayName) }}
                  </div>
                  <div class="member-details">
                    <span class="member-name">{{ member.displayName }}</span>
                    <span class="member-joined"
                      >Joined {{ formatJoinedDate(member.joinedAt) }}</span
                    >
                  </div>
                </div>
                <mat-chip class="role-chip" [class.admin-chip]="member.role === 'admin'">
                  {{ member.role === 'admin' ? 'Admin' : 'Member' }}
                </mat-chip>
              </div>
            </mat-list-item>
          }
        </mat-list>
      }

      @if (members().length <= 1) {
        <div class="solo-guidance">
          <mat-icon svgIcon="group" class="solo-icon"></mat-icon>
          <div class="solo-copy">
            <h3 class="solo-heading">No other members in household</h3>
            <p class="solo-body">
              You are the only member in this household group. Tap "Invite Member" to generate an
              invitation link and 8-character code for family or roommates.
            </p>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .member-roster {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .roster-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .roster-summary {
      margin: 0;
      font-size: 14px;
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .member-list {
      padding: 0;
    }

    .member-row {
      height: auto !important;
      min-height: 56px;
      padding: 8px 0;
    }

    .member-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      width: 100%;
    }

    .member-identity {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1;
    }

    .member-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background-color: var(--mat-sys-primary-container, #ffdbcf);
      color: var(--mat-sys-on-primary-container, #3a0b00);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 600;
      flex-shrink: 0;
    }

    .member-details {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .member-name {
      font-size: 16px;
      font-weight: 400;
      line-height: 1.5;
      color: var(--mat-sys-on-surface, #231a17);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .member-joined {
      font-size: 14px;
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .role-chip {
      font-size: 14px;
      font-weight: 600;
    }

    .admin-chip {
      --mdc-chip-elevated-container-color: var(--mat-sys-primary-container, #ffdbcf);
      --mdc-chip-label-text-color: var(--mat-sys-on-primary-container, #3a0b00);
    }

    .solo-guidance {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 16px;
      border-radius: 12px;
      background-color: var(--mat-sys-surface-container, #faece7);
      border: 1px solid var(--mat-sys-outline-variant, #d7c2bb);
    }

    .solo-icon {
      flex-shrink: 0;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }

    .solo-copy {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .solo-heading {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--mat-sys-on-surface, #231a17);
    }

    .solo-body {
      margin: 0;
      font-size: 14px;
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant, #53433e);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberRosterComponent {
  private readonly settingsService = inject(SettingsService);

  readonly inviteRequested = output();
  readonly membersQuery = this.settingsService.getMembersQuery();
  readonly members = computed(() => this.membersQuery.data() ?? []);

  getInitial(name: string): string {
    const trimmed = name.trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
  }

  formatJoinedDate(iso: string): string {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  }
}
