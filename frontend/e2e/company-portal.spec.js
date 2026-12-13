import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

const COMPANY_TABS = [
  'Dashboard',
  'Company Profile',
  'Opportunity Management',
  'Candidate Search',
  'AI Match Engine',
  'Recruitment Pipeline',
  'Hiring Analytics',
];

test.describe('Employer Portal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'company');
  });

  test('loads industry dashboard home', async ({ page }) => {
    const errors = attachErrorListeners(page);
    await expect(page.getByRole('heading', { name: /Industry Dashboard|Dashboard/i }).first()).toBeVisible();
    assertNoErrors(errors);
  });

  for (const tab of COMPANY_TABS) {
    test(`navigates to ${tab}`, async ({ page }) => {
      const errors = attachErrorListeners(page);
      await page.getByRole('button', { name: tab, exact: false }).first().click();
      await expect(page.locator('main, [class*="space-y"]').first()).toBeVisible();
      assertNoErrors(errors);
    });
  }

  test('header has no Company / Industry switcher', async ({ page }) => {
    await expect(page.getByText(/Company \/ Industry/i)).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Switch workspace role/i })).toHaveCount(0);
    await expect(page.getByText('Employer portal').first()).toBeVisible();
  });

  test('the bell opens a notifications panel at the top right, over the page', async ({ page }) => {
    await expect(page.locator('aside').getByRole('button', { name: /^Notifications/ })).toHaveCount(0);
    await page.getByTestId('employer-notifications-bell').click();
    const panel = page.getByTestId('notifications-panel');
    await expect(panel).toBeVisible();
    await expect(page.locator('header h1')).toHaveText('Dashboard'); // still on the same page
    const box = await panel.boundingBox();
    const width = page.viewportSize().width;
    expect(box.x + box.width).toBeGreaterThan(width - 40); // pinned right
    expect(box.width).toBeLessThan(width * 0.4); // about a quarter of the page
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
  });

  test('phones: the sidebar is a drawer, and notifications drop down from the top', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const sidebar = page.getByTestId('employer-sidebar');
    await expect(sidebar).not.toBeInViewport();
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(sidebar).toBeInViewport();
    await sidebar.getByRole('button', { name: /Hiring Analytics/ }).click();
    await expect(page.locator('header h1')).toHaveText('Hiring Analytics');
    await expect(sidebar).not.toBeInViewport();

    await page.getByTestId('employer-notifications-bell').click();
    const box = await page.getByTestId('notifications-panel').boundingBox();
    expect(box.y).toBeLessThan(20);
    expect(box.width).toBeGreaterThan(360);
  });

  test('interviews and placements pages are gone', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Interviews & Scheduling/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Placements & Offers/i })).toHaveCount(0);
  });
});
