import { expect, test } from '@playwright/test';
import { expectDashboard, signIn } from '../support/app.ts';
import { expectAccessible } from '../support/axe.ts';
import { SEED } from '../support/env.ts';

test.describe('Dashboard & Quick Actions FAB', () => {
  test('renders 2x2 summary grid, adaptive nav shell, inline checkoff Undo, and responsive FAB', async ({
    page,
  }) => {
    await signIn(page, SEED.alex.email);
    await expectDashboard(page, SEED.oakStreet.name);
    await expectAccessible(page, '/dashboard');

    const viewport = page.viewportSize();
    const isMobile = (viewport?.width ?? 1280) < 600;

    if (isMobile) {
      // Bottom Navigation Bar on <600px
      await expect(page.getByRole('navigation', { name: 'Mobile Navigation' })).toBeVisible();
    } else {
      // Permanent Navigation Rail on >=600px
      await expect(page.getByRole('navigation', { name: 'Desktop Navigation' })).toBeVisible();
    }

    // Verify all 4 dashboard sections exist (card or mini-status banner)
    await expect(page.getByLabel("Today's Meals Section")).toBeVisible();
    await expect(page.getByLabel('Urgent Chores Section')).toBeVisible();
    await expect(page.getByLabel('Upcoming Bills Section')).toBeVisible();
    await expect(page.getByLabel('Grocery Shortcuts Section')).toBeVisible();

    // Test inline check-off with Undo snackbar if a grocery/chore checkbox is present
    const firstCheckbox = page
      .locator('.dashboard-card mat-checkbox input[type="checkbox"]')
      .first();
    if (await firstCheckbox.isVisible()) {
      await firstCheckbox.click();
      const undoBtn = page.getByRole('button', { name: 'Undo' });
      await expect(undoBtn).toBeVisible();
      await undoBtn.click();
      await expect(undoBtn).toBeHidden();
    }

    // Open primary Quick Actions FAB (MatBottomSheet on mobile, MatMenu on desktop)
    const fab = page.getByRole('button', { name: 'Open quick actions menu' });
    await expect(fab).toBeVisible();
    await fab.click();

    const overlay = page.locator('.cdk-overlay-pane').filter({ hasText: 'Add Grocery Item' });
    await expect(overlay).toBeVisible();
    await expectAccessible(page, 'Dashboard FAB quick actions overlay');

    if (isMobile) {
      await expect(overlay.locator('mat-bottom-sheet-container')).toBeVisible();
    } else {
      await expect(overlay.getByRole('menu')).toBeVisible();
    }

    await expect(overlay.getByText('Add Grocery Item')).toBeVisible();
    await expect(overlay.getByText('Log Chore')).toBeVisible();
    await expect(overlay.getByText('Plan a Meal')).toBeVisible();
    await expect(overlay.getByText('Record Bill Payment')).toBeVisible();

    await overlay.locator('button, a, [tabindex]').first().focus();
    await page.keyboard.press('Escape');
    await expect(overlay).toBeHidden();
  });
});
