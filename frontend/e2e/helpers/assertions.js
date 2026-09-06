import { expect } from '@playwright/test';

/** Attach listeners and fail test if unexpected console/page errors occur */
export function attachErrorListeners(page, errors = []) {
  page.on('pageerror', (err) => errors.push(`PageError: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      // Ignore benign dev/preview warnings
      if (text.includes('Download the React DevTools')) return;
      if (text.includes('favicon')) return;
      errors.push(`ConsoleError: ${text}`);
    }
  });
  return errors;
}

export function assertNoErrors(errors) {
  expect(errors, errors.join('\n')).toEqual([]);
}

/** Verify page loads without crash and has visible main content */
export async function expectPageHealthy(page, headingPattern) {
  await expect(page.locator('body')).toBeVisible();
  if (headingPattern) {
    await expect(page.getByRole('heading', { name: headingPattern }).first()).toBeVisible({ timeout: 15_000 });
  }
}
