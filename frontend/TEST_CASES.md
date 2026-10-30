# HireMe Test Cases

## Automated Test Suites

| Suite | Command | What it verifies |
|-------|---------|------------------|
| **HTTP Smoke** | `npm run test:smoke` | Production build serves all key SPA routes + JS bundle |
| **Playwright E2E** | `npm run test:e2e` | Full browser tests across all roles and features |

> **Note:** Playwright MCP was not available in the Cursor session. E2E tests use the local `@playwright/test` runner. Run them on your machine after starting preview or let Playwright auto-start it.

---

## E2E Test Inventory (88 tests)

### Landing (`e2e/landing.spec.js`)
| # | Test Case | Expected Result |
|---|-----------|-----------------|
| 1 | Home page loads | HireMe branding visible, no JS errors |
| 2 | CTA navigates to auth | URL becomes `/auth` |
| 3 | Theme toggle | HTML class changes on toggle |

### Authentication (`e2e/auth.spec.js`)
| # | Test Case | Expected Result |
|---|-----------|-----------------|
| 4 | Role selection page | All 5 primary roles visible |
| 5 | Invalid credentials | Error message shown |
| 6 | Empty form validation | Email/password required errors |
| 7–11 | Login per role | student, company, academician, institution, admin redirect to dashboard |
| 12 | Protected route guard | `/student/dashboard` redirects to `/auth` when logged out |

### RBAC (`e2e/rbac.spec.js`)
| # | Test Case | Expected Result |
|---|-----------|-----------------|
| 13 | Student → admin URL | Redirected to `/student/dashboard` |
| 14 | Company → institution URL | Redirected to `/dashboard/company` |
| 15 | Institution → student URL | Redirected to `/institution/dashboard` |
| 16 | Admin → company URL | Redirected to `/admin/dashboard` |
| 17 | All roles land on correct dashboard | Each role reaches its own home |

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

### Academician Portal (`e2e/academician-portal.spec.js`) — 10 tests
Dashboard, Notifications, Faculty Profile, Faculty Opportunities, Research & Consultancy, Industry Collaboration, Faculty Mentorship, Guest Lectures, Training & FDP

### Institution Portal (`e2e/institution-portal.spec.js`) — 14 tests
All institution sidebar routes including notifications

### Admin Portal (`e2e/admin-portal.spec.js`) — 17 tests
All admin routes + external integration status panel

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

Verifies HTTP 200 + HireMe shell for:
- `/`, `/auth`, `/auth/login/student`, `/auth/login/admin`
- `/student/dashboard`, `/dashboard/company`, `/dashboard/academician`
- `/institution/dashboard`, `/admin/dashboard`
- Main JS bundle loads

---

## Demo Credentials (for manual + E2E)

| Role | Email | Password |
|------|-------|----------|
| Student | student@hireme.ai | student123 |
| Company | company@hireme.ai | company123 |
| Academician | faculty@hireme.ai | faculty123 |
| Institution | admin@institution.edu | institution123 |
| Admin | admin@hireme.ai | DemoAdmin2026! |
