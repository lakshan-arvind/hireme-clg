/** Demo credentials aligned with mockAuth.js */
export const CREDENTIALS = {
  student: { email: 'student@hireme.ai', password: 'student123', dashboard: '/student/dashboard' },
  company: { email: 'company@hireme.ai', password: 'company123', dashboard: '/dashboard/company' },
  academician: { email: 'faculty@hireme.ai', password: 'faculty123', dashboard: '/dashboard/academician' },
  institution: { email: 'admin@institution.edu', password: 'institution123', dashboard: '/institution/dashboard' },
  admin: { email: 'admin@hireme.ai', password: 'DemoAdmin2026!', dashboard: '/admin/dashboard' },
};

const INSTITUTION_FACULTY_SUBROLES = {
  institution: 'Institution Admin',
  academician: 'Faculty Member',
};

/**
 * Login via UI for a given role.
 * Uses Auto-fill when available, otherwise fills credentials manually.
 */
export async function loginAs(page, role) {
  const creds = CREDENTIALS[role];
  if (!creds) throw new Error(`Unknown role: ${role}`);

  if (role === 'institution' || role === 'academician') {
    await page.goto('/auth/login/institution-faculty');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: INSTITUTION_FACULTY_SUBROLES[role] }).click();
  } else {
    await page.goto(`/auth/login/${role}`);
  }

  await page.waitForLoadState('networkidle');

  const autoFill = page.getByRole('button', { name: 'Auto-fill' });
  if (await autoFill.isVisible().catch(() => false)) {
    await autoFill.click();
  } else {
    await page.locator('#email').fill(creds.email);
    await page.locator('#password').fill(creds.password);
  }

  await page.getByRole('button', { name: /Sign In as/i }).click();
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
