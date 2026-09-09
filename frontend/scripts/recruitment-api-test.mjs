/**
 * recruitment-api-test.mjs — End-to-end API tests for recruitment flow.
 * Requires backend at http://127.0.0.1:8000
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API = process.env.API_BASE_URL || 'http://127.0.0.1:8000/api/v1';
const FIXTURE = path.join(__dirname, '../../backend/tests/fixtures/sample_resume.docx');

let passed = 0;
let failed = 0;

function assert(condition, name, detail = '') {
  if (condition) {
    console.log(`  ✓ ${name}`);
    passed++;
  } else {
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`);
    failed++;
  }
}

async function login(role, email, password) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, email, password }),
  });
  if (!res.ok) throw new Error(`Login failed for ${role}: ${res.status}`);
  return (await res.json()).access_token;
}

async function api(method, pathSuffix, token, body) {
  const res = await fetch(`${API}${pathSuffix}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* */ }
  return { ok: res.ok, status: res.status, json, text };
}

async function main() {
  console.log('\n=== HireMe Recruitment API Tests ===\n');

  try {
    const health = await fetch('http://127.0.0.1:8000/health');
    assert(health.ok, 'Backend health check');
  } catch (e) {
    assert(false, 'Backend health check', e.message);
    console.log('\nStart backend: cd backend && python -m uvicorn main:app --port 8000\n');
    process.exit(1);
  }

  let companyToken, studentToken, instToken;
  try {
    companyToken = await login('company', 'company@hireme.ai', 'company123');
    studentToken = await login('student', 'student@hireme.ai', 'student123');
    instToken = await login('institution', 'admin@institution.edu', 'institution123');
    assert(true, 'Login all roles (company, student, institution)');
  } catch (e) {
    assert(false, 'Login all roles', e.message);
    process.exit(1);
  }

  const jobTitle = `API Test Job ${Date.now()}`;
  const postJob = await api('POST', '/opportunities/jobs', companyToken, {
    title: jobTitle,
    description: 'Automated test job posting',
    required_skills: ['Python', 'FastAPI', 'React'],
    location: 'Bangalore',
    salary: '10 LPA',
    opportunity_type: 'job',
    classification: 'Entry-level job',
  });
  assert(postJob.ok && postJob.json?.job_id, 'TC1: Industry posts job');
  const jobId = postJob.json.job_id;

  const listJobs = await api('GET', '/opportunities/jobs', studentToken);
  const foundJob = listJobs.json?.opportunities?.some((j) => j.title === jobTitle);
  assert(listJobs.ok && foundJob, 'TC2: Student searches and finds company job');

  const startApp = await api('POST', '/applications/start', studentToken, {
    opportunity_id: jobId,
    name: 'Rahul Sharma',
    email: 'student@hireme.ai',
    college: 'IIT Bombay',
    degree: 'B.Tech CS',
    cgpa: '8.7',
    technical_skills: ['Python', 'FastAPI', 'React', 'Machine Learning'],
    soft_skills: ['Communication'],
  });
  assert(startApp.ok && startApp.json?.application_id, 'TC3: Student starts application with profile');
  const appId = startApp.json.application_id;

  assert(fs.existsSync(FIXTURE), 'Resume fixture exists');
  const fd = new FormData();
  fd.append('file', new Blob([fs.readFileSync(FIXTURE)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), 'resume.docx');
  const upRes = await fetch(`${API}/applications/${appId}/upload-resume`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: fd,
  });
  assert(upRes.ok, 'TC4: Student uploads resume');

  const analyze = await api('POST', `/applications/${appId}/analyze`, studentToken);
  assert(analyze.ok && analyze.json?.match_percentage >= 0, 'TC5: AI analyzes resume vs job description');

  const gen = await api('POST', `/applications/${appId}/assessment/generate`, studentToken);
  assert(gen.ok && gen.json?.mcq?.length > 0, 'TC6: AI generates MCQ/coding/interview assessment');

  const assessment = gen.json;
  const submit = await api('POST', `/applications/${appId}/assessment/submit`, studentToken, {
    mcq: Object.fromEntries(assessment.mcq.map((q) => [q.id, q.correct_index])),
    coding: Object.fromEntries(assessment.coding.map((q) => [q.id, 'def solve():\n    return 42\n'])),
    interview: Object.fromEntries(assessment.interview.map((q) => [q.id, 'I have extensive Python and React project experience building ML systems with FastAPI.'])),
  });
  assert(submit.ok && submit.json?.overall_score >= 65, 'TC7: Assessment scored — performance report generated');
  assert(submit.json?.eligible === true, 'TC7b: Student meets eligibility threshold (>=65%)');

  const finalize = await api('POST', `/applications/${appId}/finalize`, studentToken);
  assert(finalize.ok && finalize.json?.status === 'submitted', 'TC8: Eligible student applies to company');

  const companyNotifs = await api('GET', '/notifications', companyToken);
  assert(companyNotifs.ok && companyNotifs.json?.unread_count >= 1, 'TC9: Industry receives eligible candidate notification');

  const instRegistry = await api('GET', '/institutions/registry');
  assert(instRegistry.ok && instRegistry.json?.institutions?.length >= 1, 'TC9b: Student signup can list registered institutions');

  const instOpps = await api('GET', '/institutions/opportunities', instToken);
  assert(instOpps.ok && instOpps.json?.opportunities?.length >= 1, 'TC10: Institution views job openings');

  const instApps = await api('GET', '/institutions/applications', instToken);
  const hasStudent = instApps.json?.applications?.some((a) => a.student_name === 'Rahul Sharma');
  assert(instApps.ok && hasStudent, 'TC11: Institution tracks student applications and status');

  const instNotifs = await api('GET', '/notifications', instToken);
  assert(instNotifs.ok && instNotifs.json?.unread_count >= 1, 'TC12: Institution receives application notification');

  const companyApps = await api('GET', '/applications/company', companyToken);
  assert(companyApps.ok && companyApps.json?.applications?.some((a) => a.id === appId), 'TC13: Company views candidates in recruitment pipeline');

  console.log(`\n=== Results: ${passed} passed, ${failed} failed ===\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
