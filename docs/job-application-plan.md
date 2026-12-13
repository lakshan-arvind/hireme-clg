# Job application assessment: implementation plan (J1–J5)

Status (2026-12-13): **J1–J5 implemented and tested** (backend `tests/test_job_application.py`,
browser `e2e/company-postings.spec.js`, `e2e/job-workflow.spec.js`). Also in this round: employers can create, edit,
close/re-open and delete postings (applicants are notified); the company portal lost "Interviews & Scheduling"
and "Placements & Offers"; the Recruitment Pipeline and Hiring Analytics were rebuilt around the new stages.
Items not done yet are listed in `docs/leftover_features.md`.

Where the code is:

| Phase | Code |
|---|---|
| J1 | `backend/app/agents/jd_agent.py`, `POST /opportunities/jobs/extract-jd`, `frontend/.../company/PostingEditor.jsx` |
| J2 | `backend/app/agents/job_match_agent.py`, `POST /applications/{id}/analyze`, `POST /applications/{id}/missing-skills`, `frontend/.../student/JobMatchReview.jsx` |
| J3 | `job_match_agent.plan_focus`, `skill_journey_service.build_job_assessment` / `weighted_by_side` |
| J4 | `coverage.build_job`, `skill_journey_service.next_job_interview_turn`, `POST /applications/{id}/assessment/interview/audio` |
| J5 | `backend/app/services/job_pipeline.py`, `GET /applications/company/insights`, `RecruitmentPipelineKanban.jsx`, `IndustryAnalytics.jsx`, `CandidateEvidence.jsx` |

The job application uses the same rounds and the same malpractice detection as the Skill Analyser
(quiz, coding, interview; camera, phone, face, look-away, tab and screen rules; P3 warnings).
What makes it different: the Skill Analyser trains the candidate; the job application **qualifies them
for one posted role**:

- It reads the job description as structured JSON.
- It checks how well the resume matches, and how deep the resume's evidence is.
- It asks 60% of its questions about the job description and 40% about the resume.
- It tells the company everything that happened, with evidence.

| Phase | What it delivers |
|---|---|
| **J1** Job description intake | Employer pastes any job description; the agent extracts JSON (the agreed format); the employer reviews it in structured fields; plus an optional "specific hiring need" field |
| **J2** Resume vs job match | Evidence level per resume skill (listed / used / built / proven); exact, related and missing requirements; the low-match flow (forgot vs. didn't know, reminders, Skill Analyser practice, courses) |
| **J3** Quiz and coding, 60/40 | Questions chosen 60% from the job description and 40% from the resume; difficulty set by how deep the resume claim is; missing skills tested at entry level |
| **J4** Job interview | The P1 interviewer (reads the reply, follows up) with job requirements as 60% of the turns and resume claim checks as 40%; spoken answers transcribed (P2) |
| **J5** Company transparency, pipeline, AI suggestions | Full activity record per candidate with evidence; pipeline stages that move automatically; notifications and AI suggestions on how many applicants match |

Each phase gets a reset tag before it starts, as before.

---

## J1 — Job description intake

### Posting a job (company portal, `OpportunityManagement.jsx`)

1. **Paste the job description:** a large box where the employer pastes the job description in any form.
   Then they click **Extract with AI**.
2. The agent returns JSON in the agreed format:
   `job_title`, `employment_type`, `experience_required{minimum_years,maximum_years,relevant_experience}`,
   `salary{currency,minimum_lpa,maximum_lpa}`, `location[]`, `job_summary`, `responsibilities[]`,
   `technical_requirements{<category>: [skills]}`,
   `qualifications{minimum_education,preferred_education[],specializations[]}`,
   `experience_requirements[]`, `preferred_qualifications[]`, `candidate_expectations[]`.
3. The JSON fills **structured fields** the employer can check and edit before posting:
   - text inputs for title, type and summary;
   - number inputs for experience and salary;
   - chips for locations and skills, with one row of chips per technical category (add, rename or
     remove a category);
   - lists for responsibilities, experience requirements, preferred qualifications and expectations;
   - education fields.

   An employer can also skip pasting and fill the fields directly.
4. **Specific hiring need (optional):** free text for what this hire must have beyond the job
   description, e.g. "must have shipped a RAG system to production", "immediate joiner", "strong on
   LangGraph agents".
   - It is used as the top interview focus and in the AI suggestions.
   - It is never shown to candidates.
5. **The extracted JSON is saved with the job** (`jd`), so each application doesn't read the description again.
   - `required_skills` and `skill_requirements` are filled from it, so existing screens keep working.
   - Older jobs without `jd` get it extracted once, the first time someone applies.

### Accuracy rules for the extraction

- Every skill and requirement in the JSON must appear in the pasted text, either as written or as a
  known synonym (e.g. "RAG" and "Retrieval-Augmented Generation"). Anything the model invents is dropped.
- `technical_requirements` are **must-haves**. `preferred_qualifications` are **nice to have**.
- Lists written as "such as FAISS, Pinecone, or ChromaDB" or "LangChain, LangGraph, or LlamaIndex"
  are marked **any-of**: one of them is enough.
- One LLM call per posting. If the LLM is down, a rule-based parser reads the headings and bullets, and
  the employer completes the rest.

### Tests

- The sample AI Engineer job description gives the sample JSON.
- Invented skills are dropped.
- The any-of groups are found.
- A job posted without pasting works.
- An old job gets `jd` on first apply.

---

## J2 — Resume vs job match

### Evidence level for each resume skill (scenario 1)

| Level | Meaning | Example |
|---|---|---|
| **Listed** | Only in a skills list | "Skills: FastAPI" |
| **Used** | Named in a project or job, without detail | "Worked with FastAPI" |
| **Built** | Says what they built with it | "Developed the backend using FastAPI" |
| **Proven** | Built, plus a result, scale or ownership | "Built FastAPI backend serving 50k requests/day; led the team of 3" |

- Rules decide the level: what kind of resume section the skill is in, action verbs (built,
  developed, designed, deployed, led), and numbers or results nearby.
- The LLM is asked only about lines the rules can't settle, in one call.

### The match for each job requirement (scenario 2)

- **Exact:** the skill or a synonym is on the resume.
- **Related:** a neighbouring skill is on the resume, found with the skills graph and the BGE
  embeddings. For example, "DBMS" counts as a foundation for vector databases. Related earns partial
  credit and is reported as "related foundation".
- **Missing:** neither.
- **Any-of groups:** a group counts as one requirement. Vector databases are matched if any of
  FAISS, Pinecone or ChromaDB is.
- **Experience years and education** are checked against `experience_required` and `qualifications`.
- **Match score:** must-haves count most, then preferred skills, experience and education. Each
  requirement is shown with its evidence level.

### When the resume matches poorly

**Example:** the job has 10 requirement groups; the resume covers 3.

- **When it triggers:** fewer than **50%** of the must-have groups are matched (exact or related).
  The threshold can be configured.
- **What the candidate sees:**
  - the list of requirements the resume doesn't show;
  - for each one: **"I know this, I forgot to add it"** or **"I don't know this yet"**.
- **If they forgot:**
  - A reminder to update their resume, with a link to the resume page.
  - The skill is added to this application as **"declared during application"**, and is tested like
    any other skill.
- **If they don't know it:** guidance on where to learn it:
  - a **Skill Analyser practice** for that skill (it opens with the skill pre-selected);
  - **courses** from the existing course recommendations.
- **The candidate can always continue to the test.**
- **What the company sees:** the requirements missing from the resume, the candidate's answer for
  each (forgot / didn't know), and how they then scored on those skills in the test.

### Tests

- Each evidence level is detected.
- DBMS counts as related to vector databases.
- Any-of groups are matched.
- The low-match flow is offered below the threshold, but never blocks the test.
- Declared skills are tested and reported.

---

## J3 — Quiz and coding, 60/40

### Quiz

- **60% from the job description:**
  - must-have groups come first, spread across categories;
  - then preferred skills if there is room.
- **40% from the resume:**
  - first, claims that matter for the job but are only *listed* or *used*, so they get verified;
  - then the candidate's other strengths.
- **Overlap:** a skill that is both required and on the resume counts on the job description side.
- **Missing must-haves** are still asked, at entry level, inside the 60%.
- **Difficulty follows the evidence level:**

| Evidence level | Questions |
|---|---|
| Listed, or missing | Fundamentals |
| Used | Applied |
| Built or proven | Deeper, about design and trade-offs |

### Coding

- Problems are chosen to fit the job's stack. For an AI Engineer: Python data handling, an
  API-style task, and a retrieval/similarity task. Difficulty follows the evidence level.
- With 2–3 problems, 60/40 is applied **by weighting the marks**.

### Questions bank

- Generated questions are cached per job and skill, so applicants to the same job share them.
- The questions themselves are the same, but each applicant gets them in a different order.

### Tests

- The 60/40 split holds across job and resume combinations.
- Missing must-haves appear at entry level.
- Difficulty follows the evidence level.

---

## J4 — Job interview

- **The P1 interviewer, in job mode.** It reads the actual reply, follows up and redirects.
  - The ack has no thanks or praise.
  - There is one LLM call per turn.
- **Requirements (60% of turns):** job description requirements, in this order:
  1. the employer's **specific hiring need**;
  2. the must-have categories;
  3. "deployed at least one end-to-end AI/ML application";
  4. responsibilities and candidate expectations.

  Missing or related skills are asked at a fair level ("You haven't used a vector database; how would
  you store embeddings for search?").
- **Resume (40% of turns):**
  - *Built* and *proven* claims get a project dig (what they did, their part, the result).
  - *Listed* claims get a short check.
  - The report says whether each claim held up.
- **Speech:**
  - Spoken answers are transcribed with Whisper and the audio deleted, as in P2.
  - Measures (pace, pauses, fillers, eye contact) go to the company report.
  - They are shown as information and do **not** change the score (decided).
- **Consent:**
  - The job version of the consent text says results, transcripts and proctoring evidence are shared
    with the company the candidate applies to.
  - The consent version is bumped.

### Tests

- The 60/40 turn mix holds.
- The specific hiring need is asked first.
- Claims are checked by level.
- Speech measures reach the company report and not the score.

---

## J5 — Company transparency, pipeline and AI suggestions

### Everything the company sees, per candidate (`CandidateDetailModal.jsx` and the PDF)

- The resume vs job match: exact, related and missing requirements, and evidence levels.
- Requirements missing from the resume: the candidate's answer for each, and how they scored on them.
- Claims vs performance, e.g.:
  - "Resume: *built* FastAPI backend → quiz 40%, coding 30%: claim not supported"
  - "Listed only → 85%: stronger than the resume shows"
- Quiz answers with right and wrong, coding submissions with hidden-test results, and the full
  interview transcript with per-answer scores.
- Speech and eye-contact measures.
- **The full activity timeline, with times:**
  - every warning;
  - phone detections with the boxed snapshot;
  - another person, face not visible, look-away and talking events;
  - tab, window and fullscreen events;
  - identity checks;
  - the termination, if any, with its evidence.
- **Why the candidate was not shortlisted, in plain words**, e.g. "Overall 52% (pass mark 65%); weakest:
  vector databases 20%, FastAPI coding 30%; 2 phone warnings".
- **Evidence retention:** snapshots are kept for `PROCTORING_RETENTION_DAYS` (30 days now). The
  timeline and scores stay.

### Pipeline (Kanban), updated automatically

| Stage | Set when |
|---|---|
| **Visited** | The candidate clicked Apply and started the application, but hasn't finished the test |
| **Attended** | The test was completed (or ended by proctoring); being scored |
| **Screening** | Passed the pass mark, but flagged for a person to check (malpractice warnings, identity flag, or a borderline score) |
| **Shortlisted** | Passed the pass mark with no flags |
| **Failed** | Below the pass mark, or the test was terminated |
| then, as today | Interview, Selected, Rejected, Placed (moved by the company) |

The company can always move a card by hand. Every move is in the candidate's tracker and timeline.

### Notifications and AI suggestions for the company

- **When a candidate finishes:** "Ananya Rao attended AI Engineer: 78%, Shortlisted".
- **Per job, on the Posted Jobs dashboard and as a notification as numbers change:**
  - *"23 applicants · 9 strong resume matches · 6 attended · 3 shortlisted · 1 in screening"*
- **Suggestions** (the numbers are computed; the LLM only writes one short paragraph):
  - *"Only 2 of 23 applicants show LangGraph. Consider moving it to preferred, or expect fewer matches."*
  - *"4 strong resume matches haven't taken the test yet; a reminder may help."*
  - *"Top candidate: Ananya Rao (82%, all must-haves proven)."*

### Tests

- Each stage is set automatically.
- A flagged pass goes to Screening.
- The company sees the timeline with snapshots.
- The not-shortlisted reason is shown.
- The notification counts are right.

---

## Order and open decisions

Order: J1 → J2 → J3 → J4 → J5. Each phase ends with tests, a build and a commit on main.

Already decided (2026-12-13):

- Companies paste the job description in any form; the agent converts it to JSON.
- The employer reviews it in structured fields, and has an optional specific-hiring-need field.
- Speech measures and all test activity, with malpractice evidence, go to the company, along with why
  a candidate wasn't shortlisted.
- A low match never blocks the test.
  - The candidate is asked "forgot or didn't know" for each missing requirement.
  - They get reminders, or Skill Analyser practice and courses.
  - The company sees the missing items and how the candidate performed on them.
- Pipeline stages include Visited, Attended, Screening, Failed and Shortlisted, with notifications and
  AI suggestions on how many applicants match.
