import { inject, provideAppInitializer } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { render, screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { AppComponent } from './app.component';
import { registerMaterialSymbols } from './core/icons/icon-registry';

describe('AppComponent', () => {
  it('mounts cleanly and displays application title', async () => {
    const { container } = await render(AppComponent, {
      providers: [
        provideAppInitializer(() => {
          const registry = inject(MatIconRegistry);
          const sanitizer = inject(DomSanitizer);
          registerMaterialSymbols(registry, sanitizer);
        }),
      ],
    });
    expect(container).toBeDefined();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hestia Foundation');
  });
});
