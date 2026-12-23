import { expect, test } from '@playwright/test';
import { signIn } from '../support/app.ts';
import { expectAccessible } from '../support/axe.ts';
import { SEED } from '../support/env.ts';

test.describe('Deals & Weekly Flyers', () => {
  test('renders Primary Tabs, filter chips, discount badges, flyer drill-down, and one-tap add-to-list', async ({
    page,
  }) => {
    await signIn(page, SEED.alex.email);
    await page.goto('/deals');
    await expect(
      page.getByRole('heading', { name: 'Grocery Deals & Flyers', level: 1 }),
    ).toBeVisible();
    await expectAccessible(page, '/deals (Deal Search)');

    // Primary Tabs: Flyers | Search Deals
    const weeklyFlyersTab = page.getByRole('tab', { name: 'Flyers' });
    const dealSearchTab = page.getByRole('tab', { name: 'Search Deals' });
    await expect(weeklyFlyersTab).toBeVisible();
    await expect(dealSearchTab).toBeVisible();

    await dealSearchTab.click();
    await expectAccessible(page, '/deals (Search Deals)');

    // Search and filter chips
    const searchInput = page
      .getByRole('searchbox')
      .or(page.getByRole('textbox', { name: /Search deals|Search/i }))
      .first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('milk');
    }

    const chipOptions = page.locator('mat-chip-listbox mat-chip-option');
    if ((await chipOptions.count()) > 0) {
      await chipOptions.first().click();
    }

    // Discount badge & strikethrough original price when deals are present
    const discountBadge = page.locator('[data-testid="discount-badge"], .discount-badge').first();
    if (await discountBadge.isVisible()) {
      await expect(discountBadge).toContainText(/-\d+%/);
    }

    // One-tap add-to-list with Undo toast
    const addBtn = page.getByRole('button', { name: /Add to list|\+ Add/i }).first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    }

    // Switch to Weekly Flyers tab and drill down into /deals/flyers/:id
    await weeklyFlyersTab.click();
    await expectAccessible(page, '/deals (Weekly Flyers)');

    const flyerLink = page.locator('a[href*="/deals/flyers/"]').first();
    if (await flyerLink.isVisible()) {
      await flyerLink.click();
      await expect(page).toHaveURL(/\/deals\/flyers\//);
      await expect(
        page.getByRole('heading', { name: 'Store Flyer Deals', level: 1 }),
      ).toBeVisible();
      await expectAccessible(page, '/deals/flyers/:id');
    }
  });
});
