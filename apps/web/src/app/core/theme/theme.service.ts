import { Injectable, signal, effect, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type ThemePreference = 'light' | 'dark' | 'auto';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'hestia-theme';
  private readonly mediaQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  private readonly _preference = signal<ThemePreference>(this.getInitialPreference());
  readonly preference = this._preference.asReadonly();

  private readonly _isDark = signal<boolean>(false);
  readonly isDark = this._isDark.asReadonly();

  constructor() {
    this.updateResolvedTheme();

    if (this.mediaQuery) {
      this.mediaQuery.addEventListener('change', () => {
        if (this.preference() === 'auto') {
          this.updateResolvedTheme();
        }
      });
    }

    effect(() => {
      const dark = this.isDark();
      const html = this.document.documentElement;
      if (dark) {
        html.classList.add('dark-theme');
      } else {
        html.classList.remove('dark-theme');
      }
    });
  }

  setPreference(pref: ThemePreference): void {
    const raw = pref as string;
    const sanitized: ThemePreference = raw === 'light' || raw === 'dark' ? raw : 'auto';
    this._preference.set(sanitized);
    try {
      localStorage.setItem(this.storageKey, sanitized);
    } catch {
      // Storage access may fail in private browsing mode or sandboxed environments
    }
    this.updateResolvedTheme();
  }

  private getInitialPreference(): ThemePreference {
    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved === 'light' || saved === 'dark' ? saved : 'auto';
    } catch {
      return 'auto';
    }
  }

  private updateResolvedTheme(): void {
    const pref = this.preference();
    const resolvedDark =
      pref === 'dark' || (pref === 'auto' && (this.mediaQuery?.matches ?? false));
    this._isDark.set(resolvedDark);
  }
}
