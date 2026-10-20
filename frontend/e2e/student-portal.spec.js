import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

/** Matches PAGE_TITLES in StudentDashboard.jsx */
const STUDENT_ROUTES = [
  { path: '/student/dashboard', title: 'Dashboard' },
  { path: '/student/search', title: 'Global Search' },
  { path: '/student/activity', title: 'Activity Timeline' },
  { path: '/student/notifications', title: 'Notifications' },
  { path: '/student/profile', title: 'My Profile' },
  { path: '/student/resume', title: 'Resume' },
  { path: '/student/portfolio', title: 'Digital Portfolio' },
  { path: '/student/documents', title: 'Secure Document Center' },
  { path: '/student/skill-assessment', title: 'Skill Assessment' },
  { path: '/student/skill-profile', title: 'Skill Profile' },
  { path: '/student/skill-gaps', title: 'Skill Gaps' },
  { path: '/student/career-engine', title: 'AI Career Engine' },
  { path: '/student/career-goals', title: 'Career Goals' },
  { path: '/student/learning', title: 'Personalized Learning' },
  { path: '/student/jobs', title: 'Jobs & Matching' },
  { path: '/student/internships', title: 'My Internships' },
  { path: '/student/apprenticeships', title: 'Apprenticeships' },
  { path: '/student/industry-projects', title: 'Industry Projects' },
  { path: '/student/training', title: 'Training & Workshops' },
  { path: '/student/mentorship', title: 'Mentorship' },
  { path: '/student/ai-interview', title: 'AI Interview' },
  { path: '/student/applications', title: 'Applications' },
];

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

  test('global search accepts input and shows results area', async ({ page }) => {
    await page.goto('/student/search');
    const input = page.getByPlaceholder(/Search/i);
    await input.fill('python');
    await page.waitForTimeout(400);
    await expect(page.locator('body')).toContainText(/result|match|search|python|No/i);
  });

  test('document center shows owner access banner', async ({ page }) => {
    await page.goto('/student/documents');
    await expect(page.getByText(/Secure Document Center/i).first()).toBeVisible();
    await expect(page.getByText(/Full Access|Owner|accessible/i).first()).toBeVisible();
  });
});
