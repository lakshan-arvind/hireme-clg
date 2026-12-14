# HireMe — Skill-Based Recruitment Platform

HireMe connects **job seekers (students)** and **employers (companies)** through skill-based
matching: AI resume analysis, proctored skill assessments, AI interview practice, job
recommendations and recruitment management. Scope follows
`HireMe_Functional_Requirements_Document(JOB SEEKER).md`.

There are two portals: **Student / Job Seeker** and **Company / Employer**.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 16 (App Router, TypeScript route layer), React 19, Tailwind CSS 3, Framer Motion |
| **Backend** | Python 3.10+, FastAPI, Pydantic — all business rules, authorization and AI orchestration |
| **Database** | Supabase PostgreSQL (schema + RLS in `supabase/migrations`) |
| **Auth** | Supabase Auth (FastAPI creates/verifies users; tokens verified on every protected request) |
| **File storage** | Supabase Storage, private `resumes` bucket, short-lived signed URLs |
| **Testing** | pytest (backend), Playwright (end-to-end) |

```
hireme-clg/
├── frontend/            Next.js app (src/app = routes, src/components = UI)
├── backend/             FastAPI API (app/routers, app/services, app/db)
└── supabase/migrations  PostgreSQL schema, RLS policies, storage bucket
```

### How the pieces talk

1. The browser calls `/api/v1/*` on the Next.js server, which proxies to FastAPI
   (`next.config.mjs` → `HIREME_API_TARGET`).
2. `POST /auth/register` creates the Supabase Auth user (service role) and its `profiles` row;
   `POST /auth/login` signs in with Supabase Auth and returns the Supabase session.
   Sessions are kept **per browser tab** and refreshed via `POST /auth/refresh`.
3. FastAPI verifies the access token, checks the role/ownership, then reads and writes Postgres
   through PostgREST with the service-role key (`backend/app/db`).
4. Resumes are stored in the private `resumes` bucket under `<user_id>/…`; the API returns
   5-minute signed URLs for preview/download.

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the schema — either paste `supabase/migrations/20261031000000_init.sql` into the SQL editor,
   or with the Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`.
   This creates the tables, RLS policies, the `on_auth_user_created` trigger and the private
   `resumes` bucket.
3. **Auth → URL Configuration**: add `http://localhost:3000/auth/reset-password`
   (and your production URL) to the redirect allow-list for password reset emails.

### 2. Backend

```powershell
cd backend
copy .env.example .env      # fill SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
pip install -r requirements.txt
python main.py
```

API: http://127.0.0.1:8000 — docs at http://127.0.0.1:8000/docs. `GET /health` reports
`"database": "supabase"` when Supabase is configured.

> Without `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` the API falls back to a local JSON store
> (`backend/data_store`) with local JWTs. This is for offline development and the test suite
> only and is refused when `ENVIRONMENT=production`.

### 3. Frontend

```powershell
cd frontend
copy .env.example .env.local   # NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev
```

Open http://127.0.0.1:3000. Or run both from the repo root: `npm start` (Windows).

Only `NEXT_PUBLIC_*` values reach the browser; the service-role key stays in `backend/.env`.

## Accounts and sign-in

There are no demo users. Sign-in is email-first, and every step happens on `/auth`:

1. Choose **Employee login** or **Employer login** and enter your email. To sign up, click **New Registration**.
2. **Returning user:** enter your password. **Forgot password?** emails a 6-digit code. Enter it, then choose a new password.
3. **New address:** a 6-digit code is emailed. Enter it, set your name and password, and you land on your dashboard.

The code is never shown on the page; it is only sent by email.

- **SMTP (default sender):** with `SMTP_*` set (e.g. Gmail with an app password), the API makes the code and emails it itself. The email only ever contains the code.
- **Supabase first, SMTP backup:** Supabase's stock emails contain a *link*, not a code. To have Supabase send first, open **Authentication → Emails → Templates** in Supabase and, in **Confirm signup**, **Magic Link** and **Reset Password**, replace `{{ .ConfirmationURL }}` with `{{ .Token }}`, for example `<h2>Your HireMe code</h2><p>Enter this code on the sign-in page:</p><h1>{{ .Token }}</h1>`. Then set `SUPABASE_EMAIL_TEMPLATES_HAVE_CODE=true`; SMTP becomes the backup whenever Supabase fails or hits its email limit.
- **Shortcut:** put a Supabase personal access token in `backend/.env` as `SUPABASE_ACCESS_TOKEN`, then run `python scripts/supabase_email_setup.py` from `backend/`. It sets all three templates to a link-free code email, the code length to 6, and Supabase's SMTP to your `SMTP_*` account. `--check` only shows what Supabase sends now.
- **Supabase mode without SMTP:** Supabase sends the code (its templates must show `{{ .Token }}`).
- **Local mode** (no Supabase): SMTP only.
- **Neither:** sign-up and reset show "Email sending is not set up on this server yet".

Production also refuses to issue codes with the default `SECRET_KEY`.

Automated tests create their own accounts (`backend/tests/fixture_users.py`). The Playwright suite runs against `backend/tests/e2e_server.py`.

## Deploying (Vercel + Render)

- **API on Render:** use `render.yaml` (Blueprint) with root `backend`, start command `uvicorn main:app --host 0.0.0.0 --port $PORT` and health check `/health`.
- **Frontend on Vercel:** root directory `frontend`.
  - Set `HIREME_API_TARGET` to the Render URL. The `/api/v1` proxy is baked in at build time, so redeploy after changing it.
  - Also set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## Routes

| Path | Who |
|------|-----|
| `/` | Public landing page |
| `/auth`, `/auth/login/{student\|company}` | Sign in (choose Student or Company) |
| `/auth/register/{student\|company}` | Create an account |
| `/auth/reset-password` | Finish a Supabase password-reset email link |
| `/student/*` | Student portal (tab from the URL, e.g. `/student/jobs`) |
| `/dashboard/company` | Company portal |

## Tests

```powershell
# Backend (local JSON mode + an in-memory fake of Supabase PostgREST/Auth/Storage)
cd backend
python -m pytest tests -q

# End-to-end (builds Next.js, starts FastAPI + next start automatically)
cd frontend
npx playwright install chromium   # first time only
npm run test:e2e

# With servers already running
npm run test:smoke
npm run test:recruitment
```

## Database overview

| Table | Purpose |
|-------|---------|
| `profiles` | One row per Supabase Auth user: `role` (`student`/`company`), name, email, profile details |
| `jobs` | Employer postings (`company_id`, `status` Active/Closed/Draft) |
| `applications` | Candidate ↔ job, stage, assessment report, timeline (one submitted application per job) |
| `resumes` | Resume metadata + parsed analysis; file bytes live in Storage |
| `skill_analysis_sessions` | Skill assessment journeys |
| `mock_interviews` | AI interview practice sessions and reports |
| `notifications` | In-app notifications |

Ownership, filter and sort fields are real indexed columns; evolving detail (reports,
transcripts, parsed resume data) is kept in a `data jsonb` column. RLS lets users read only
their own rows (employers also see applications to their own jobs); all writes go through the API.

## Production notes

- Set `ENVIRONMENT=production`, use HTTPS, and keep `SUPABASE_SERVICE_ROLE_KEY` server-side only.
- Deploy Next.js (e.g. Vercel) with `HIREME_API_TARGET` pointing at the deployed API, or set
  `NEXT_PUBLIC_API_BASE_URL` to the API URL and add the site to the API's `CORS_ORIGINS`.
- AI features use an OpenAI-compatible provider when `OPENAI_API_KEY` is set and fall back to
  rule-based logic otherwise. AI output is advisory; hiring decisions stay with employers.
