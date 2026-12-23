import { Component, provideAppInitializer, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { BreakpointObserver } from '@angular/cdk/layout';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { MatBottomSheet, MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatBottomSheetHarness } from '@angular/material/bottom-sheet/testing';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DealModalService } from './deal-modal.service';
import { registerMaterialSymbols } from '../../../core/icons/icon-registry';
import {
  createMockBreakpointObserver,
  type MockBreakpointController,
} from '../../../testing/breakpoint.mock';
import type { Deal } from '@hestia/shared';

@Component({
  selector: 'app-deal-modal-test-host',
  standalone: true,
  template: '',
})
class DealModalTestHostComponent {
  readonly hostReady = true;
}

describe('DealModalService', () => {
  let fixture: ComponentFixture<DealModalTestHostComponent>;
  let rootLoader: HarnessLoader;
  let service: DealModalService;
  let mockBreakpoint: MockBreakpointController;
  let dialog: MatDialog;
  let bottomSheet: MatBottomSheet;

  const mockDeal: Deal = {
    id: 'deal-101',
    externalId: 'ext-101',
    merchantId: 'm-metro',
    merchantName: 'Metro',
    name: 'Gala Apples 3lb bag',
    normalizedName: 'gala apples 3lb bag',
    unitPrice: 299,
    priceUnit: 'each',
    originalPrice: 499,
    discountPercent: 40,
    displayPrice: '$2.99',
    conditionalPrice: false,
    conditionalReason: null,
    category: 'Produce',
    imageUrl: 'https://example.com/apples.png',
    sourceUrl: 'https://flipp.com/deals/101',
    flyerId: 'flyer-1',
    validFrom: '2026-11-24',
    validTo: '2026-11-30',
    fetchedAt: '2026-11-27T10:00:00Z',
  };

  beforeEach(async () => {
    mockBreakpoint = createMockBreakpointObserver('desktop');

    await TestBed.configureTestingModule({
      imports: [DealModalTestHostComponent, MatBottomSheetModule, MatDialogModule],
      providers: [
        provideNoopAnimations(),
        provideAppInitializer(() => {
          registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
        }),
        DealModalService,
        { provide: BreakpointObserver, useValue: mockBreakpoint },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DealModalTestHostComponent);
    fixture.detectChanges();
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    service = TestBed.inject(DealModalService);
    dialog = TestBed.inject(MatDialog);
    bottomSheet = TestBed.inject(MatBottomSheet);
  });

  afterEach(() => {
    dialog.closeAll();
    bottomSheet.dismiss();
  });

  describe('openFilterDialog', () => {
    it('opens MatBottomSheet on mobile (<600px) (D-04)', async () => {
      mockBreakpoint.setMatches('mobile');

      const filterData = { sort: 'relevance' as const, scope: 'favorites' as const };
      service.openFilterDialog(filterData);
      fixture.detectChanges();

      const sheet = await rootLoader.getHarness(MatBottomSheetHarness);
      expect(await sheet.getAriaLabel()).toBeNull();
      const dialogs = await rootLoader.getAllHarnesses(MatDialogHarness);
      expect(dialogs.length).toBe(0);

      await sheet.dismiss();
    });

    it('opens MatDialog on desktop (>=600px) (D-04)', async () => {
      mockBreakpoint.setMatches('desktop');

      const filterData = { sort: 'price' as const, scope: 'all' as const };
      service.openFilterDialog(filterData);
      fixture.detectChanges();

      const dialogHarness = await rootLoader.getHarness(MatDialogHarness);
      expect(await dialogHarness.getText()).toContain('Filter & Sort Deals');
      const sheets = await rootLoader.getAllHarnesses(MatBottomSheetHarness);
      expect(sheets.length).toBe(0);

      await dialogHarness.close();
    });
  });

  describe('openDealDetails', () => {
    it('opens MatBottomSheet on mobile (<600px) (D-08)', async () => {
      mockBreakpoint.setMatches('mobile');

      const detailData = { deal: mockDeal, isAdded: false };
      service.openDealDetails(detailData);
      fixture.detectChanges();

      const sheet = await rootLoader.getHarness(MatBottomSheetHarness);
      expect(sheet).toBeTruthy();
      const dialogs = await rootLoader.getAllHarnesses(MatDialogHarness);
      expect(dialogs.length).toBe(0);

      await sheet.dismiss();
    });

    it('opens MatDialog on desktop (>=600px) (D-08)', async () => {
      mockBreakpoint.setMatches('desktop');

      const detailData = { deal: mockDeal, isAdded: true };
      service.openDealDetails(detailData);
      fixture.detectChanges();

      const dialogHarness = await rootLoader.getHarness(MatDialogHarness);
      expect(await dialogHarness.getText()).toContain('Gala Apples 3lb bag');
      const sheets = await rootLoader.getAllHarnesses(MatBottomSheetHarness);
      expect(sheets.length).toBe(0);

      await dialogHarness.close();
    });
  });
});
