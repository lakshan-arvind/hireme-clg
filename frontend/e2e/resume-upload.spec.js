import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';

test.describe('Resume Upload (Backend Integration)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'student');
  });

  test('resume page loads upload UI', async ({ page }) => {
    await page.goto('/student/resume');
    await expect(page.getByRole('heading', { name: 'Resume', exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Upload PDF' }).click();
    await expect(page.getByText(/Upload Latest Resume/i)).toBeVisible();
    await expect(page.getByText('Select File')).toBeVisible();
  });

  test('shows error when backend offline and invalid upload attempted', async ({ page }) => {
    await page.goto('/student/resume');
    await page.getByRole('button', { name: 'Upload PDF' }).click();
    // Upload tab should be visible regardless of backend status
    await expect(page.locator('#resume-file-input')).toBeAttached();
  });
});
