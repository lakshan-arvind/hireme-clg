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

const REMOVED_PAGES = ['search', 'notifications', 'activity', 'portfolio', 'documents', 'skill-gaps', 'career-engine', 'learning', 'internships', 'mentorship', 'ai-interview'];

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

  test('header bell opens a notifications panel without leaving the page', async ({ page }) => {
    await page.goto('/student/resume');
    await page.getByTestId('student-notifications-bell').click();
    const panel = page.getByTestId('notifications-panel');
    await expect(panel).toBeVisible();
    await expect(page).toHaveURL(/\/student\/resume$/);
    await panel.getByRole('button', { name: 'Close notifications' }).click();
    await expect(panel).toHaveCount(0);
    // Back/Forward still follow in-place page switches.
    await page.locator('aside nav').getByRole('button', { name: 'Skill Profile', exact: true }).click();
    await expect(page).toHaveURL(/\/student\/skill-profile$/);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Resume', exact: true }).first()).toBeVisible();
  });

  test('says Employee, not Student', async ({ page }) => {
    await page.goto('/student/dashboard');
    await expect(page.getByText('Employee portal').first()).toBeVisible();
    await expect(page.getByText(/Student portal/i)).toHaveCount(0);
  });

  test('removed pages fall back to the dashboard', async ({ page }) => {
    for (const slug of REMOVED_PAGES) {
      await page.goto(`/student/${slug}`);
      await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible({ timeout: 15_000 });
    }
  });
});
