/** Test accounts created by the e2e backend (backend/tests/fixture_users.py). The app has no demo users. */
export const CREDENTIALS = {
  student: { role: 'student', email: 'student@hireme.ai', password: 'student123', dashboard: '/student/dashboard' },
  company: { role: 'company', email: 'company@hireme.ai', password: 'company123', dashboard: '/dashboard/company' },
};

/** Email-first sign-in: portal + email -> Continue -> password -> Sign in. */
export async function signInWith(page, { role = 'student', email, password, dashboard }) {
  await page.goto('/auth');
  await page.getByTestId(`sign-in-role-${role}`).click();
  await page.locator('#email').fill(email);
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: /^Sign in$/i }).click();
  if (dashboard) await page.waitForURL(`**${dashboard}**`, { timeout: 20_000 });
}

/** Login via the UI as one of the test accounts. */
export async function loginAs(page, role) {
  const creds = CREDENTIALS[role];
  if (!creds) throw new Error(`Unknown role: ${role}`);
  await signInWith(page, creds);
}

/** Clear auth/session storage between tests */
export async function clearSession(page) {
  await page.context().clearCookies();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}
