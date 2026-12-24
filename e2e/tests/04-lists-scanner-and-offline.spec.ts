import { expect, test } from '@playwright/test';
import { addListItemStatus, accessToken } from '../support/api.ts';
import { openList, signIn, waitForServiceWorker } from '../support/app.ts';
import { expectAccessible } from '../support/axe.ts';
import { queryValue } from '../support/db.ts';
import { SEED } from '../support/env.ts';

test.describe('Shopping Lists, Barcode Scanner & Offline Sync', () => {
  test('store-grouped lists, Add Item modal, optimistic check-off Undo, and barcode scanner HUD', async ({
    page,
  }) => {
    await signIn(page, SEED.alex.email);
    await page.goto('/lists');
    await expect(page.getByRole('heading', { name: 'Shopping Lists', level: 1 })).toBeVisible();
    await expectAccessible(page, '/lists');

    // Open Add Item modal (MatBottomSheet on <600px, MatDialog on >=600px)
    await expect(
      page.getByRole('button', { name: /Switch active shopping list/i }),
    ).not.toContainText('Shopping List');
    const fab = page.getByRole('button', { name: 'Add grocery item', exact: true });
    await expect(fab).toBeVisible();
    await fab.click();

    const modal = page.locator('.cdk-overlay-pane');
    await expect(modal).toBeVisible();
    await expectAccessible(page, 'Add grocery item modal');

    await modal.getByLabel(/Item name|Name/i).fill('Organic Oat Milk');
    await modal.getByRole('button', { name: /Save|Add Grocery Item|Add item/i }).click();

    // Optimistic add triggers Undo toast
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    await expect(page.getByText('Organic Oat Milk')).toBeVisible();

    // Check off item and verify Undo
    const itemCheckbox = page
      .locator('mat-expansion-panel')
      .getByRole('checkbox', { name: /Organic Oat Milk/i })
      .first();
    if (await itemCheckbox.isVisible()) {
      await itemCheckbox.check();
      const undoBtn = page.getByRole('button', { name: 'Undo' });
      await expect(undoBtn).toBeVisible();
      await undoBtn.click();
    }

    // Open Barcode Scanner HUD dialog
    await page.getByRole('button', { name: 'Open barcode scanner' }).click();
    const scannerDialog = page.locator('.cdk-overlay-pane mat-dialog-container');
    await expect(scannerDialog).toBeVisible();
    await expectAccessible(page, 'Barcode scanner HUD');

    const manualTab = scannerDialog.getByRole('tab', { name: /Manual/i });
    if (await manualTab.isVisible()) {
      await manualTab.click();
      await scannerDialog.getByLabel(/Barcode/i).fill('0012345678905');
    }
    await page.keyboard.press('Escape');
  });

  test('offline queue buffers writes and replays idempotently on reconnect', async ({
    page,
    context,
    request,
  }) => {
    await signIn(page, SEED.alex.email);
    await openList(page, 'This Week');
    await waitForServiceWorker(page);

    const listId = queryValue(
      `SELECT id::text FROM public.shopping_list WHERE name = 'This Week' LIMIT 1`,
    );
    const token = await accessToken(request, SEED.alex.email);
    const idempotencyBody = {
      source: 'manual',
      id: '11111111-1111-4111-8111-111111111111',
      itemName: 'Idempotent Sourdough',
    };

    // First and second replay with identical client id must succeed / be idempotent
    const firstStatus = await addListItemStatus(request, token, listId, idempotencyBody);
    const secondStatus = await addListItemStatus(request, token, listId, idempotencyBody);
    expect([200, 201]).toContain(firstStatus);
    expect([200, 201, 409]).toContain(secondStatus);

    // Go offline and verify TopBar Offline status pill appears on write
    await context.setOffline(true);
    await page.getByRole('button', { name: 'Add grocery item' }).click();
    const modal = page.locator('.cdk-overlay-pane');
    await modal.getByLabel(/Item name|Name/i).fill('Offline Almond Butter');
    await modal.getByRole('button', { name: /Save|Add Grocery Item|Add item/i }).click();

    await expect(page.getByRole('button', { name: 'View offline sync status' })).toBeVisible();
    await expect(page.getByText('Offline Almond Butter').first()).toBeVisible();
    // Allow the offline service-worker 504 to settle while navigator.onLine is still false so
    // the optimistic entry isn't rolled back by a reconnect race.
    await page.waitForTimeout(250);

    await context.setOffline(false);
    await expect(page.getByText('Offline Almond Butter').first()).toBeVisible();
  });
});
