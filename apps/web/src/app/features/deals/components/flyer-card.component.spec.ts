import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlyerCardComponent, formatDateSafe, formatFlyerDateRange } from './flyer-card.component';
import type { Flyer } from '@hestia/shared';

function textOf(el: Element | null): string {
  return (el?.textContent ?? '').trim();
}

describe('FlyerCardComponent', () => {
  let fixture: ComponentFixture<FlyerCardComponent>;
  let component: FlyerCardComponent;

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FlyerCardComponent],
    });

    fixture = TestBed.createComponent(FlyerCardComponent);
    component = fixture.componentInstance;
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

  it('renders store details and date range in card (D-14)', () => {
    component.flyer = mockFlyer;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(textOf(compiled.querySelector('.store-name'))).toBe('Metro');
    expect(textOf(compiled.querySelector('.date-range'))).toBe('Nov 24 – Nov 30');
    expect(textOf(compiled.querySelector('.deal-count-badge'))).toBe('48 deals');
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

  it('emits browse event when Browse Flyer button is clicked (D-14)', () => {
    component.flyer = mockFlyer;
    fixture.detectChanges();

    const browseSpy = vi.fn();
    component.browse.subscribe(browseSpy);

    const compiled = fixture.nativeElement as HTMLElement;
    const btn = compiled.querySelector<HTMLButtonElement>('.browse-btn')!;
    btn.click();

    expect(browseSpy).toHaveBeenCalledWith(mockFlyer);
  });
});
