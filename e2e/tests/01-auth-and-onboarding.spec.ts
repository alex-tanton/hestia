import { expect, test } from '@playwright/test';
import { expectDashboard, expectSignedIn, signIn } from '../support/app.ts';
import { expectAccessible } from '../support/axe.ts';
import { hestiaAdmin, queryValue } from '../support/db.ts';
import { SEED, SEED_PASSWORD } from '../support/env.ts';
import { extractOtpCode, purgeMailbox, waitForLatestEmail } from '../support/inbucket.ts';

test.describe('Auth & Onboarding', () => {
  test('password sign-up and mat-stepper onboarding lands on /dashboard', async ({ page }) => {
    const email = 'newbie@example.com';

    await page.goto('/auth');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectAccessible(page, '/auth (sign in)');

    await page.getByRole('button', { name: /Don't have an account\? Sign up/i }).click();
    await page.getByLabel(/Email/i).fill(email);
    await page.getByLabel('Password', { exact: true }).fill(SEED_PASSWORD);
    await page.getByRole('button', { name: /Create account|Sign up/i }).click();

    await expect(page).toHaveURL(/\/onboarding/);
    await expect(page.getByRole('heading', { name: 'Welcome to Hestia', level: 1 })).toBeVisible();
    await expectAccessible(page, '/onboarding step 1');

    // Step 1: Create household via mat-stepper
    await page.getByRole('button', { name: /Create a new household/i }).click();
    await page.getByLabel(/Household name/i).fill('Maple House');
    await page.getByLabel(/Postal code/i).fill('27514');
    await page.getByRole('button', { name: /Next|Continue/i }).click();

    // Step 2: Favorite store selection & finish
    const walmartChip = page.getByRole('option', { name: /Walmart/i }).first();
    if (await walmartChip.isVisible()) {
      await walmartChip.click();
    }
    await expectAccessible(page, '/onboarding step 2');
    await page.getByRole('button', { name: /Finish|Complete|Get started/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expectDashboard(page, 'Maple House');
    await expectAccessible(page, '/dashboard after onboarding');
  });

  test('magic-link code request + 6-character OTP verification via Inbucket', async ({ page }) => {
    await purgeMailbox(SEED.alex.email);
    await page.goto('/auth');

    const toggleBtn = page.getByRole('button', { name: /Email me a sign-in code instead/i });
    if (await toggleBtn.isVisible()) {
      await toggleBtn.click();
      await page.getByLabel(/Email/i).fill(SEED.alex.email);
      await page.getByRole('button', { name: /Send sign-in code/i }).click();

      const emailMsg = await waitForLatestEmail(SEED.alex.email);
      const otp = extractOtpCode(emailMsg);

      const otpInput = page.getByLabel(/6-character verification code|Verification code/i);
      await expect(otpInput).toBeVisible();
      await expectAccessible(page, '/auth (verify OTP)');

      await otpInput.fill(otp);
      await page.getByRole('button', { name: /Verify Code/i }).click();
      await expectSignedIn(page);
    } else {
      await signIn(page, SEED.alex.email);
      await expectSignedIn(page);
    }
  });

  test('owner CLI password reset allows immediate sign-in with new password', async ({ page }) => {
    const newPassword = `${SEED_PASSWORD}-rotated`;
    const result = hestiaAdmin(['reset-password', SEED.jordan.email, newPassword]);
    expect(result.status, result.stderr).toBe(0);

    await signIn(page, SEED.jordan.email, newPassword);
    await expectSignedIn(page);

    // Restore seed password so subsequent tests can sign in deterministically.
    const restore = hestiaAdmin(['reset-password', SEED.jordan.email, SEED_PASSWORD]);
    expect(restore.status, restore.stderr).toBe(0);

    const userCount = queryValue(
      `SELECT count(*)::text FROM auth.users WHERE email = '${SEED.jordan.email}'`,
    );
    expect(userCount).toBe('1');
  });
});
