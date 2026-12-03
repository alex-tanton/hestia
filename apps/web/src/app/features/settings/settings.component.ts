import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-settings',
  standalone: true,
  template: `<div class="settings-view"></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  readonly title = 'Household Settings';
}
