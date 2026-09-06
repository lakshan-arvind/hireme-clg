import { test, expect } from '@playwright/test';
import { loginAs, clearSession, CREDENTIALS } from './helpers/auth.js';

test.describe('RBAC Security', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
  });

  test('student cannot access admin portal via direct URL', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/student\/dashboard/);
  });

  test('company cannot access institution portal via direct URL', async ({ page }) => {
    await loginAs(page, 'company');
    await page.goto('/institution/dashboard');
    await expect(page).toHaveURL(/\/dashboard\/company/);
  });

  test('institution cannot access student portal via direct URL', async ({ page }) => {
    await loginAs(page, 'institution');
    await page.goto('/student/applications');
    await expect(page).toHaveURL(/\/institution\/dashboard/);
  });

  test('admin cannot access company dashboard via direct URL', async ({ page }) => {
    await loginAs(page, 'admin');
    await page.goto('/dashboard/company');
    await expect(page).toHaveURL(/\/admin\/dashboard/);
  });

  test('each role lands on correct dashboard after login', async ({ page }) => {
    for (const [role, creds] of Object.entries(CREDENTIALS)) {
      await clearSession(page);
      await loginAs(page, role);
      await expect(page).toHaveURL(new RegExp(creds.dashboard.replace('/', '\\/')));
    }
  });
});
