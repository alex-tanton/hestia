import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from 'vitest';
import { inject, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { HubComponent, HUB_LAUNCHER_CARDS } from './hub.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';

describe('HubComponent', () => {
  let fixture: ComponentFixture<HubComponent>;
  let component: HubComponent;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HubComponent],
      providers: [
        provideRouter([
          { path: 'meals', component: HubComponent },
          { path: 'bills', component: HubComponent },
          { path: 'chores', component: HubComponent },
          { path: 'settings', component: HubComponent },
        ]),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HubComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
  });

  it('creates HubComponent with Household Hub title', () => {
    expect(component).toBeTruthy();
    expect(component.title).toBe('Household Hub');
  });

  it('renders 4 launcher cards in the 2x2 hub grid with h2 headings', () => {
    const grid = compiled.querySelector('.hub-grid');
    expect(grid).toBeTruthy();

    const cards = compiled.querySelectorAll('.hub-card');
    expect(cards.length).toBe(4);

    const headings = Array.from(compiled.querySelectorAll('.hub-card h2.card-heading')).map(
      (el) => el.textContent,
    );
    expect(headings).toEqual([
      'Meal Planner & Recipes',
      'Bills & Subscriptions',
      'Chores & Errands',
      'Household Settings',
    ]);
  });

  it('renders expected icons and subtitles for all 4 domain cards', () => {
    for (const expected of HUB_LAUNCHER_CARDS) {
      const cardEl = compiled.querySelector(`[data-hub-card="${expected.id}"]`);
      expect(cardEl).toBeTruthy();

      const iconEl = cardEl?.querySelector('.card-avatar mat-icon');
      const svgIconAttr =
        iconEl?.getAttribute('ng-reflect-svg-icon') ?? iconEl?.getAttribute('svgIcon');
      expect(svgIconAttr).toBe(expected.icon);

      const subtitleEl = cardEl?.querySelector('.card-description');
      expect(String(subtitleEl?.textContent).trim()).toBe(expected.subtitle);
    }
  });

  it('routes cleanly to /meals, /bills, /chores, and /settings via static router links', () => {
    const links = Array.from(compiled.querySelectorAll('.hub-card a[href]'));
    expect(links.length).toBe(4);

    const hrefs = links.map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['/meals', '/bills', '/chores', '/settings']);

    const ariaLabels = links.map((link) => link.getAttribute('aria-label'));
    expect(ariaLabels).toEqual([
      'Open Meal Planner & Recipes',
      'Open Bills & Subscriptions',
      'Open Chores & Errands',
      'Open Household Settings',
    ]);
  });
});
