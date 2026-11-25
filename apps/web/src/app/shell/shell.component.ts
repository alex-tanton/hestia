import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { TopBarComponent } from './top-bar/top-bar.component';

export const COMPACT_BREAKPOINT = '(max-width: 599.98px)';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, TopBarComponent],
  template: `
    <div class="shell-layout" [class.is-mobile]="isMobile()">
      <app-top-bar [title]="pageTitle()" />
      <main class="shell-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [
    `
      .shell-layout {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }
      .shell-content {
        flex: 1;
        padding: 16px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);

  private readonly breakpointState = toSignal(this.breakpointObserver.observe(COMPACT_BREAKPOINT), {
    initialValue: { matches: false, breakpoints: {} },
  });

  readonly isMobile = computed(() => this.breakpointState().matches);

  readonly pageTitle = signal<string>('Dashboard');
}
