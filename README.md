# HireMe — AI Employability & Career Matching Platform

HireMe is a full-stack prototype for academia–industry collaboration, skill assessment, opportunity matching, recruitment, and institutional analytics.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite 6, React Router 7, Tailwind CSS 3, Framer Motion, Lucide Icons |
| **State / Auth** | React Context (`AuthContext`), localStorage session persistence |
| **Data (prototype)** | Mock services + localStorage (no live backend connection required) |
| **Backend (optional)** | Python 3, FastAPI, Uvicorn, SQLAlchemy-ready structure |
| **Testing** | Playwright E2E (`@playwright/test`) |
| **Build** | Vite production build → static assets in `frontend/dist/` |

## Project Structure

```
hireme-phase1/
├── frontend/          # React SPA (main application)
│   ├── src/
│   ├── e2e/           # Playwright end-to-end tests
│   └── dist/          # Production build output
└── backend/           # FastAPI API (optional, not wired to frontend yet)
```

## Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.10+ (only if running the backend)

## How to Run the Website

You need **two terminals** — backend first, then frontend.

### Step 1 — Backend (FastAPI)

```powershell
cd backend
pip install -r requirements.txt
python main.py
```

Backend runs at **http://127.0.0.1:8000**  
API docs: **http://127.0.0.1:8000/docs**

### Step 2 — Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open: **http://127.0.0.1:3000**

### Step 3 — Test Resume Upload

1. Sign in as **Student** (`student@hireme.ai` / `student123`)
2. Go to **Resume** → **Upload PDF**
3. Select a PDF or DOCX resume
4. The file is sent to the backend, parsed by AI, and shown in the PDF preview iframe
5. ATS score, skills, and sections update automatically

> The Vite dev server proxies `/api/v1` to the backend automatically.

### Production build

```powershell
# Terminal 1 — backend
cd backend
python main.py

# Terminal 2 — frontend
cd frontend
npm run build
npm run preview
```

Open: **http://127.0.0.1:3000**

## Running Tests

### Backend tests (10 tests — resume upload, parsing, API)

```powershell
cd backend
pip install -r requirements.txt
python -m pytest tests/ -v
```

### Frontend smoke tests

```powershell
# With preview server running on port 3000
cd frontend
npm run test:smoke
```

### Frontend E2E (Playwright)

```powershell
cd frontend
npx playwright install chromium
npm run test:e2e
```

## Demo Login Credentials

| Role | Email | Password | Dashboard |
|------|-------|----------|-----------|
| Student | `student@hireme.ai` | `student123` | `/student/dashboard` |
| Company | `company@hireme.ai` | `company123` | `/dashboard/company` |
| Academician | `faculty@hireme.ai` | `faculty123` | `/dashboard/academician` |
| Institution | `admin@institution.edu` | `institution123` | `/institution/dashboard` |
| Admin | `admin@hireme.ai` | `DemoAdmin2026!` | `/admin/dashboard` |

## Environment Configuration

Copy the example file and adjust as needed:

```powershell
cd frontend
copy .env.example .env
```

Key variables:

- `VITE_API_BASE_URL` — backend API URL
- `VITE_ENABLE_MOCK_DATA` — `true` for prototype mode
- `VITE_MAX_RESUME_SIZE_MB` — upload size limit

## Running Tests

### Quick smoke test (no browser required)

Start preview in one terminal, then run smoke checks in another:

```powershell
# Terminal 1
cd frontend
npm run build
npm run preview

# Terminal 2
cd frontend
npm run test:smoke
```

### Full E2E tests (Playwright)

Playwright MCP was not available in the Cursor agent environment, so E2E tests use the local `@playwright/test` runner. Run on your machine:

```powershell
cd frontend
npx playwright install chromium   # first time only
npm run test:e2e
```

Other commands:

```powershell
npm run test:e2e:ui      # Interactive UI mode
npm run test:e2e:headed  # Visible browser
npm run test:e2e:report  # View HTML report
```

See `frontend/TEST_CASES.md` for the full test inventory (88 E2E cases).

## Production Deployment Notes

1. Run `npm run build` in `frontend/`
2. Serve `frontend/dist/` with any static host (Nginx, Vercel, Netlify, S3+CloudFront)
3. Configure environment variables at build time (`VITE_*`)
4. Connect backend API and set `VITE_ENABLE_MOCK_DATA=false`
5. Never commit `.env` files with real secrets

## Known Limitations

- Resume AI parsing uses rule-based text extraction (pypdf/python-docx), not a live LLM — connect `OPENAI_API_KEY` later for GPT-powered parsing
- Most other features still use frontend mock data + localStorage
- MongoDB is configured but not required for resume upload
