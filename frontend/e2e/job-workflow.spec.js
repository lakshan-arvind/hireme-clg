import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { clearSession } from './helpers/auth.js';
import { installFakeDevices, simulateTabSwitch, liveTrackCount, completeFaceScan } from './helpers/fakeDevices.js';

/**
 * End-to-end recruitment workflow against a real backend:
 *   1. Company posts a full-time job and an internship.
 *   2. Students see both, apply with a resume and take the proctored AI assessment
 *      (full screen, camera + mic + screen share) — one finishes, one is terminated.
 *   3. Reports (with improvements, termination reason and snapshots) show on the student
 *      portal and on the company's Jobs Posted page, with PDF downloads.
 *
 * Run against an isolated backend (throwaway data store, no paid LLM), e.g.
 *   PLAYWRIGHT_SKIP_WEBSERVER=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:3100 npx playwright test job-workflow
 * Screenshots of every milestone are written to test-results/workflow-screens/.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RESUME = path.join(__dirname, 'fixtures', 'sample-resume.pdf');
const SHOTS = path.join(__dirname, '..', 'test-results', 'workflow-screens');

const USERS = {
  company: { email: 'jeevan@gmail.com', password: 'jeevan@2006', role: 'company', dashboard: '/dashboard/company' },
  laks: { email: 'laks@gmail.com', password: 'laks@2006', role: 'student', dashboard: '/student/dashboard' },
  rahul: { email: 'student@hireme.ai', password: 'student123', role: 'student', dashboard: '/student/dashboard' },
};

const RUN = Date.now().toString().slice(-6);
const JOB_TITLE = `Backend Engineer E2E ${RUN}`;
const INTERN_TITLE = `Data Science Intern E2E ${RUN}`;

test.describe.configure({ mode: 'serial' });
test.setTimeout(150_000);

async function shot(page, name) {
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: false });
}

async function signIn(page, user) {
  await page.goto('/');
  await clearSession(page);
  await page.goto(`/auth?role=${user.role}`);
  await page.getByTestId(`sign-in-role-${user.role}`).click();
  await page.locator('#email').fill(user.email);
  await page.locator('#password').fill(user.password);
  await page.getByRole('button', { name: /^Sign in$/i }).click();
  await page.waitForURL(`**${user.dashboard}**`, { timeout: 20_000 });
}

async function openCompanyTab(page, label) {
  await page.getByRole('button', { name: new RegExp(`^\\s*${label}`, 'i') }).first().click();
}

async function postOpportunity(page, { title, type, skills }) {
  await openCompanyTab(page, 'Opportunity Management');
  await page.getByRole('button', { name: /Create New Posting/i }).click();
  await page.getByRole('radio', { name: type }).click();
  await page.getByPlaceholder('e.g. Software Engineer — AI Systems').fill(title);
  await page.getByLabel('Description & Overview').fill(`${title}: build and ship production features with the platform team.`);
  await page.getByPlaceholder('e.g. Python, SQL, React').fill(skills);
  await page.getByRole('button', { name: /Publish Posting/i }).click();
  await expect(page.getByText(/Opportunity Published Successfully/i)).toBeVisible({ timeout: 15_000 });
  // The form closes itself ~2s after the success message.
  await expect(page.getByText(/Opportunity Published Successfully/i)).toHaveCount(0, { timeout: 10_000 });
}

async function openOpportunity(page, title) {
  await page.goto('/student/jobs');
  await expect(page.getByText(title).first()).toBeVisible({ timeout: 30_000 });
  await page.getByText(title).first().click();
}

/** Opportunity modal → resume upload → AI analysis → studio, up to the proctoring gate. */
async function applyAndEnterStudio(page, title, prefix) {
  await openOpportunity(page, title);
  await page.getByRole('button', { name: /Apply Now/i }).click();
  await page.getByRole('button', { name: /Proceed to Resume Upload/i }).click();
  await page.locator('#resume-modal-input').setInputFiles(RESUME);
  const analyze = page.getByRole('button', { name: /Analyze with HireMe AI/i });
  await expect(analyze).toBeEnabled({ timeout: 10_000 });
  await shot(page, `${prefix}-02-resume-uploaded`);
  await analyze.click();
  await page.getByRole('button', { name: /Confirm Profile & Skill Verification/i }).click({ timeout: 60_000 });
  await page.getByRole('button', { name: /Start AI Assessment .MCQ/i }).click();

  const studio = page.getByTestId('job-assessment-studio');
  await expect(studio).toBeVisible();
  await page.getByRole('button', { name: /Enter the studio/i }).click({ timeout: 60_000 });
  // Full screen waits for "Begin test" (the quiz), not the studio entrance.
  expect(await page.evaluate(() => window.__proctorTest.fullscreenRequests)).toBe(0);

  await expect(page.getByTestId('proctor-gate')).toBeVisible();
  const begin = page.getByRole('button', { name: /Begin test/i });
  await expect(begin).toBeDisabled();
  await page.getByRole('checkbox', { name: /I have read how this test is monitored/i }).check();
  await page.getByRole('button', { name: /Agree and continue/i }).click();
  await page.getByRole('button', { name: /Allow camera & mic/i }).click();
  await completeFaceScan(page);
  await page.getByRole('button', { name: /Share screen/i }).click();
  await expect(begin).toBeEnabled();
  await shot(page, `${prefix}-03-proctor-permissions`);
  await begin.click();
  await expect(page.getByTestId('proctor-hud')).toBeVisible();
  expect(await page.evaluate(() => window.__proctorTest.fullscreenRequests)).toBeGreaterThan(0);
}

async function answerQuiz(page) {
  for (let i = 0; i < 30; i += 1) {
    const finish = page.getByRole('button', { name: /Finish quiz/i });
    const next = page.getByRole('button', { name: /^Next/i });
    const options = page.getByTestId('mcq-option');
    await expect(options.first()).toBeVisible({ timeout: 30_000 });
    // Vary the picks so the run does not always choose "A".
    await options.nth(i % (await options.count())).click();
    if (await finish.isVisible().catch(() => false)) {
      await finish.click();
      return;
    }
    await next.click();
  }
  throw new Error('Quiz never reached "Finish quiz"');
}

const ANSWERS = [
  'Hi Aria, I am a final year computer science student at IIT Bombay. I build backend services in Python and FastAPI and React front ends.',
  'At my internship I designed REST APIs with FastAPI and MongoDB, added caching which cut latency by 40 percent, and wrote tests with pytest.',
  'I would use a hash map to count frequencies in O(n) time, then a heap for the top k; for scale I would shard by key and use Redis.',
  'When two teammates disagreed on the database design, I set up a short meeting, compared trade-offs with data, and we agreed on Postgres with clear ownership.',
  'I want to grow as a backend engineer, learn distributed systems deeply, and ship reliable products. I have no further questions, thank you.',
];

async function finishInterview(page) {
  const report = page.getByTestId('job-assessment-report');
  const thinking = page.getByText(/is listening to your answer/i);
  for (let i = 0; i < 12; i += 1) {
    if (await report.isVisible().catch(() => false)) return;
    const box = page.getByLabel('Your answer');
    await expect(box.or(report)).toBeVisible({ timeout: 60_000 });
    if (await report.isVisible().catch(() => false)) return;
    await box.fill(ANSWERS[Math.min(i, ANSWERS.length - 1)]);
    await page.getByRole('button', { name: /Send answer/i }).click();
    // Wait for Aria's reply (which resets the answer box) before typing the next answer.
    await expect(thinking).toHaveCount(0, { timeout: 90_000 });
  }
  await expect(report).toBeVisible({ timeout: 60_000 });
}

test.describe('Company → student → AI assessment → reports', () => {
  test.beforeEach(async ({ page }) => {
    await installFakeDevices(page);
  });

  test('W01 the given student and company accounts can sign in', async ({ page }) => {
    await signIn(page, USERS.laks);
    await expect(page).toHaveURL(/\/student\/dashboard/);
    await signIn(page, USERS.company);
    await expect(page).toHaveURL(/\/dashboard\/company/);
  });

  test('W02 company posts a full-time job and an internship', async ({ page }) => {
    await signIn(page, USERS.company);
    await postOpportunity(page, { title: JOB_TITLE, type: 'Full-time Job', skills: 'Python, FastAPI, SQL' });
    await postOpportunity(page, { title: INTERN_TITLE, type: 'Internship', skills: 'Python, Machine Learning, SQL' });

    await openCompanyTab(page, 'Jobs Posted');
    await expect(page.getByRole('heading', { name: 'Jobs Posted' })).toBeVisible();
    const heading = (t) => page.getByRole('heading', { name: t, exact: true });
    await expect(heading(JOB_TITLE)).toBeVisible();
    await expect(heading(INTERN_TITLE)).toBeVisible();
    await page.getByRole('tab', { name: 'Internships' }).click();
    await expect(heading(INTERN_TITLE)).toBeVisible();
    await expect(heading(JOB_TITLE)).toHaveCount(0);
    await page.getByRole('tab', { name: 'All' }).click();
    await shot(page, 'company-01-jobs-posted');
  });

  test('W03 both postings are visible on the student portal', async ({ page }) => {
    await signIn(page, USERS.laks);
    await page.goto('/student/jobs');
    await expect(page.getByText(JOB_TITLE).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(INTERN_TITLE).first()).toBeVisible();
    await shot(page, 'student-01-jobs-visible');
  });

  test('W04 student applies, completes the proctored assessment and gets a report', async ({ page }) => {
    await signIn(page, USERS.laks);
    await applyAndEnterStudio(page, JOB_TITLE, 'student-laks');

    await answerQuiz(page);
    await page.getByRole('button', { name: /Run & continue to interview/i }).click({ timeout: 30_000 });
    await shot(page, 'student-laks-04-interview');
    await finishInterview(page);

    const report = page.getByTestId('job-assessment-report');
    await expect(report).toBeVisible();
    await expect(page.getByTestId('report-improvements')).toBeVisible();
    await expect(page.getByTestId('proctor-hud')).toHaveCount(0);
    expect(await liveTrackCount(page)).toBe(0);
    await shot(page, 'student-laks-05-final-report');

    const apply = page.getByRole('button', { name: /^Apply to /i });
    if (await apply.isVisible().catch(() => false)) {
      await apply.click();
      await expect(page.getByText(/Application submitted!/i)).toBeVisible({ timeout: 30_000 });
    }
  });

  test('W05 a violation ends the test and the report shows the reason with snapshots', async ({ page }) => {
    await signIn(page, USERS.rahul);
    await applyAndEnterStudio(page, INTERN_TITLE, 'student-rahul');
    await page.waitForTimeout(800); // let the fake camera/screen render frames
    await simulateTabSwitch(page);

    const card = page.getByTestId('proctor-terminated');
    await expect(card).toBeVisible();
    await expect(card).toContainText('You switched tabs or minimised the browser during the test.');
    await expect(page.getByTestId('proctor-snapshots').locator('img')).not.toHaveCount(0);
    await expect(page.getByTestId('termination-sync')).toContainText(/report is saved/i, { timeout: 60_000 });
    const report = page.getByTestId('report-termination');
    await expect(report).toContainText('Reason:');
    await expect(report).toContainText('switched tabs');
    await expect(page.getByTestId('report-improvements')).toContainText(/one sitting/i);
    expect(await liveTrackCount(page)).toBe(0);
    await shot(page, 'student-rahul-04-terminated-report');
  });

  test('W06 students see their reports and can download the PDF', async ({ page }) => {
    await signIn(page, USERS.rahul);
    await page.goto('/student/applications');
    const mine = page.getByTestId('my-application-reports');
    const entry = mine.getByTestId('my-application').filter({ hasText: INTERN_TITLE });
    await expect(entry).toBeVisible({ timeout: 30_000 });
    await expect(entry).toContainText(/ended early/i);
    await expect(entry).toContainText('switched tabs');

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      entry.getByRole('button', { name: /Report PDF/i }).click(),
    ]);
    const file = await download.path();
    expect(fs.readFileSync(file).subarray(0, 4).toString()).toBe('%PDF');

    await entry.getByRole('button', { name: /View report/i }).click();
    await expect(page.getByTestId('report-termination')).toBeVisible();
    await shot(page, 'student-rahul-05-my-reports');
  });

  test('W07 company sees applicants and AI-shortlisted candidates with PDF reports', async ({ page }) => {
    await signIn(page, USERS.company);
    await openCompanyTab(page, 'Jobs Posted');

    // Full-time job: Laks applied and finished the assessment.
    await page.getByRole('button', { name: new RegExp(JOB_TITLE) }).click();
    const applicants = page.locator('section').filter({ has: page.getByRole('heading', { name: /^Applicants/ }) });
    const shortlisted = page.locator('section').filter({ has: page.getByRole('heading', { name: /^AI Shortlisted/ }) });
    await expect(applicants.getByText('laks@gmail.com')).toBeVisible();

    const res = await page.request.get('/api/v1/applications/company', {
      headers: { Authorization: `Bearer ${await page.evaluate(() => sessionStorage.getItem('hireme_auth_token') || localStorage.getItem('hireme_auth_token'))}` },
    });
    const data = await res.json();
    const laksApp = data.applications.find((a) => a.student_email === 'laks@gmail.com' && a.job_title === JOB_TITLE);
    expect(laksApp.assessment_completed).toBe(true);
    if (laksApp.ai_shortlisted) await expect(shortlisted.getByText('laks@gmail.com')).toBeVisible();
    else await expect(shortlisted.getByText('laks@gmail.com')).toHaveCount(0);
    await shot(page, 'company-02-applicants-vs-shortlisted');

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      applicants.getByRole('button', { name: /Report PDF/i }).first().click(),
    ]);
    expect(fs.readFileSync(await download.path()).subarray(0, 4).toString()).toBe('%PDF');
    expect(download.suggestedFilename()).toMatch(/\.pdf$/);

    // Internship: Rahul's attempt was ended by proctoring — visible with the reason, not shortlisted.
    await page.getByRole('button', { name: new RegExp(INTERN_TITLE) }).click();
    await expect(applicants.getByText('student@hireme.ai')).toBeVisible();
    await expect(shortlisted.getByText('student@hireme.ai')).toHaveCount(0);
    await applicants.getByRole('button', { name: /^View$/ }).first().click();
    const termination = page.getByTestId('candidate-termination');
    await expect(termination).toContainText('switched tabs');
    const photos = page.getByTestId('candidate-evidence-photos');
    await expect(photos.locator('img')).not.toHaveCount(0);
    await expect(photos.locator('figcaption').first()).toContainText(/Ended the test|Warning/);
    // The photo really loads (a broken <img> has naturalWidth 0).
    expect(await photos.locator('img').first().evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    await shot(page, 'company-03-candidate-terminated');
  });
});
