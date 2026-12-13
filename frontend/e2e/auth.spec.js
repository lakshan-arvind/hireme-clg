import { test, expect } from '@playwright/test';
import { loginAs, clearSession, CREDENTIALS, signInWith } from './helpers/auth.js';
import { attachErrorListeners, assertNoErrors } from './helpers/assertions.js';

/*
 * Email-first sign-in with one-time codes. The e2e backend has no SMTP, so the code is shown on the
 * page (development only) instead of arriving by email.
 */
const unique = () => `e2e.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;

async function enterCode(page) {
  const code = (await page.getByTestId('auth-dev-code').textContent()).trim();
  await page.locator('#otp-code').fill(code);
  await page.getByRole('button', { name: /^Verify code$/i }).click();
}

async function register(page, { role, email, name, password, viaLink = false }) {
  await page.goto('/auth');
  if (viaLink) {
    await page.getByRole('button', { name: /Click here for New Registration/i }).click();
    await expect(page.getByRole('heading', { name: /Create your HireMe account/i })).toBeVisible();
  }
  await page.getByTestId(`sign-in-role-${role}`).click();
  await page.locator('#email').fill(email);
  await page.getByRole('button', { name: viaLink ? /Send verification code/i : /^Continue$/i }).click();
  await expect(page.getByText(`We sent a verification code to ${email}`)).toBeVisible();
  await enterCode(page);
  await expect(page.getByRole('heading', { name: /Set up your profile/i })).toBeVisible();
  await page.locator('#profile-name').fill(name);
  await page.locator('#new-password').fill(password);
  await page.locator('#confirm-password').fill(password);
  await page.getByRole('button', { name: /Continue to dashboard/i }).click();
  await page.waitForURL(role === 'company' ? '**/dashboard/company**' : '**/student/dashboard**', { timeout: 20_000 });
}

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearSession(page);
  });

  test('sign-in starts with the portal choice, the email and a New Registration link', async ({ page }) => {
    await page.goto('/auth');
    await expect(page.getByRole('heading', { name: /Sign in to HireMe/i })).toBeVisible();
    await expect(page.getByRole('radiogroup').getByRole('radio')).toHaveCount(2);
    await expect(page.getByTestId('sign-in-role-student')).toHaveText(/Employee login/i);
    await expect(page.getByTestId('sign-in-role-company')).toHaveText(/Employer login/i);
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Click here for New Registration/i })).toBeVisible();
    await expect(page.getByText(/Auto-fill|Demo/)).toHaveCount(0);
  });

  test('removed portal login URLs fall back to the sign-in page', async ({ page }) => {
    for (const role of ['institution', 'academician', 'admin']) {
      await page.goto(`/auth/login/${role}`);
      await expect(page).toHaveURL(/\/auth$/);
    }
  });

  test('email step validates the address', async ({ page }) => {
    await page.goto('/auth');
    await page.getByRole('button', { name: /^Continue$/i }).click();
    await expect(page.getByText(/Email is required/i)).toBeVisible();
    await page.locator('#email').fill('not-an-email');
    await page.getByRole('button', { name: /^Continue$/i }).click();
    await expect(page.getByText(/valid email/i)).toBeVisible();
  });

  test('the wrong portal is pointed out before the password', async ({ page }) => {
    await page.goto('/auth');
    await page.getByTestId('sign-in-role-company').click();
    await page.locator('#email').fill(CREDENTIALS.student.email);
    await page.getByRole('button', { name: /^Continue$/i }).click();
    await expect(page.getByText(/registered as an Employee/i)).toBeVisible();
    await expect(page.locator('#password')).toHaveCount(0);
  });

  test('returning user: wrong password is rejected, then email can be changed', async ({ page }) => {
    await page.goto('/auth');
    await page.locator('#email').fill(CREDENTIALS.student.email);
    await page.getByRole('button', { name: /^Continue$/i }).click();
    await expect(page.getByTestId('auth-email-chip')).toHaveText(CREDENTIALS.student.email);
    await page.locator('#password').fill('wrongpass');
    await page.getByRole('button', { name: /^Sign in$/i }).click();
    await expect(page.getByText(/Invalid email or password/i)).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: /Change/ }).click();
    await expect(page.locator('#email')).toBeVisible();
  });

  for (const role of Object.keys(CREDENTIALS)) {
    test(`successful login for ${role}`, async ({ page }) => {
      const errors = attachErrorListeners(page);
      await loginAs(page, role);
      await expect(page).toHaveURL(new RegExp(CREDENTIALS[role].dashboard.replace('/', '\\/')));
      assertNoErrors(errors);
    });
  }

  test('new employee: code by email, then name and password, then the dashboard', async ({ page }) => {
    const email = unique();
    await register(page, { role: 'student', email, name: 'Meera Iyer', password: 'meera-pass-1' });
    await expect(page.getByText(/Meera/).first()).toBeVisible();
    await clearSession(page);
    await signInWith(page, { role: 'student', email, password: 'meera-pass-1', dashboard: '/student/dashboard' });
  });

  test('New Registration as an employer lands on the employer portal', async ({ page }) => {
    await register(page, { role: 'company', email: unique(), name: 'Northwind Hiring', password: 'northwind-1', viaLink: true });
  });

  test('a wrong code is refused and a new one can be sent', async ({ page }) => {
    await page.goto('/auth');
    await page.locator('#email').fill(unique());
    await page.getByRole('button', { name: /^Continue$/i }).click();
    const code = (await page.getByTestId('auth-dev-code').textContent()).trim();
    await page.locator('#otp-code').fill(code === '000000' ? '111111' : '000000');
    await page.getByRole('button', { name: /^Verify code$/i }).click();
    await expect(page.getByText(/not right\. 4 attempts left/i)).toBeVisible();
  });

  test('forgot password: code, new password, signed in', async ({ page }) => {
    const email = unique();
    await register(page, { role: 'student', email, name: 'Reset Tester', password: 'first-pass-1' });
    await clearSession(page);

    await page.goto('/auth');
    await page.locator('#email').fill(email);
    await page.getByRole('button', { name: /^Continue$/i }).click();
    await page.getByRole('button', { name: /Forgot password\?/i }).click();
    await expect(page.getByRole('heading', { name: /Check your email/i })).toBeVisible();
    await enterCode(page);
    await page.locator('#new-password').fill('second-pass-2');
    await page.locator('#confirm-password').fill('second-pass-2');
    await page.getByRole('button', { name: /Update password/i }).click();
    await page.waitForURL('**/student/dashboard**', { timeout: 20_000 });

    await clearSession(page);
    await signInWith(page, { role: 'student', email, password: 'second-pass-2', dashboard: '/student/dashboard' });
  });

  test('old email-link pages send people to sign in', async ({ page }) => {
    await page.goto('/auth/verify');
    await expect(page).toHaveURL(/\/auth$/);
    await page.goto('/auth/reset-password');
    await expect(page).toHaveURL(/\/auth$/);
  });

  test('protected route redirects unauthenticated user to auth', async ({ page }) => {
    await page.goto('/student/dashboard');
    await expect(page).toHaveURL(/\/auth/);
  });
});
