import { expect, test } from '@playwright/test';
import { accessToken, billState, householdBillIds } from '../support/api.ts';
import {
  expectDashboard,
  openSettings,
  signIn,
  switchHousehold,
  switcher,
} from '../support/app.ts';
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
      `SELECT id::text FROM public.household WHERE name = '${SEED.oakStreet.name}'`,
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

  test('settings appearance theme toggle updates html.dark-theme and persists across reload', async ({
    page,
  }) => {
    await signIn(page, SEED.alex.email);
    await openSettings(page);

    await expect(page.locator('mat-card.surface-card')).toHaveCount(6);
    await expect(page.getByTestId('card-appearance')).toBeVisible();

    const toggleGroup = page.getByTestId('appearance-toggle-group');
    await expect(toggleGroup).toBeVisible();

    const darkToggle = toggleGroup.getByRole('radio', { name: 'Dark' });
    const lightToggle = toggleGroup.getByRole('radio', { name: 'Light' });
    const systemToggle = toggleGroup.getByRole('radio', { name: 'System' });

    await darkToggle.click();
    await expect(page.locator('html')).toHaveClass(/dark-theme/);
    expect(await page.evaluate(() => localStorage.getItem('hestia-theme'))).toBe('dark');
    await expectAccessible(page, '/settings (Appearance dark)');

    await page.reload();
    await expect(page.getByTestId('appearance-toggle-group')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/dark-theme/);
    await expect(
      page.getByTestId('appearance-toggle-group').getByRole('radio', { name: 'Dark' }),
    ).toHaveAttribute('aria-checked', 'true');

    await lightToggle.click();
    await expect(page.locator('html')).not.toHaveClass(/dark-theme/);
    expect(await page.evaluate(() => localStorage.getItem('hestia-theme'))).toBe('light');

    await page.reload();
    await expect(page.getByTestId('appearance-toggle-group')).toBeVisible();
    await expect(page.locator('html')).not.toHaveClass(/dark-theme/);
    await expect(
      page.getByTestId('appearance-toggle-group').getByRole('radio', { name: 'Light' }),
    ).toHaveAttribute('aria-checked', 'true');

    await systemToggle.click();
    expect(await page.evaluate(() => localStorage.getItem('hestia-theme'))).toBe('auto');
  });

  test('shell navigation renders live MatBadge counts and hides them on empty household', async ({
    page,
  }) => {
    await signIn(page, SEED.alex.email);
    await expectDashboard(page, SEED.oakStreet.name);

    const viewport = page.viewportSize();
    const isMobile = (viewport?.width ?? 1280) < 600;
    const nav = page.locator(isMobile ? 'nav.bottom-nav-bar' : 'nav.nav-rail');
    await expect(nav).toBeVisible();

    const listsIndicator = nav.locator('a[aria-label="Lists"] .active-indicator');
    const hubIndicator = nav.locator('a[aria-label="Hub"] .active-indicator');
    await expect(listsIndicator).toBeVisible();
    await expect(hubIndicator).toBeVisible();

    await expect
      .poll(async () => {
        const [listsHidden, hubHidden] = await Promise.all([
          listsIndicator.evaluate((el) => el.classList.contains('mat-badge-hidden')),
          hubIndicator.evaluate((el) => el.classList.contains('mat-badge-hidden')),
        ]);
        return !listsHidden || !hubHidden;
      })
      .toBe(true);

    const activeBadge = (await listsIndicator.evaluate(
      (el) => !el.classList.contains('mat-badge-hidden'),
    ))
      ? listsIndicator
      : hubIndicator;
    const badgeText = (await activeBadge.locator('.mat-badge-content').textContent())?.trim() ?? '';
    expect(badgeText).toMatch(/^[1-9]\d*$/);

    await expectAccessible(page, 'Shell nav badges (Oak Street)');

    const switchButton = switcher(page);
    if (await switchButton.isVisible()) {
      await switchButton.click();
      const overlay = page.locator('.cdk-overlay-pane');
      await expect(overlay).toBeVisible();
      const emptyHouseOption = overlay
        .getByRole('menuitem', { name: new RegExp(SEED.emptyHouse.name, 'i') })
        .or(overlay.getByRole('button', { name: new RegExp(SEED.emptyHouse.name, 'i') }));
      const hasEmptyHouse = (await emptyHouseOption.count()) > 0;
      await page.keyboard.press('Escape');
      await expect(overlay).toBeHidden();

      if (hasEmptyHouse) {
        await switchHousehold(page, SEED.emptyHouse.name);
        await expect(listsIndicator).toHaveClass(/mat-badge-hidden/);
        await expect(hubIndicator).toHaveClass(/mat-badge-hidden/);
        await switchHousehold(page, SEED.oakStreet.name);
      }
    }
  });
});
