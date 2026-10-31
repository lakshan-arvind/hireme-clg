/**
 * smoke-test.mjs — Lightweight HTTP smoke checks for the Next.js production build.
 * Run after `npm run build && npm run start` (or point SMOKE_BASE_URL at your deployed site).
 */

const BASE = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3000';
const BACKEND_BASE = process.env.SMOKE_BACKEND_URL || 'http://127.0.0.1:8000';

const PAGES = [
  '/',
  '/auth',
  '/auth?role=student',
  '/auth/login/company',
  '/auth/register/student',
  '/auth/register/company',
  '/auth/reset-password',
  '/student/dashboard',
  '/student/jobs',
  '/dashboard/company',
];
// The institution, faculty and admin portals were removed.
const REMOVED = ['/institution/dashboard', '/admin/dashboard', '/dashboard/academician'];

async function checkPage(path) {
  const res = await fetch(`${BASE}${path}`, { redirect: 'follow' });
  const html = await res.text();
  return { ok: res.ok && html.includes('HireMe') && html.includes('/_next/static/'), status: res.status, html };
}

async function main() {
  console.log(`\nHireMe smoke test → ${BASE}\n`);
  let failed = 0;
  let firstHtml = '';

  for (const path of PAGES) {
    try {
      const { ok, status, html } = await checkPage(path);
      if (!firstHtml) firstHtml = html;
      console.log(`[${ok ? 'PASS' : 'FAIL'}] ${path} → ${status}`);
      if (!ok) failed++;
    } catch (err) {
      failed++;
      console.log(`[FAIL] ${path} → ${err.message}`);
    }
  }

  for (const path of REMOVED) {
    const res = await fetch(`${BASE}${path}`);
    const ok = res.status === 404;
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${path} → ${res.status} (expected 404)`);
    if (!ok) failed++;
  }

  try {
    const chunk = firstHtml.match(/src="(\/_next\/static\/[^"]+\.js)"/)?.[1];
    if (!chunk) throw new Error('No Next.js script chunk found on /');
    const assetRes = await fetch(`${BASE}${chunk}`);
    if (!assetRes.ok) throw new Error(`Chunk ${chunk} returned ${assetRes.status}`);
    console.log(`[PASS] Script chunk ${chunk}`);
  } catch (err) {
    failed++;
    console.log(`[FAIL] Asset check → ${err.message}`);
  }

  console.log(`\n${failed === 0 ? 'All smoke checks passed.' : `${failed} check(s) failed.`}`);

  try {
    const health = await fetch(`${BACKEND_BASE}/health`);
    const body = await health.json();
    console.log(`[PASS] Backend API health check (database: ${body.database})`);
  } catch {
    console.log('[WARN] Backend API not reachable. Run: cd backend && python main.py');
  }
  console.log('');
  process.exit(failed ? 1 : 0);
}

main();
