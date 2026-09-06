import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

const ACADEMICIAN_TABS = [
  'Dashboard',
  'Notifications',
  'Faculty Profile',
  'Faculty Opportunities',
  'Research & Consultancy',
  'Industry Collaboration',
  'Faculty Mentorship',
  'Guest Lectures',
  'Training & FDP',
];

test.describe('Academician Portal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'academician');
  });

  test('loads academician dashboard home', async ({ page }) => {
    const errors = attachErrorListeners(page);
    await expect(page.getByRole('heading', { name: /Academician Dashboard|Dashboard/i }).first()).toBeVisible();
    assertNoErrors(errors);
  });

  for (const tab of ACADEMICIAN_TABS) {
    test(`navigates to ${tab}`, async ({ page }) => {
      const errors = attachErrorListeners(page);
      await page.getByRole('button', { name: tab, exact: false }).first().click();
      await expect(page.locator('main, [class*="space-y"]').first()).toBeVisible();
      assertNoErrors(errors);
    });
  }
});
