import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

/** Matches PAGE_TITLES in StudentDashboard.jsx */
const STUDENT_ROUTES = [
  { path: '/student/dashboard', title: 'Dashboard' },
  { path: '/student/profile', title: 'My Profile' },
  { path: '/student/resume', title: 'Resume' },
  { path: '/student/skill-assessment', title: 'Skill Analyser' },
  { path: '/student/skill-profile', title: 'Skill Profile' },
  { path: '/student/jobs', title: 'Jobs & Internships' },
  { path: '/student/applications', title: 'Track Applications' },
];

const REMOVED_PAGES = ['search', 'activity', 'portfolio', 'documents', 'skill-gaps', 'career-engine', 'learning', 'internships', 'mentorship', 'ai-interview'];

test.describe('Student Portal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'student');
  });

  for (const route of STUDENT_ROUTES) {
    test(`loads ${route.path}`, async ({ page }) => {
      const errors = attachErrorListeners(page);
      await page.goto(route.path);
      await expect(page.getByRole('heading', { name: route.title, exact: true }).first()).toBeVisible({ timeout: 15_000 });
      assertNoErrors(errors);
    });
  }

  test('sidebar lists only the seven student pages', async ({ page }) => {
    await page.goto('/student/dashboard');
    const nav = page.locator('aside nav');
    for (const route of STUDENT_ROUTES) {
      await expect(nav.getByRole('button', { name: route.title, exact: true })).toBeVisible();
    }
    await expect(nav.getByRole('button')).toHaveCount(STUDENT_ROUTES.length);
  });

  test('header bell opens notifications in place, with the URL kept in step', async ({ page }) => {
    await page.goto('/student/dashboard');
    const bell = page.getByTestId('student-notifications-bell');
    await expect(bell).toBeVisible();
    await bell.click();
    await expect(page).toHaveURL(/\/student\/notifications$/);
    await expect(page.getByRole('heading', { name: 'Notifications', exact: true }).first()).toBeVisible();
    await page.locator('aside nav').getByRole('button', { name: 'Resume', exact: true }).click();
    await expect(page).toHaveURL(/\/student\/resume$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/student\/notifications$/);
    await expect(page.getByRole('heading', { name: 'Notifications', exact: true }).first()).toBeVisible();
  });

  test('removed pages fall back to the dashboard', async ({ page }) => {
    for (const slug of REMOVED_PAGES) {
      await page.goto(`/student/${slug}`);
      await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible({ timeout: 15_000 });
    }
  });
});
