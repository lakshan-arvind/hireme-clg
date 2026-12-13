import { test, expect } from '@playwright/test';
import { loginAs, clearSession, CREDENTIALS } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
  });

  test('sign-in page offers only the Student and Company portals', async ({ page }) => {
    await page.goto('/auth');
    await expect(page.getByRole('heading', { name: /Sign in to HireMe/i })).toBeVisible();
    const roles = page.getByRole('radiogroup').getByRole('radio');
    await expect(roles).toHaveCount(2);
    await expect(page.getByTestId('sign-in-role-student')).toHaveText(/Employee login/i);
    await expect(page.getByTestId('sign-in-role-company')).toHaveText(/Employer login/i);
  });

  test('removed portal login URLs fall back to the sign-in page', async ({ page }) => {
    for (const role of ['institution', 'academician', 'admin']) {
      await page.goto(`/auth/login/${role}`);
      await expect(page).toHaveURL(/\/auth$/);
    }
  });

  test('login rejects invalid credentials', async ({ page }) => {
    await page.goto('/auth/login/student');
    await page.locator('#email').fill('wrong@example.com');
    await page.locator('#password').fill('wrongpass');
    await page.getByRole('button', { name: /^Sign in$/i }).click();
    await expect(page.getByText(/Invalid email or password/i)).toBeVisible({ timeout: 5000 });
  });

  test('login validates required fields', async ({ page }) => {
    await page.goto('/auth/login/student');
    await page.getByRole('button', { name: /^Sign in$/i }).click();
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
