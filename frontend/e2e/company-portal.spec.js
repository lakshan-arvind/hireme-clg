import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

const COMPANY_TABS = [
  'Dashboard',
  'Company Profile',
  'Opportunity Management',
  'Candidate Search',
  'AI Match Engine',
  'Recruitment Pipeline',
  'Hiring Analytics',
];

test.describe('Company / Industry Portal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'company');
  });

  test('loads industry dashboard home', async ({ page }) => {
    const errors = attachErrorListeners(page);
    await expect(page.getByRole('heading', { name: /Industry Dashboard|Dashboard/i }).first()).toBeVisible();
    assertNoErrors(errors);
  });

  for (const tab of COMPANY_TABS) {
    test(`navigates to ${tab}`, async ({ page }) => {
      const errors = attachErrorListeners(page);
      await page.getByRole('button', { name: tab, exact: false }).first().click();
      await expect(page.locator('main, [class*="space-y"]').first()).toBeVisible();
      assertNoErrors(errors);
    });
  }

  test('notifications open from the header bell, not the sidebar', async ({ page }) => {
    await expect(page.locator('aside').getByRole('button', { name: /^Notifications/ })).toHaveCount(0);
    await page.getByRole('button', { name: /^Notifications/ }).first().click();
    await expect(page.getByRole('heading', { name: /Notifications/i }).first()).toBeVisible();
  });

  test('interviews and placements pages are gone', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Interviews & Scheduling/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Placements & Offers/i })).toHaveCount(0);
  });
});
