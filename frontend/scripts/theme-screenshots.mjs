/**
 * Capture screenshots of key pages in light and dark themes for visual review.
 * Usage: node scripts/theme-screenshots.mjs <outDir> [page-name-filter]
 * Requires the frontend (port 3000) and backend (port 8000) to be running.
 */
import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const outDir = process.argv[2] || 'theme-shots';
const filter = process.argv[3] || '';
fs.mkdirSync(outDir, { recursive: true });

const PUBLIC_PAGES = [
  ['landing', '/'],
  ['auth', '/auth?role=student'],
];

const ROLE_PAGES = {
  student: {
    email: 'student@hireme.ai',
    password: 'student123',
    pages: [
      'dashboard', 'search', 'notifications', 'profile', 'resume', 'portfolio', 'skill-assessment',
      'skill-profile', 'career-engine', 'jobs', 'internships', 'training', 'mentorship', 'ai-interview', 'applications',
    ].map((id) => [`student-${id}`, `/student/${id}`]),
  },
  company: { email: 'company@hireme.ai', password: 'company123', pages: [['company', '/dashboard/company']] },
  academician: { email: 'faculty@hireme.ai', password: 'faculty123', pages: [['academician', '/dashboard/academician']] },
  institution: { email: 'admin@institution.edu', password: 'institution123', pages: [['institution', '/institution/dashboard']] },
  admin: { email: 'admin@hireme.ai', password: 'DemoAdmin2026!', pages: [['admin', '/admin/dashboard']] },
};

async function setTheme(page, theme) {
  await page.evaluate((t) => {
    try { localStorage.setItem('hireme-theme', t); } catch { /* ignore */ }
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(t);
  }, theme);
  await page.waitForTimeout(400);
}

async function shoot(page, name, url, fullPage = true) {
  await page.goto(BASE + url, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(1200);
  if (fullPage) {
    // Scroll through so scroll-triggered animations reveal their content.
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += 500) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
  }
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme);
    const file = path.join(outDir, `${name}-${theme}.png`);
    await page.screenshot({ path: file, fullPage }).catch((e) => console.error(name, e.message));
    console.log('saved', file);
  }
}

async function login(page, role, creds) {
  const res = await page.request.post('http://127.0.0.1:8000/api/v1/auth/login', {
    data: { email: creds.email, password: creds.password, role },
  });
  if (!res.ok()) throw new Error(`login ${role} failed: ${res.status()}`);
  const data = await res.json();
  await page.goto(BASE + '/');
  await page.evaluate(({ token, user }) => {
    localStorage.setItem('hireme_auth_token', token);
    localStorage.setItem('hireme_auth_user', JSON.stringify(user));
  }, { token: data.access_token, user: data.user });
  return data;
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

for (const [name, url] of PUBLIC_PAGES) {
  if (!name.includes(filter)) continue;
  await shoot(page, name, url);
}

for (const [role, cfg] of Object.entries(ROLE_PAGES)) {
  const pages = cfg.pages.filter(([n]) => n.includes(filter));
  if (!pages.length) continue;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  try {
    await login(p, role, cfg);
    for (const [name, url] of pages) await shoot(p, name, url, false);
  } catch (e) {
    console.error(role, e.message);
  }
  await ctx.close();
}

await browser.close();
