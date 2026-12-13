import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { clearSession, signInWith } from './helpers/auth.js';

/**
 * J1–J5 in the browser:
 *   company pastes a job description → AI fills the structured form → publishes with a hiring need,
 *   edits it, a student applies and answers the "missing from your resume" questions, the company sees
 *   the applicant in the pipeline with the resume match, analytics with AI suggestions, then deletes the
 *   posting (applicants notified). Also checks the company pages fit phone and tablet screens.
 *
 * Run against an isolated backend (no paid LLM: extraction uses the rule parser), e.g.
 *   PLAYWRIGHT_SKIP_WEBSERVER=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:3100 npx playwright test company-postings
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JD = fs.readFileSync(path.join(__dirname, '..', '..', 'backend', 'tests', 'fixtures', 'ai_engineer_jd.md'), 'utf8');
const RESUME = path.join(__dirname, 'fixtures', 'sample-resume.pdf');
const RUN = Date.now().toString().slice(-6);
const TITLE = `AI Engineer ${RUN}`;

const USERS = {
  company: { email: 'company@hireme.ai', password: 'company123', role: 'company', dashboard: '/dashboard/company' },
  student: { email: 'student@hireme.ai', password: 'student123', role: 'student', dashboard: '/student/dashboard' },
};

test.describe.configure({ mode: 'serial' });
test.setTimeout(120_000);

async function signIn(page, user) {
  await page.goto('/');
  await clearSession(page);
  await signInWith(page, user);
}

async function openTab(page, label) {
  await page.getByRole('button', { name: new RegExp(`^\\s*${label}`, 'i') }).first().click();
}

async function api(page, method, url, body) {
  return page.evaluate(async ({ method, url, body }) => {
    const token = sessionStorage.getItem('hireme_auth_token') || localStorage.getItem('hireme_auth_token');
    const res = await fetch(url, {
      method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined, credentials: 'include',
    });
    return { status: res.status, json: await res.json().catch(() => ({})) };
  }, { method, url, body });
}

async function noHorizontalScroll(page) {
  const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(scroll, 'page scrolls sideways').toBeLessThanOrEqual(client + 1);
}

test('C01 company pastes a job description, AI fills the form, and publishes with a hiring need', async ({ page }) => {
  await signIn(page, USERS.company);
  await openTab(page, 'Opportunity Management');
  await page.getByRole('button', { name: /Create New Posting/i }).click();
  await page.getByLabel('Pasted job description', { exact: true }).fill(JD);
  await page.getByRole('button', { name: /Fill the form with AI/i }).click();
  await expect(page.getByTestId('jd-extract-note')).toContainText(/skills in \d+ groups/, { timeout: 30_000 });

  const title = page.getByPlaceholder('e.g. Software Engineer — AI Systems');
  await expect(title).toHaveValue('AI Engineer');
  await expect(page.getByLabel('Programming languages', { exact: true })).toHaveValue('Python, SQL');
  await expect(page.getByLabel('Vector databases', { exact: true })).toHaveValue('FAISS, Pinecone, ChromaDB');
  await expect(page.getByLabel('Minimum years', { exact: true })).toHaveValue('2');
  await expect(page.getByLabel('Maximum salary', { exact: true })).toHaveValue('17');

  await title.fill(TITLE);
  await page.getByLabel('Specific hiring need', { exact: true }).fill('Has shipped a RAG system to production');
  await page.getByRole('button', { name: /Publish Posting/i }).click();
  await expect(page.getByText(/Opportunity Published Successfully/i)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Opportunity Published Successfully/i)).toHaveCount(0, { timeout: 10_000 });

  const card = page.getByTestId('posting-card').filter({ hasText: TITLE });
  await expect(card).toBeVisible();
  await expect(card).toContainText('Hiring need: Has shipped a RAG system');
  await expect(card).toContainText('FastAPI');
});

test('C01b the AI fills the other fields from the description paragraph, and they stay editable', async ({ page }) => {
  await signIn(page, USERS.company);
  await openTab(page, 'Opportunity Management');
  await page.getByRole('button', { name: /Create New Posting/i }).click();
  const paragraph = 'We need a backend engineer to build REST APIs with Python and FastAPI on PostgreSQL, '
    + 'deploy them with Docker on AWS, and work with the frontend team using React. 1-3 years of experience.';
  const description = page.getByLabel(/Description & Overview/);
  await description.fill(paragraph);
  await page.getByRole('button', { name: /Fill the other fields from this description/i }).click();
  await expect(page.getByTestId('jd-extract-note')).toContainText(/from your description/, { timeout: 30_000 });
  await expect(description).toHaveValue(paragraph);
  const backend = page.getByLabel('Backend', { exact: true });
  await expect(backend).toHaveValue(/FastAPI/);
  await expect(page.getByLabel('Cloud & deployment', { exact: true })).toHaveValue(/Docker/);
  await backend.fill('FastAPI, Django');
  await expect(backend).toHaveValue('FastAPI, Django');
  await page.getByRole('button', { name: 'Cancel' }).click();
});

test('C02 company edits the posting', async ({ page }) => {
  await signIn(page, USERS.company);
  await openTab(page, 'Opportunity Management');
  const card = page.getByTestId('posting-card').filter({ hasText: TITLE });
  await card.getByRole('button', { name: `Edit ${TITLE}` }).click();
  await expect(page.getByPlaceholder('e.g. Software Engineer — AI Systems')).toHaveValue(TITLE);
  await expect(page.getByLabel('Backend', { exact: true })).toHaveValue(/FastAPI/);
  await page.getByPlaceholder('e.g. Dec 31, 2026').fill('Jan 31, 2027');
  await page.getByRole('button', { name: /Save changes/i }).click();
  await expect(page.getByText('Posting updated')).toBeVisible({ timeout: 15_000 });
  await expect(card).toContainText('Jan 31, 2027', { timeout: 10_000 });
});

test('C03 student sees the resume match and answers the missing-skill questions', async ({ page }) => {
  await signIn(page, USERS.student);
  await page.goto('/student/jobs');
  await expect(page.getByText(TITLE).first()).toBeVisible({ timeout: 30_000 });
  await page.getByText(TITLE).first().click();
  await page.getByRole('button', { name: /Apply Now/i }).click();
  await page.getByRole('button', { name: /Proceed to Resume Upload/i }).click();
  await page.locator('#resume-modal-input').setInputFiles(RESUME);
  const analyze = page.getByRole('button', { name: /Analyze with HireMe AI/i });
  await expect(analyze).toBeEnabled({ timeout: 10_000 });
  await analyze.click();

  const review = page.getByTestId('job-match-review');
  await expect(review).toBeVisible({ timeout: 60_000 });
  await expect(review).toContainText(/must-have requirements on your resume/);
  const missing = page.getByTestId('missing-skills');
  await expect(missing).toBeVisible();
  const groups = missing.getByRole('radiogroup');
  await groups.nth(0).getByRole('radio', { name: /forgot to list/i }).click();
  if (await groups.count() > 1) await groups.nth(1).getByRole('radio', { name: /don't know it yet/i }).click();
  await page.getByRole('button', { name: /Save my answers/i }).click();
  await expect(page.getByTestId('resume-reminder')).toBeVisible({ timeout: 15_000 });
  if (await groups.count() > 1) {
    await expect(page.getByTestId('learn-guidance')).toContainText(/Skill Analyser/);
  }
  await page.getByRole('button', { name: /Confirm Profile & Skill Verification/i }).click();
  await page.getByRole('button', { name: /Start AI Assessment .MCQ/i }).click();
  await expect(page.getByTestId('job-assessment-studio')).toBeVisible();
});

test('C04 company sees the applicant in the pipeline, with match and answers, and analytics', async ({ page }) => {
  await signIn(page, USERS.company);
  await openTab(page, 'Recruitment Pipeline');
  await page.getByLabel('Filter by posting').selectOption({ label: TITLE });
  await expect(page.getByTestId('stage-Visited')).toBeVisible();
  const card = page.getByTestId('pipeline-candidate').first();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card).toContainText(/Visited|Attended/);
  await expect(card).toContainText(/Resume match \d+%/);
  await expect(card).toContainText(/not on resume/);
  await card.getByRole('button', { name: /Full report/i }).click();
  await expect(page.getByTestId('candidate-match')).toBeVisible();
  await expect(page.getByTestId('candidate-missing-answers')).toContainText(/forgot to list/);
  await page.getByRole('button', { name: 'Close', exact: true }).first().click();

  await openTab(page, 'Hiring Analytics');
  await expect(page.getByRole('heading', { name: 'AI suggestions' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hiring funnel' })).toBeVisible();
  await expect(page.getByText('Visited (started)')).toBeVisible();
});

test('C05 company pages fit phones and tablets', async ({ page }) => {
  await signIn(page, USERS.company);
  for (const tab of ['Opportunity Management', 'Recruitment Pipeline', 'Hiring Analytics', 'Dashboard']) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openTab(page, tab);
    await page.waitForTimeout(400);
    for (const size of [{ width: 390, height: 844 }, { width: 820, height: 1180 }]) {
      await page.setViewportSize(size);
      await page.waitForTimeout(300);
      await noHorizontalScroll(page);
    }
  }
});

test('C05b Jobs Posted page: edit, close and re-open a posting', async ({ page }) => {
  await signIn(page, USERS.company);
  await openTab(page, 'Jobs Posted');
  const card = page.locator('div.rounded-3xl').filter({ hasText: TITLE }).filter({ has: page.getByTestId('posted-job-actions') }).first();
  await expect(card).toBeVisible({ timeout: 15_000 });
  await card.getByRole('button', { name: /^Close$/ }).click();
  await expect(page.getByRole('status')).toContainText(/closed/, { timeout: 15_000 });
  await expect(card.getByRole('button', { name: /Re-open/ })).toBeVisible();
  let mine = await api(page, 'GET', '/api/v1/opportunities/my-postings');
  expect((mine.json.opportunities || []).find((j) => j.title === TITLE)?.status).toBe('Closed');
  await card.getByRole('button', { name: /Re-open/ }).click();
  await expect(card.getByRole('button', { name: /^Close$/ })).toBeVisible({ timeout: 15_000 });

  await card.getByRole('button', { name: `Edit ${TITLE}` }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByPlaceholder('e.g. Dec 31, 2026').fill('Mar 31, 2027');
  await dialog.getByRole('button', { name: /Save changes/i }).click();
  await expect(dialog).toHaveCount(0, { timeout: 15_000 });
  mine = await api(page, 'GET', '/api/v1/opportunities/my-postings');
  expect((mine.json.opportunities || []).find((j) => j.title === TITLE)?.deadline).toBe('Mar 31, 2027');
});

test('C06 company deletes the posting; applicants are told and it disappears for students', async ({ page }) => {
  await signIn(page, USERS.company);
  await openTab(page, 'Opportunity Management');
  const card = page.getByTestId('posting-card').filter({ hasText: TITLE });
  await card.getByRole('button', { name: `Delete ${TITLE}` }).click();
  await expect(card).toContainText(/applicant\(s\) are notified/);
  await card.getByRole('button', { name: /Yes, delete/i }).click();
  await expect(page.getByRole('status')).toContainText(/1 applicant was notified/, { timeout: 15_000 });
  await expect(page.getByTestId('posting-card').filter({ hasText: TITLE })).toHaveCount(0);

  await signIn(page, USERS.student);
  // The header bell counts the unread notice.
  await expect(page.getByTestId('student-notifications-bell-count')).toHaveText(/\d+/, { timeout: 15_000 });
  await page.getByTestId('student-notifications-bell').click();
  await expect(page.getByTestId('notifications-panel')).toContainText(/removed the posting/);
  await page.keyboard.press('Escape');
  await page.goto('/student/jobs');
  await page.waitForTimeout(1500);
  await expect(page.getByText(TITLE)).toHaveCount(0);
  const notes = await api(page, 'GET', '/api/v1/notifications');
  const list = notes.json.notifications || notes.json || [];
  expect(list.some((n) => /removed the posting/.test(n.message || ''))).toBeTruthy();
  // (The C02 edit came before this student applied, so it sent them nothing: only applicants are told.)
});
