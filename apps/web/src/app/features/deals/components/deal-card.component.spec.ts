import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { provideAppInitializer, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DealCardComponent } from './deal-card.component';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import type { Deal } from '@hestia/shared';

function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').trim();
}

describe('DealCardComponent', () => {
  let fixture: ComponentFixture<DealCardComponent>;
  let component: DealCardComponent;
  let loader: HarnessLoader;

  const mockDeal: Deal = {
    id: 'deal-101',
    externalId: 'ext-101',
    merchantId: 'm-metro',
    merchantName: 'Metro',
    name: 'Gala Apples',
    normalizedName: 'gala apples',
    unitPrice: 249,
    priceUnit: 'lb',
    originalPrice: 399,
    discountPercent: 37,
    displayPrice: '$2.49 /lb',
    conditionalPrice: true,
    conditionalReason: 'loyalty_card',
    category: 'Produce',
    imageUrl: 'https://example.com/apples.png',
    sourceUrl: 'https://flipp.com/deals/101',
    flyerId: 'flyer-1',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    fetchedAt: '2026-11-27T10:00:00Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DealCardComponent],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DealCardComponent);
    component = fixture.componentInstance;
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  it('renders deal title, merchant tag, and price with unit (D-05, D-06)', () => {
    component.deal = mockDeal;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(textOf(compiled.querySelector('.merchant-tag'))).toBe('Metro');
    expect(textOf(compiled.querySelector('.deal-title'))).toBe('Gala Apples');
    expect(textOf(compiled.querySelector('.sale-price'))).toBe('$2.49 /lb');
    expect(textOf(compiled.querySelector('.original-price'))).toBe('$3.99');
    expect(textOf(compiled.querySelector('.discount-badge'))).toBe('-37%');
    expect(textOf(compiled.querySelector('.conditional-tag'))).toBe('With loyalty card');
  });

  it('renders thumbnail image and falls back to placeholder on image error (D-07)', () => {
    component.deal = mockDeal;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const img = compiled.querySelector<HTMLImageElement>('.deal-thumbnail-img')!;
    expect(img).toBeTruthy();
    expect(img.src).toContain('apples.png');

    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(compiled.querySelector('.deal-thumbnail-img')).toBeNull();
    expect(compiled.querySelector('.deal-thumbnail-placeholder')).toBeTruthy();
  });

  it('displays Add button when not added and emits toggleAdd on click (D-09)', async () => {
    component.deal = mockDeal;
    component.added = false;
    fixture.detectChanges();

    const toggleSpy = vi.fn();
    component.toggleAdd.subscribe(toggleSpy);

    const btn = await loader.getHarness(MatButtonHarness.with({ selector: '.deal-toggle-btn' }));
    expect(await btn.getText()).toContain('Add');
    expect(await (await btn.host()).hasClass('is-added')).toBe(false);

    await btn.click();
    expect(toggleSpy).toHaveBeenCalledWith(mockDeal);
  });

  it('displays filled Added state when added and emits toggleAdd to remove (D-12)', async () => {
    component.deal = mockDeal;
    component.added = true;
    fixture.detectChanges();

    const toggleSpy = vi.fn();
    component.toggleAdd.subscribe(toggleSpy);

    const btn = await loader.getHarness(MatButtonHarness.with({ selector: '.deal-toggle-btn' }));
    expect(await btn.getText()).toContain('Added');
    expect(await (await btn.host()).hasClass('is-added')).toBe(true);

    await btn.click();
    expect(toggleSpy).toHaveBeenCalledWith(mockDeal);
  });

  it('emits inspect event when card is clicked outside button (D-08)', () => {
    component.deal = mockDeal;
    fixture.detectChanges();

    const inspectSpy = vi.fn();
    component.inspect.subscribe(inspectSpy);

    const compiled = fixture.nativeElement as HTMLElement;
    const card = compiled.querySelector<HTMLElement>('.deal-card')!;
    card.click();

    expect(inspectSpy).toHaveBeenCalledWith(mockDeal);

    component.deal = {
      ...mockDeal,
      priceUnit: 'lb',
      originalPrice: null,
      discountPercent: null,
      conditionalReason: 'coupon',
    };
    fixture.detectChanges();
    const hostEl = fixture.nativeElement as HTMLElement;
    expect(hostEl.textContent).toContain('$2.49');
    expect(hostEl.textContent).toContain('Coupon required');

    component.deal = { ...mockDeal, conditionalReason: 'other' as never };
    fixture.detectChanges();

    component.deal = { ...mockDeal, conditionalPrice: false };
    fixture.detectChanges();

    component.deal = null;
    fixture.detectChanges();
    expect(hostEl.textContent).toBe('');
  });
});
