import { expect, test, type Page } from '@playwright/test';
import { expectDashboard, signIn, switcher } from '../support/app.ts';
import { expectAccessible } from '../support/axe.ts';
import { SEED } from '../support/env.ts';

type ThemeMode = 'light' | 'dark';

interface ViewportSpec {
  readonly label: 'desktop' | 'mobile';
  readonly width: number;
  readonly height: number;
}

const VIEWPORTS: readonly ViewportSpec[] = [
  { label: 'desktop', width: 1280, height: 720 },
  { label: 'mobile', width: 390, height: 844 },
];

const THEMES: readonly ThemeMode[] = ['light', 'dark'];

const AUTHENTICATED_ROUTES = [
  '/onboarding',
  '/dashboard',
  '/lists',
  '/deals',
  '/meals',
  '/bills',
  '/chores',
  '/hub',
  '/settings',
] as const;

async function applyTheme(page: Page, theme: ThemeMode): Promise<void> {
  await page.emulateMedia({ colorScheme: theme });
  await page.evaluate((mode) => {
    localStorage.setItem('hestia-theme', mode);
  }, theme);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => undefined);

  if (theme === 'dark') {
    await expect(page.locator('html')).toHaveClass(/dark-theme/);
  } else {
    await expect(page.locator('html')).not.toHaveClass(/dark-theme/);
  }
}

async function assertHeadingHierarchy(page: Page, label: string): Promise<void> {
  const result = await page.evaluate(() => {
    const headings = Array.from(
      document.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6'),
    ).filter((el) => {
      const style = getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });

    const levels = headings.map((el) => Number(el.tagName.slice(1)));
    const h1Count = levels.filter((lvl) => lvl === 1).length;
    const skipped: string[] = [];

    for (let i = 1; i < levels.length; i += 1) {
      const prev = levels[i - 1]!;
      const curr = levels[i]!;
      if (curr > prev + 1) {
        skipped.push(`h${String(prev)} -> h${String(curr)}`);
      }
    }

    return { h1Count, levels, skipped };
  });

  expect(
    result.h1Count,
    `Expected strictly one <h1> on ${label} (found ${result.levels.join(', ')})`,
  ).toBe(1);
  expect(result.skipped, `Skipped heading levels on ${label}`).toEqual([]);
}

async function assertFocusTrappedInOverlay(page: Page, label: string): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await page.keyboard.press('Tab');
    const insideOverlay = await page.evaluate(() => {
      const active = document.activeElement;
      return active !== null && active.closest('.cdk-overlay-pane') !== null;
    });
    expect(
      insideOverlay,
      `Focus escaped .cdk-overlay-pane on Tab #${String(i + 1)} (${label})`,
    ).toBe(true);
  }
}

test.describe('4-Way WCAG 2.1 AA Accessibility Matrix', () => {
  test('audits all 10 routes across Light/Dark x Mobile/Desktop with single-h1 & zero exclusions', async ({
    page,
  }) => {
    test.setTimeout(240_000);

    // 1. Unauthenticated /auth across 4-way matrix
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/auth');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      for (const theme of THEMES) {
        await applyTheme(page, theme);
        const label = `/auth [${theme} ${vp.label}]`;
        await assertHeadingHierarchy(page, label);
        await expectAccessible(page, label);
      }
    }

    // 2. Sign in once and audit all 9 authenticated routes across 4-way matrix
    await page.setViewportSize({ width: 1280, height: 720 });
    await signIn(page, SEED.alex.email);
    await expectDashboard(page, SEED.oakStreet.name);

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const theme of THEMES) {
        await page.emulateMedia({ colorScheme: theme });
        await page.evaluate((mode) => {
          localStorage.setItem('hestia-theme', mode);
        }, theme);

        for (const route of AUTHENTICATED_ROUTES) {
          await page.goto(route);
          await expect(page).not.toHaveURL(/\/auth/);
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

          if (theme === 'dark') {
            await expect(page.locator('html')).toHaveClass(/dark-theme/);
          } else {
            await expect(page.locator('html')).not.toHaveClass(/dark-theme/);
          }

          const label = `${route} [${theme} ${vp.label}]`;
          await assertHeadingHierarchy(page, label);
          await expectAccessible(page, label);
        }
      }
    }
  });

  test('audits overlays (MatDialog, MatBottomSheet, MatMenu, MatSnackBar), focus trapping, Escape, offline, empty, and reduced-motion states', async ({
    page,
    context,
  }) => {
    test.setTimeout(180_000);

    await page.setViewportSize({ width: 1280, height: 720 });
    await signIn(page, SEED.alex.email);
    await expectDashboard(page, SEED.oakStreet.name);

    // Desktop MatMenu (Household Switcher)
    await switcher(page).click();
    const menuOverlay = page.locator('.cdk-overlay-pane');
    await expect(menuOverlay).toBeVisible();
    await expectAccessible(page, 'Desktop MatMenu (Household Switcher)');
    await page.keyboard.press('Escape');
    await expect(menuOverlay).toBeHidden();

    // Desktop MatDialog (Add grocery item on /lists) + Tab focus trap + Escape
    await page.goto('/lists');
    await expect(page.getByRole('heading', { name: 'Shopping Lists', level: 1 })).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Switch active shopping list/i }),
    ).not.toContainText('Shopping List');
    await page.getByRole('button', { name: 'Add grocery item', exact: true }).click();
    const dialogOverlay = page.locator('.cdk-overlay-pane');
    await expect(dialogOverlay.locator('mat-dialog-container')).toBeVisible();
    await expectAccessible(page, 'Desktop MatDialog (Add grocery item)');
    await assertFocusTrappedInOverlay(page, 'Desktop MatDialog');
    await page.keyboard.press('Escape');
    await expect(dialogOverlay).toBeHidden();

    // Mobile MatBottomSheet (Add grocery item on /lists) + Tab focus trap + Escape
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/lists');
    await expect(
      page.getByRole('button', { name: /Switch active shopping list/i }),
    ).not.toContainText('Shopping List');
    await page.getByRole('button', { name: 'Add grocery item', exact: true }).click();
    const sheetOverlay = page.locator('.cdk-overlay-pane');
    await expect(sheetOverlay.locator('mat-bottom-sheet-container')).toBeVisible();
    await expectAccessible(page, 'Mobile MatBottomSheet (Add grocery item)');
    await assertFocusTrappedInOverlay(page, 'Mobile MatBottomSheet');
    await page.keyboard.press('Escape');
    await expect(sheetOverlay).toBeHidden();

    // MatSnackBar Undo toast live region
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.getByRole('button', { name: 'Add grocery item', exact: true }).click();
    await dialogOverlay.getByLabel(/Item name|Name/i).fill('A11y Test Apples');
    await dialogOverlay.getByRole('button', { name: /Save|Add Grocery Item|Add item/i }).click();
    const snackbar = page.locator('mat-snack-bar-container');
    await expect(snackbar).toBeVisible();
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    await expectAccessible(page, 'MatSnackBar Undo toast');
    await page.getByRole('button', { name: 'Undo' }).click();

    // Empty state card on /deals
    await page.goto('/deals');
    const searchInput = page
      .getByRole('searchbox', { name: /Search/i })
      .or(page.getByLabel(/Search deals/i))
      .first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('zzzznonexistent999');
      await page.waitForTimeout(400);
      await expectAccessible(page, '/deals empty state');
    }

    // OfflineBannerComponent state
    await page.goto('/dashboard');
    await context.setOffline(true);
    await page.evaluate(() => {
      window.dispatchEvent(new Event('offline'));
    });
    await expectAccessible(page, '/dashboard offline state');
    await context.setOffline(false);
    await page.evaluate(() => {
      window.dispatchEvent(new Event('online'));
    });

    // Reduced motion & forced-colors media emulation
    await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
    await page.goto('/dashboard');
    await expectAccessible(page, '/dashboard reduced-motion + forced-colors');
  });
});
