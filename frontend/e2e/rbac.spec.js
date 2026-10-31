import { test, expect } from '@playwright/test';
import { loginAs, clearSession, CREDENTIALS } from './helpers/auth.js';

test.describe('RBAC Security', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
  });

  test('student cannot open the company portal via direct URL', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/dashboard/company');
    await expect(page).toHaveURL(/\/student\/dashboard/);
  });

  test('company cannot open the student portal via direct URL', async ({ page }) => {
    await loginAs(page, 'company');
    await page.goto('/student/applications');
    await expect(page).toHaveURL(/\/dashboard\/company/);
  });

  test('removed portals no longer exist', async ({ page }) => {
    await loginAs(page, 'student');
    for (const path of ['/admin/dashboard', '/institution/dashboard', '/dashboard/academician']) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
    }
  });

  test('each role lands on correct dashboard after login', async ({ page }) => {
    for (const [role, creds] of Object.entries(CREDENTIALS)) {
      await clearSession(page);
      await loginAs(page, role);
      await expect(page).toHaveURL(new RegExp(creds.dashboard.replace('/', '\\/')));
    }
  });
});
