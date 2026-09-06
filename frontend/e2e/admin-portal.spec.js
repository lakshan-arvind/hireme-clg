import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

const ADMIN_ROUTES = [
  { path: '/admin/dashboard', text: /Platform Dashboard|Dashboard/i },
  { path: '/admin/users', text: /User Management|Users/i },
  { path: '/admin/roles', text: /Roles|Permissions/i },
  { path: '/admin/institutions', text: /Institution/i },
  { path: '/admin/industries', text: /Industry/i },
  { path: '/admin/skills', text: /Skill/i },
  { path: '/admin/skill-taxonomy', text: /Taxonomy/i },
  { path: '/admin/assessments', text: /Assessment/i },
  { path: '/admin/questions', text: /Question/i },
  { path: '/admin/opportunities', text: /Opportunit/i },
  { path: '/admin/content', text: /Content/i },
  { path: '/admin/verifications', text: /Verification/i },
  { path: '/admin/audit', text: /Audit/i },
  { path: '/admin/reports', text: /Report/i },
  { path: '/admin/ecosystem-analytics', text: /Ecosystem|Analytics/i },
  { path: '/admin/notifications', text: /Notification/i },
];

test.describe('Admin Portal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'admin');
  });

  for (const route of ADMIN_ROUTES) {
    test(`loads ${route.path}`, async ({ page }) => {
      const errors = attachErrorListeners(page);
      await page.goto(route.path);
      await expect(page.getByRole('heading', { name: route.text }).first()).toBeVisible({ timeout: 15_000 });
      assertNoErrors(errors);
    });
  }

  test('shows external integration status on dashboard', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page.getByText(/External Integration Status/i)).toBeVisible();
    await expect(page.getByText(/Learning Platforms/i)).toBeVisible();
  });
});
