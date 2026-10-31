/** Demo accounts seeded by the backend in development (backend/app/seed.py). */
export const CREDENTIALS = {
  student: { email: 'student@hireme.ai', password: 'student123', dashboard: '/student/dashboard' },
  company: { email: 'company@hireme.ai', password: 'company123', dashboard: '/dashboard/company' },
};

/** Pick the Student or Company portal on the sign-in page. */
export async function chooseSignInRole(page, role) {
  await page.getByTestId(`sign-in-role-${role}`).click();
}

/**
 * Login via UI for a given role.
 * Uses Auto-fill when available, otherwise fills credentials manually.
 */
export async function loginAs(page, role) {
  const creds = CREDENTIALS[role];
  if (!creds) throw new Error(`Unknown role: ${role}`);

  await page.goto(`/auth?role=${role}`);
  await page.waitForLoadState('networkidle');
  await chooseSignInRole(page, role);

  const autoFill = page.getByRole('button', { name: 'Auto-fill' });
  if (await autoFill.isVisible().catch(() => false)) {
    await autoFill.click();
  } else {
    await page.locator('#email').fill(creds.email);
    await page.locator('#password').fill(creds.password);
  }

  await page.getByRole('button', { name: /^Sign in$/i }).click();
  await page.waitForURL(`**${creds.dashboard}**`, { timeout: 20_000 });
}

/** Clear auth/session storage between tests */
export async function clearSession(page) {
  await page.context().clearCookies();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}
