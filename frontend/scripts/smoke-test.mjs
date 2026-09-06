/**
 * smoke-test.mjs — Lightweight HTTP smoke checks for production build.
 * Run after `npm run preview` (or point SMOKE_BASE_URL at your deployed site).
 */

const BASE = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3000';

const PUBLIC_ROUTES = ['/', '/auth', '/auth/login/student', '/auth/login/admin'];
const SPA_ROUTES = [
  '/student/dashboard',
  '/dashboard/company',
  '/dashboard/academician',
  '/institution/dashboard',
  '/admin/dashboard',
];

async function checkRoute(path) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, { redirect: 'follow' });
  const html = await res.text();
  const ok = res.ok && html.includes('HireMe') && html.includes('id="root"');
  return { path, status: res.status, ok, finalUrl: res.url };
}

const BACKEND_BASE = process.env.SMOKE_BACKEND_URL || 'http://127.0.0.1:8000';

async function checkBackend() {
  try {
    const res = await fetch(`${BACKEND_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

async function main() {
  console.log(`\nHireMe smoke test → ${BASE}\n`);
  let failed = 0;

  for (const path of [...PUBLIC_ROUTES, ...SPA_ROUTES]) {
    try {
      const result = await checkRoute(path);
      const mark = result.ok ? 'PASS' : 'FAIL';
      console.log(`[${mark}] ${path} → ${result.status} ${result.finalUrl}`);
      if (!result.ok) failed++;
    } catch (err) {
      failed++;
      console.log(`[FAIL] ${path} → ${err.message}`);
    }
  }

  // Verify main JS bundle referenced in index
  try {
    const index = await (await fetch(BASE)).text();
    const assetMatch = index.match(/src="(\/assets\/index-[^"]+\.js)"/);
    if (!assetMatch) throw new Error('Main JS bundle not found in index.html');
    const assetRes = await fetch(`${BASE}${assetMatch[1]}`);
    if (!assetRes.ok) throw new Error(`Bundle ${assetMatch[1]} returned ${assetRes.status}`);
    console.log(`[PASS] JS bundle ${assetMatch[1]}`);
  } catch (err) {
    failed++;
    console.log(`[FAIL] Asset check → ${err.message}`);
  }

  console.log(`\n${failed === 0 ? 'All smoke checks passed.' : `${failed} check(s) failed.`}`);

  const backendOk = await checkBackend();
  console.log(backendOk
    ? '[PASS] Backend API health check'
    : '[WARN] Backend API not reachable (start backend for resume upload)');
  if (!backendOk) {
    console.log('       Run: cd backend && python main.py');
  }
  console.log('');
  process.exit(failed ? 1 : 0);
}

main();
