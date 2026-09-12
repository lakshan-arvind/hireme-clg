import { test, expect } from '@playwright/test';
import { attachErrorListeners, assertNoErrors, expectPageHealthy } from './helpers/assertions.js';

test.describe('Landing Page', () => {
  test('loads home page with core sections and no JS errors', async ({ page }) => {
    const errors = attachErrorListeners(page);
    await page.goto('/');
    await expect(page.getByText('HireMe').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Get Started Free|Sign In to Platform/i }).first()).toBeVisible();
    await expect(page.locator('#about-us, [id*="about"]').first()).toBeAttached();
    assertNoErrors(errors);
  });

  test('navigates to role selection from landing CTA', async ({ page }) => {
    await page.goto('/');
    const authBtn = page.getByRole('button', { name: /Get Started Free|Sign In to Platform/i }).first();
    await authBtn.click();
    await expect(page).toHaveURL(/\/auth$/);
    await expectPageHealthy(page, /Sign in to HireMe/i);
  });

  test('theme toggle works on landing page', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Toggle theme' });
    if (await toggle.isVisible()) {
      const before = await page.locator('html').getAttribute('class');
      await toggle.click();
      const after = await page.locator('html').getAttribute('class');
      expect(before).not.toEqual(after);
    }
  });
});
