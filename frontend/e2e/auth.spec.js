import { test, expect } from '@playwright/test';
import { loginAs, clearSession, CREDENTIALS } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
  });

  test('role selection shows all primary roles', async ({ page }) => {
    await page.goto('/auth');
    await expect(page.getByRole('heading', { name: /Student/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Company/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Academician/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Institution/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Platform Administrator/i })).toBeVisible();
  });

  test('login rejects invalid credentials', async ({ page }) => {
    await page.goto('/auth/login/student');
    await page.locator('#email').fill('wrong@example.com');
    await page.locator('#password').fill('wrongpass');
    await page.getByRole('button', { name: /Sign In as/i }).click();
    await expect(page.getByText(/Invalid email or password/i)).toBeVisible({ timeout: 5000 });
  });

  test('login validates required fields', async ({ page }) => {
    await page.goto('/auth/login/student');
    await page.getByRole('button', { name: /Sign In as/i }).click();
    await expect(page.getByText(/Email is required/i)).toBeVisible();
    await expect(page.getByText(/Password is required/i)).toBeVisible();
  });

  for (const role of Object.keys(CREDENTIALS)) {
    test(`successful login for ${role}`, async ({ page }) => {
      const errors = attachErrorListeners(page);
      await loginAs(page, role);
      await expect(page).toHaveURL(new RegExp(CREDENTIALS[role].dashboard.replace('/', '\\/')));
      assertNoErrors(errors);
    });
  }

  test('protected route redirects unauthenticated user to auth', async ({ page }) => {
    await page.goto('/student/dashboard');
    await expect(page).toHaveURL(/\/auth/);
  });
});
