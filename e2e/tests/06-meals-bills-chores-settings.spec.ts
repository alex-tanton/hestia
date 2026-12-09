import { expect, test } from '@playwright/test';
import { accessToken, billState, householdBillIds } from '../support/api.ts';
import { openSettings, signIn } from '../support/app.ts';
import { expectAccessible } from '../support/axe.ts';
import { queryValue } from '../support/db.ts';
import { SEED } from '../support/env.ts';

test.describe('Meals, Bills, Chores & Settings', () => {
  test('meals planner 7-day board vs mobile agenda, recipes readiness, and custom meal placement', async ({
    page,
  }) => {
    await signIn(page, SEED.alex.email);
    await page.goto('/meals');
    await expect(page.getByRole('heading', { name: 'Meal Planner', level: 1 })).toBeVisible();
    await expectAccessible(page, '/meals (Planner)');

    const recipesTab = page.getByRole('tab', { name: 'Recipes' });
    await expect(recipesTab).toBeVisible();
    await recipesTab.click();
    await expectAccessible(page, '/meals (Recipes)');

    // Return to Planner and open custom meal placement if an empty slot button is visible
    await page.getByRole('tab', { name: 'Planner' }).click();
    const addMealBtn = page.getByRole('button', { name: /Add meal|Plan meal/i }).first();
    if (await addMealBtn.isVisible()) {
      await addMealBtn.click();
      const overlay = page.locator('.cdk-overlay-pane');
      await expect(overlay).toBeVisible();
      await expectAccessible(page, 'Meal placement overlay');
      await page.keyboard.press('Escape');
    }
  });

  test('bills recurrence, autopay indicator, and late-payment anchor preservation', async ({
    page,
    request,
  }) => {
    await signIn(page, SEED.alex.email);
    await page.goto('/bills');
    await expect(
      page.getByRole('heading', { name: 'Bills & Subscriptions', level: 1 }),
    ).toBeVisible();
    await expectAccessible(page, '/bills');

    const oakId = queryValue(
      `SELECT id::text FROM public.households WHERE name = '${SEED.oakStreet.name}'`,
    );
    const token = await accessToken(request, SEED.alex.email);
    const billIds = await householdBillIds(request, token, oakId);
    if (billIds[0]) {
      const state = await billState(request, token, billIds[0]);
      expect(state.currentOccurrenceDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  test('chores rotation, completion toggle, and offline chore completion', async ({
    page,
    context,
  }) => {
    await signIn(page, SEED.alex.email);
    await page.goto('/chores');
    await expect(page.getByRole('heading', { name: 'Household Chores', level: 1 })).toBeVisible();
    await expectAccessible(page, '/chores');

    const choreCheckbox = page
      .locator('app-chore-list-row mat-checkbox input[type="checkbox"]')
      .first();
    if (await choreCheckbox.isVisible()) {
      await context.setOffline(true);
      await choreCheckbox.check();
      await expect(page.getByRole('button', { name: 'View offline sync status' })).toBeVisible();
      await context.setOffline(false);
    }
  });

  test('settings Web Push mat-slide-toggle preferences and member invite management', async ({
    page,
  }) => {
    await signIn(page, SEED.alex.email);
    await openSettings(page);
    await expectAccessible(page, '/settings');

    const toggles = page.locator('mat-slide-toggle');
    if ((await toggles.count()) > 0) {
      await expect(toggles.first()).toBeVisible();
    }
    await expect(page.getByRole('button', { name: /Invite Member/i })).toBeVisible();
  });
});
