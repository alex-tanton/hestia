import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type HarnessLoader } from '@angular/cdk/testing';
import { expect, vi } from 'vitest';
import { inject, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatIconRegistry } from '@angular/material/icon';
import { MatIconHarness } from '@angular/material/icon/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { HubComponent, HUB_LAUNCHER_CARDS } from './hub.component';
import { registerMaterialSymbols } from '../../core/icons/icon-registry';

describe('HubComponent', () => {
  let fixture: ComponentFixture<HubComponent>;
  let component: HubComponent;
  let loader: HarnessLoader;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HubComponent],
      providers: [
        provideNoopAnimations(),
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
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates HubComponent with Household Hub title', () => {
    expect(component).toBeTruthy();
    expect(component.title).toBe('Household Hub');
  });

  it('renders 4 launcher cards in the 2x2 hub grid with expected titles via MatCardHarness', async () => {
    const cards = await loader.getAllHarnesses(MatCardHarness.with({ selector: '.hub-card' }));
    expect(cards).toHaveLength(4);

    const headings = await Promise.all(cards.map((card) => card.getTitleText()));
    expect(headings).toEqual([
      'Meal Planner & Recipes',
      'Bills & Subscriptions',
      'Chores & Errands',
      'Household Settings',
    ]);
  });

  it('renders expected icons and subtitles for all 4 domain cards', async () => {
    for (const expected of HUB_LAUNCHER_CARDS) {
      const card = await loader.getHarness(
        MatCardHarness.with({ selector: `[data-hub-card="${expected.id}"]` }),
      );
      const icon = await card.getHarness(MatIconHarness.with({ ancestor: '.card-avatar' }));
      expect(await icon.getName()).toBe(expected.icon);
      expect(await card.getText()).toContain(expected.subtitle);
    }
  });

  it('renders accessible launcher buttons routing to /meals, /bills, /chores, and /settings', async () => {
    const buttons = await loader.getAllHarnesses(
      MatButtonHarness.with({ selector: '.hub-card a[mat-flat-button]' }),
    );
    expect(buttons).toHaveLength(4);

    const expectedRoutes = ['/meals', '/bills', '/chores', '/settings'];
    const expectedLabels = [
      'Open Meal Planner & Recipes',
      'Open Bills & Subscriptions',
      'Open Chores & Errands',
      'Open Household Settings',
    ];

    for (let i = 0; i < buttons.length; i++) {
      const host = await buttons[i]!.host();
      expect(await host.getAttribute('href')).toBe(expectedRoutes[i]);
      expect(await host.getAttribute('aria-label')).toBe(expectedLabels[i]);
    }
  });
});
