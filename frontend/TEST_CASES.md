# HireMe Test Cases

## Automated Test Suites

| Suite | Command | What it verifies |
|-------|---------|------------------|
| **HTTP Smoke** | `npm run test:smoke` | Next.js build serves every portal route, removed portals return 404 |
| **Playwright E2E** | `npm run test:e2e` | Full browser tests for the Student and Company portals |

> `npm run test:e2e` builds the Next.js app, then Playwright starts FastAPI (port 8000) and `next start` (port 3000).

---

## E2E Test Inventory (79 tests)

### Landing (`e2e/landing.spec.js`)
| # | Test Case | Expected Result |
|---|-----------|-----------------|
| 1 | Home page loads | HireMe branding visible, no JS errors |
| 2 | CTA navigates to auth | URL becomes `/auth` |
| 3 | Theme toggle | HTML class changes on toggle |

### Authentication (`e2e/auth.spec.js`)
| # | Test Case | Expected Result |
|---|-----------|-----------------|
| 4 | Sign-in page | Only the Student and Company portals are offered |
| 5 | Removed portal URLs | `/auth/login/{institution,academician,admin}` fall back to `/auth` |
| 6 | Invalid credentials | Error message shown |
| 7 | Empty form validation | Email/password required errors |
| 8–9 | Login per role | student, company redirect to their dashboard |
| 10 | Protected route guard | `/student/dashboard` redirects to `/auth` when logged out |

### RBAC (`e2e/rbac.spec.js`)
| # | Test Case | Expected Result |
|---|-----------|-----------------|
| 11 | Student → company portal URL | Redirected to `/student/dashboard` |
| 12 | Company → student portal URL | Redirected to `/dashboard/company` |
| 13 | Removed portals | `/admin/*`, `/institution/*`, `/dashboard/academician` return 404 |
| 14 | Both roles land on correct dashboard | Each role reaches its own home |

### Student Portal (`e2e/student-portal.spec.js`) — 24 tests
| Route | Feature Verified |
|-------|------------------|
| `/student/dashboard` | Dashboard home |
| `/student/search` | Global search |
| `/student/activity` | Activity timeline |
| `/student/notifications` | Notifications |
| `/student/profile` | Profile |
| `/student/resume` | Resume & ATS |
| `/student/portfolio` | Digital portfolio |
| `/student/documents` | Secure document center |
| `/student/skill-assessment` | Skill assessment |
| `/student/skill-profile` | Skill profile |
| `/student/skill-gaps` | Skill gaps |
| `/student/career-engine` | AI career engine |
| `/student/career-goals` | Career goals |
| `/student/learning` | Personalized learning |
| `/student/jobs` | Jobs & matching |
| `/student/internships` | Internships |
| `/student/apprenticeships` | Apprenticeships |
| `/student/industry-projects` | Industry projects |
| `/student/training` | Training & workshops |
| `/student/mentorship` | Mentorship |
| `/student/ai-interview` | AI interview |
| `/student/applications` | Applications |
| Search input | Debounced search accepts input |
| Document center | Owner access banner visible |

### Company Portal (`e2e/company-portal.spec.js`) — 11 tests
Dashboard, Notifications, Company Profile, Opportunity Management, Candidate Search, AI Match Engine, Recruitment Pipeline, Interviews, Placements, Industry Analytics

### Company → Student → AI assessment (`e2e/job-workflow.spec.js`) — 7 tests
Company posts a job and an internship, student applies with a resume, completes the proctored assessment and AI interview, reports and PDFs for both sides.

### Proctored Skill Analysis Studio (`e2e/skill-assessment-proctoring.spec.js`)
Backend mocked; camera, mic and screen replaced with synthetic streams; phone model replaced via `window.__hiremeProctorDetector`.

| # | Test Case | Expected Result |
|---|-----------|-----------------|
| P01 | Enter the studio | Full screen is requested |
| P02 | Resume verified | AI notice "test is about to begin", permission buttons shown, Begin disabled, no questions visible |
| P03 | Grant camera+mic, then screen | Begin enabled only after both; quiz starts with proctoring HUD |
| P04 | Camera/mic denied | Error shown, test stays locked |
| P05 | Screen share declined / window-or-tab shared | Rejected with "share your entire screen" |
| P06 | Tab switch during test | Test terminated, "You have violated the test rules.", all devices released |
| P07 | Leave browser window during test | Test terminated |
| P08 | Phone on camera | "Mobile phone detected" alert; 3rd detection terminates |
| P09 | Phone alert dismissed | Test continues, HUD shows warning count |
| P10 | Screen sharing stopped mid-test | Test terminated |
| P11 | Tab switch before test begins | Not a violation |
| P12 | Finish the test | Report shown, camera/mic/screen released |
| P13 | Terminated screen | "Back to dashboard" returns to `/student/dashboard` |

---

## HTTP Smoke Routes (`scripts/smoke-test.mjs`)

Verifies HTTP 200 + HireMe page for:
- `/`, `/auth`, `/auth/login/company`, `/auth/register/{student,company}`, `/auth/reset-password`
- `/student/dashboard`, `/student/jobs`, `/dashboard/company`
- `/institution/dashboard`, `/admin/dashboard`, `/dashboard/academician` return 404
- A Next.js script chunk loads

---

## Demo Credentials (for manual + E2E)

| Role | Email | Password |
|------|-------|----------|
| Student | student@hireme.ai | student123 |
| Company | company@hireme.ai | company123 |
