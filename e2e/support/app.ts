import { expect, type Locator, type Page } from '@playwright/test';
import { SEED_PASSWORD } from './env.ts';

/** The top bar's household switcher button. */
export function switcher(page: Page): Locator {
  return page.getByRole('button', { name: /Switch active household|Switch household/i });
}

/** The dashboard is where every signed-in journey lands. */
export async function expectDashboard(page: Page, householdName: string): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
  await expect(switcher(page)).toContainText(householdName);
}

/**
 * Where a signed-in user lands when which household is theirs is not the point: the dashboard, or
 * onboarding for someone with no membership left.
 */
export async function expectSignedIn(page: Page): Promise<void> {
  await expect(
    page.getByRole('heading', { name: /^(Dashboard|Welcome to Hestia)$/, level: 1 }),
  ).toBeVisible();
}

export async function signIn(
  page: Page,
  email: string,
  password: string = SEED_PASSWORD,
): Promise<void> {
  await page.goto('/auth');
  await page.getByLabel(/Email/i).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  const submit = page.getByRole('button', { name: 'Sign in' });
  await submit.click();
  await expect(page).not.toHaveURL(/\/auth/);
}

export async function openSettings(page: Page): Promise<void> {
  const settingsLink = page.getByRole('link', { name: /settings/i }).first();
  if (await settingsLink.isVisible()) {
    await settingsLink.click();
  } else {
    await page.goto('/settings');
  }
  await expect(page.getByRole('heading', { name: 'Household Settings', level: 1 })).toBeVisible();
}

/** Opens the switcher menu (desktop) or bottom sheet (mobile) and moves to another household. */
export async function switchHousehold(page: Page, householdName: string): Promise<void> {
  const switchButton = switcher(page);
  if (!(await switchButton.isVisible())) {
    await page.goto('/dashboard');
  }
  await switcher(page).click();

  const overlay = page.locator('.cdk-overlay-pane');
  await expect(overlay).toBeVisible();
  const menuTarget = overlay.getByRole('menuitem', { name: new RegExp(householdName, 'i') });
  const buttonTarget = overlay.getByRole('button', { name: new RegExp(householdName, 'i') });
  const target = (await menuTarget.count()) > 0 ? menuTarget.first() : buttonTarget.first();
  await target.click();
  await expect(overlay).toBeHidden();
}

/** Picks a member in an Angular Material mat-select (or native select) reassignment control. */
export async function reassign(page: Page, itemName: string, memberName: string): Promise<void> {
  const select = page.getByRole('combobox', { name: itemName });
  const isNative = await select.evaluate((el) => el.tagName.toLowerCase() === 'select');
  if (isNative) {
    await select.selectOption({ label: memberName });
    return;
  }
  await select.scrollIntoViewIfNeeded();
  await select.click();
  const option = page
    .locator('.cdk-overlay-pane')
    .getByRole('option', { name: memberName })
    .first();
  await expect(option).toBeVisible();
  await option.click();
}

/** Opens a list from /lists using the Angular Material list switcher menu/sheet. */
export async function openList(page: Page, listName: string): Promise<void> {
  await page.goto('/lists');
  await expect(page.getByRole('heading', { name: 'Shopping Lists', level: 1 })).toBeVisible();
  const listSwitcher = page.getByRole('button', { name: /Switch active shopping list/i });
  await expect(listSwitcher).toBeVisible();
  const currentTitle = await listSwitcher.textContent();
  if (currentTitle?.includes(listName)) {
    return;
  }
  await listSwitcher.click();
  const overlay = page.locator('.cdk-overlay-pane');
  await expect(overlay).toBeVisible();
  const option = overlay
    .getByRole('menuitem', { name: new RegExp(listName, 'i') })
    .or(overlay.getByRole('button', { name: new RegExp(listName, 'i') }))
    .first();
  await option.click();
  await expect(listSwitcher).toContainText(listName);
}

/**
 * Waits for the service worker to finish installing and activating, so a caller about to go
 * offline knows the precache is actually there to serve a reload.
 */
export async function waitForServiceWorker(page: Page): Promise<void> {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
}
