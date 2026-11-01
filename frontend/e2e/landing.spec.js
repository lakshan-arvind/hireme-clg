import { test, expect } from '@playwright/test';
import { attachErrorListeners, assertNoErrors, expectPageHealthy } from './helpers/assertions.js';

test.describe('Landing Page', () => {
  test('loads home page with core sections and no JS errors', async ({ page }) => {
    const errors = attachErrorListeners(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Get hired for the skills you/i);
    await expect(page.getByTestId('hero-cta-seeker')).toBeVisible();
    for (const id of ['#how-it-works', '#features', '#job-seekers', '#employers', '#faq']) {
      await expect(page.locator(id)).toBeAttached();
    }
    assertNoErrors(errors);
  });

  test('job seeker CTA opens student sign-up', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('hero-cta-seeker').click();
    await expect(page).toHaveURL(/\/auth\/register\/student$/);
  });

  test('employer CTA opens company sign-up', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('hero-cta-employer').click();
    await expect(page).toHaveURL(/\/auth\/register\/company$/);
  });

  test('sign in link opens the sign-in page', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.getByRole('banner').getByRole('link', { name: 'Sign in', exact: true }).click();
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
