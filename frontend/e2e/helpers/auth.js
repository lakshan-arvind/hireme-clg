/** Demo credentials aligned with mockAuth.js */
export const CREDENTIALS = {
  student: { email: 'student@hireme.ai', password: 'student123', dashboard: '/student/dashboard' },
  company: { email: 'company@hireme.ai', password: 'company123', dashboard: '/dashboard/company' },
  academician: { email: 'faculty@hireme.ai', password: 'faculty123', dashboard: '/dashboard/academician' },
  institution: { email: 'admin@institution.edu', password: 'institution123', dashboard: '/institution/dashboard' },
  admin: { email: 'admin@hireme.ai', password: 'DemoAdmin2026!', dashboard: '/admin/dashboard' },
};

/**
 * Login via UI for a given role.
 * Uses Auto-fill when available, otherwise fills credentials manually.
 */
export async function loginAs(page, role) {
  const creds = CREDENTIALS[role];
  if (!creds) throw new Error(`Unknown role: ${role}`);

  await page.goto(`/auth?role=${role}`);
  await page.waitForLoadState('networkidle');

  await page.locator('#sign-in-role').selectOption(role);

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
