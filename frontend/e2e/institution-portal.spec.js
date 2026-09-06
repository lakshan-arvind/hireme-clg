import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

const INSTITUTION_ROUTES = [
  '/institution/dashboard',
  '/institution/students',
  '/institution/skills',
  '/institution/skill-gaps',
  '/institution/training',
  '/institution/internships',
  '/institution/apprenticeships',
  '/institution/projects',
  '/institution/placement-readiness',
  '/institution/recruitment',
  '/institution/industry-demand',
  '/institution/collaborations',
  '/institution/reports',
  '/institution/notifications',
];

test.describe('Institution Portal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'institution');
  });

  for (const path of INSTITUTION_ROUTES) {
    test(`loads ${path}`, async ({ page }) => {
      const errors = attachErrorListeners(page);
      await page.goto(path);
      await expect(page.locator('body')).toBeVisible();
      await expect(page.getByRole('heading').first()).toBeVisible({ timeout: 15_000 });
      assertNoErrors(errors);
    });
  }
});
