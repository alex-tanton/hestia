import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { FlyerCardComponent, formatDateSafe, formatFlyerDateRange } from './flyer-card.component';
import type { Flyer } from '@hestia/shared';

function textOf(el: Element | null): string {
  return (el?.textContent ?? '').trim();
}

describe('FlyerCardComponent', () => {
  let fixture: ComponentFixture<FlyerCardComponent>;
  let component: FlyerCardComponent;
  let loader: HarnessLoader;

  const mockFlyer: Flyer = {
    flyerId: 'flyer-101',
    merchantId: 'm-metro',
    merchantName: 'Metro',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    thumbnailUrl: null,
    logoUrl: 'https://example.com/metro.png',
    isFavorite: true,
    itemCount: 48,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlyerCardComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(FlyerCardComponent);
    component = fixture.componentInstance;
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  describe('date formatting utility', () => {
    it('formats date parts explicitly without timezone shift (Pitfall 1)', () => {
      expect(formatDateSafe('2026-11-24')).toBe('Nov 24');
      expect(formatDateSafe('2026-11-30')).toBe('Nov 30');
      expect(formatDateSafe('2026-01-05')).toBe('Jan 5');
    });

    it('formats date range string correctly', () => {
      expect(formatFlyerDateRange('2026-11-24', '2026-11-30')).toBe('Nov 24 – Nov 30');
    });
  });

  it('renders store details and date range in card (D-14)', async () => {
    component.flyer = mockFlyer;
    fixture.detectChanges();

    const card = await loader.getHarness(MatCardHarness.with({ selector: '.flyer-card' }));
    const cardText = await card.getText();
    expect(cardText).toContain('Metro');
    expect(cardText).toContain('Nov 24 – Nov 30');
    expect(cardText).toContain('48 deals');
  });

  it('renders store logo image when logoUrl is available and valid', () => {
    component.flyer = mockFlyer;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const img = compiled.querySelector<HTMLImageElement>('.store-logo-img')!;
    expect(img).toBeTruthy();
    expect(img.src).toContain('metro.png');
  });

  it('renders merchant initial fallback when logo fails or is absent', () => {
    const noLogoFlyer: Flyer = {
      ...mockFlyer,
      logoUrl: null,
    };
    component.flyer = noLogoFlyer;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.store-logo-img')).toBeNull();
    expect(textOf(compiled.querySelector('.avatar-initial'))).toBe('M');
  });

  it('emits browse event when Browse Flyer button is clicked (D-14)', async () => {
    component.flyer = mockFlyer;
    fixture.detectChanges();

    const browseSpy = vi.fn();
    component.browse.subscribe(browseSpy);

    const btn = await loader.getHarness(MatButtonHarness.with({ selector: '.browse-btn' }));
    await btn.click();

    expect(browseSpy).toHaveBeenCalledWith(mockFlyer);

    // Date range edge cases + null flyer
    component.flyer = { ...mockFlyer, validFrom: '2026-11-30', validTo: '2026-12-06' };
    expect(component.dateRangeText()).toBe('Nov 30 – Dec 6');
    component.flyer = { ...mockFlyer, validFrom: '2026-11-30', validTo: '2026-11-30' };
    expect(component.dateRangeText()).toBe('Nov 30 – Nov 30');
    component.flyer = { ...mockFlyer, validFrom: 'bad', validTo: 'bad' };
    expect(component.dateRangeText()).toBe('bad – bad');
    component.flyer = null;
    expect(component.merchantInitial()).toBe('');
    expect(component.dateRangeText()).toBe('');
  });
});
