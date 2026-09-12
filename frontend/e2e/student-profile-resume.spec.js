import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';

test.describe('Student profile & resume UX', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'student');
  });

  test('dashboard welcome uses logged-in student name', async ({ page }) => {
    await page.goto('/student/dashboard');
    await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible();
    await expect(page.getByText(/Welcome back, Rahul/i)).toBeVisible();
  });

  test('resume page does not auto-embed PDF preview', async ({ page }) => {
    await page.goto('/student/resume');
    await expect(page.getByRole('heading', { name: /Resume & ATS/i })).toBeVisible();
    await expect(page.locator('iframe[title="Resume PDF Preview"]')).toHaveCount(0);
    const previewBtn = page.getByRole('button', { name: /Preview PDF/i });
    if (await previewBtn.isVisible().catch(() => false)) {
      await previewBtn.click();
      await expect(page.locator('iframe[title="Resume PDF Preview"]')).toHaveCount(1);
    }
  });

  test('portfolio header shows student account name', async ({ page }) => {
    await page.goto('/student/portfolio');
    await expect(page.getByRole('heading', { name: 'Rahul Sharma' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Edit Portfolio/i })).toBeVisible();
  });

  test('my profile page is editable', async ({ page }) => {
    await page.goto('/student/profile');
    await expect(page.getByRole('button', { name: /Edit Profile/i })).toBeVisible();
    await page.getByRole('button', { name: /Edit Profile/i }).click();
    await expect(page.getByText(/Email is tied to your account/i)).toBeVisible();
  });
});
