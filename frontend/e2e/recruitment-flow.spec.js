import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:8000/api/v1';

async function apiLogin(request, role, email, password) {
  const res = await request.post(`${API}/auth/login`, {
    data: { email, password, role },
  });
  expect(res.ok()).toBeTruthy();
  return res.json();
}

test.describe('Recruitment Flow (API + UI)', () => {
  test.beforeAll(async ({ request }) => {
    const health = await request.get('http://127.0.0.1:8000/health').catch(() => null);
    if (!health?.ok()) {
      test.skip(true, 'Backend not running at http://127.0.0.1:8000');
    }
  });

  test('API: company posts job and student can list it', async ({ request }) => {
    const company = await apiLogin(request, 'company', 'company@hireme.ai', 'company123');
    const uniqueTitle = `E2E Job ${Date.now()}`;
    const post = await request.post(`${API}/opportunities/jobs`, {
      headers: { Authorization: `Bearer ${company.access_token}` },
      data: {
        title: uniqueTitle,
        description: 'E2E test job posting',
        required_skills: ['Python', 'React'],
        location: 'Bangalore',
        salary: '8 LPA',
        opportunity_type: 'job',
      },
    });
    expect(post.ok()).toBeTruthy();

    const student = await apiLogin(request, 'student', 'student@hireme.ai', 'student123');
    const list = await request.get(`${API}/opportunities/jobs`, {
      headers: { Authorization: `Bearer ${student.access_token}` },
    });
    expect(list.ok()).toBeTruthy();
    const jobs = await list.json();
    expect(jobs.opportunities.some((j) => j.title === uniqueTitle)).toBeTruthy();
  });

  test('UI: company can open opportunity management and post job', async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'company');

    await page.getByRole('button', { name: /Opportunity Management/i }).first().click();
    await expect(page.getByRole('heading', { name: /Opportunity Management/i })).toBeVisible();

    await page.getByRole('button', { name: /Create New Posting/i }).click();
    const title = `UI Test Role ${Date.now()}`;
    await page.locator('input[placeholder*="Senior"], input[type="text"]').first().fill(title);
    await page.locator('textarea').first().fill('Automated E2E job description for testing recruitment portal.');

    const submitBtn = page.getByRole('button', { name: /Publish|Post|Submit|Create/i }).last();
    if (await submitBtn.isVisible().catch(() => false)) {
      await submitBtn.click();
      await expect(page.getByText(/success|posted|created/i).first()).toBeVisible({ timeout: 15_000 });
    }
  });

  test('UI: student sees jobs page', async ({ page }) => {
    const errors = attachErrorListeners(page);
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'student');

    await page.goto('/student/jobs');
    await expect(page.getByText(/Jobs|Opportunity|Internship/i).first()).toBeVisible({ timeout: 15_000 });
    assertNoErrors(errors);
  });

  test('UI: institution recruitment analytics loads', async ({ page }) => {
    const errors = attachErrorListeners(page);
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'institution');

    await page.goto('/institution/recruitment');
    await expect(page.getByRole('heading', { name: /Recruitment Analytics/i })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/Job Openings|Active Job/i).first()).toBeVisible();
    assertNoErrors(errors);
  });
});
