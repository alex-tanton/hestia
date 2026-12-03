import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-meals',
  standalone: true,
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MealsComponent {
  readonly title = 'Meal Planner';
}
