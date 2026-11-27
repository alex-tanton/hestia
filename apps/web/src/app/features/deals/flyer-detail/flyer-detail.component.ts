import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-flyer-detail',
  standalone: true,
  template: `<div>Flyer Detail</div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlyerDetailComponent {
  readonly title = 'Flyer Detail';
}
