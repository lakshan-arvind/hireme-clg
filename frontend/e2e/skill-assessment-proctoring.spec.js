import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';
import { completeFaceScan } from './helpers/fakeDevices.js';

/**
 * Proctored AI Skill Analysis Studio.
 * Backend calls are mocked; camera, microphone and screen are replaced with
 * synthetic streams so the permission flow is deterministic in headless Chrome.
 */

const ASSESSMENT = {
  mcq: [{
    id: 'q1', question: 'Which keyword defines a function in Python?', options: ['func', 'def', 'fn', 'lambda'],
    skill: 'Python', difficulty: 'easy',
  }],
  coding: [{
    id: 'c1', question: 'Return the sum of a and b.', starter_code: 'def add(a, b):\n    pass',
    title: 'Add Two Numbers', difficulty: 'medium', skill: 'Algorithms',
    test_cases: [{ input: 'add(2, 3)', expected: '5' }],
    level_basis: 'Python level on your resume: Intermediate',
  }],
};

const REPORT = {
  overall_score: 82,
  section_scores: { mcq: 90, coding: 75, interview: 80 },
  narrative: 'You scored 82% overall. Python is your clearest strength.',
  narrative_source: 'ai',
  skill_results: [
    { skill: 'SQL', correct: 1, total: 2, percent: 50, difficulty: 'easy' },
    { skill: 'Python', correct: 2, total: 2, percent: 100, difficulty: 'hard' },
  ],
  interview_coverage: [
    { id: 'background', label: 'Experience and own contribution', level: 'strong', status: 'Clear evidence', score: 84,
      quote: 'I built the placement portal backend with FastAPI.' },
    { id: 'teamwork', label: 'Teamwork and setbacks', level: 'none', status: 'Not enough evidence', score: null, quote: '' },
  ],
  coaching: {
    answers: 2, spoken_answers: 1,
    top_tips: ['You said "um" 6 times. Try a short pause instead; silence sounds more confident than a filler.'],
    cards: [
      { id: 'pace', label: 'Speaking pace', value: 172, unit: 'words/min', target: '120-160', status: 'work_on', tip: 'Slow down a little.', note: '' },
      { id: 'eye_contact', label: 'Eye contact while answering', value: 72, unit: '% facing the screen', target: 'over 60%', status: 'good', tip: '', note: '' },
    ],
    per_answer: [{ question: 'Tell me about a project.', answer: 'So, um, I I built the portal.', spoken: true, words: 7, seconds: 4, wpm: 105,
      fillers: { um: 1 }, repeats: ['i i'] }],
    progress: [{ label: 'Filler words per minute', before: 6.2, now: 3.1 }],
    grammar: [{ said: 'I have did the API', better: 'I did the API', why: 'past tense' }],
    summary: {},
  },
  structured_insights: { readiness_level: 'Interview-ready', top_3_actions: ['Revise SQL and retake the quiz'], skill_focus: ['SQL'] },
  integrity: {
    score: 82, level: 'Medium', flagged_for_review: true, reasons: ['Looking away from the screen (1x)'],
    timeline: [{ type: 'lookingAway', label: 'Looking away from the screen', at: '2026-12-12T10:05:00Z', action: 'flag' }],
    identity: { reference_captured: true, mismatches: 0, status: 'Same person throughout' },
    note: 'Automated checks can be wrong. A flag asks a person to review the evidence; it is not a verdict.',
  },
  ai_usage: {
    calls: 6, total_tokens: 2333, questions_from_bank: 6, questions_generated: 0,
    agents_without_ai: ['Resume Agent', 'Question bank'], baseline: { calls: 12, total_tokens: 4025 },
  },
};

const RESUME_PROFILE = {
  document_type: 'resume',
  candidate: { name: 'Ananya Rao', email: 'ananya@example.com', phone: '+91 98450 12345', location: 'Hyderabad', links: {} },
  summary: 'AI Engineer building RAG applications.',
  education: [{ degree: 'B.Tech', specialization: 'Computer Science', institution: 'Anna University', duration: '2019-2023', score: 'CGPA 8.6' }],
  highest_education: "Bachelor's Degree",
  experience: [{ role: 'AI Engineer', company: 'Infosys', duration: 'Jan 2023 - Present', is_internship: false, highlights: ['Built a RAG assistant'] }],
  total_experience_years: 2.5,
  internship_experience_months: 0,
  skills: { programming_languages: ['Python', 'SQL'], generative_ai: ['LangChain', 'Retrieval-Augmented Generation'] },
  all_skills: ['Python', 'SQL', 'LangChain', 'Retrieval-Augmented Generation'],
  projects: [{ name: 'Interview Bot', technologies: ['LangGraph', 'FastAPI'], description: null }],
  certifications: ['AWS Certified Machine Learning Specialty'],
  achievements: [],
  agent: { name: 'resume_agent', llm_tokens_used: 0 },
  skills_brief: {
    source: 'resume_agent',
    overview: 'You have 4 technical skills, strongest in Generative AI and Programming.',
    strongest_areas: ['Generative AI', 'Programming'],
    skills: [
      { skill: 'LangChain', level: 'Advanced', brief: 'Used at Infosys as AI Engineer; built into project: Interview Bot.' },
      { skill: 'SQL', level: 'Beginner', brief: 'Listed only. Add a project or work example that uses it.' },
    ],
  },
};
const INVALID_DOCUMENT = 'Invalid document, try again to upload the resume.';
const FOCUS_SKILLS = [
  { skill: 'LangChain', level: 'Advanced', source: 'resume', reason: 'Strong evidence on your resume · matches your interests' },
  { skill: 'SQL', level: 'Beginner', source: 'resume', reason: 'Listed on your resume' },
  { skill: 'React Native', level: 'Not on resume', source: 'interest', reason: 'Not on your resume, but part of Mobile Development' },
];

async function mockSkillApi(page, { invalidResume = false } = {}) {
  // Proctoring events go to the backend's policy; offline here, so the studio's local copy of the rules applies.
  await page.route('**/proctoring/**', (route) => route.fulfill({ status: 503, body: '' }));
  await page.route('**/skill-analysis/**', async (route) => {
    const url = route.request().url();
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (url.includes('/interest-presets')) return json({ presets: ['Full-Stack Web Development', 'Cloud & DevOps'] });
    if (url.endsWith('/sessions')) return json({ session_id: 'sess-1' });
    if (url.includes('/interests')) return json({ ok: true });
    if (url.includes('/resume-skill-brief')) throw new Error('The skills summary must not call the LLM endpoint');
    if (url.includes('/resume')) {
      if (invalidResume) return json({ detail: INVALID_DOCUMENT }, 422);
      return json({ parsed_skills: ['Python', 'React'], resume_profile: RESUME_PROFILE, focus_skills: FOCUS_SKILLS });
    }
    if (url.includes('/generate-assessment')) return json({ assessment: ASSESSMENT });
    if (url.includes('/submit/mcq')) return json({ ok: true });
    if (url.includes('/submit/coding')) {
      return json({ interview: {
        question: 'Tell me about a project.', turn: 1, total_turns: 1, tts_text: '',
        grounded_on: 'Project: Resume Parser (Python, spaCy)',
      } });
    }
    if (url.includes('/interview/respond')) return json({ interview: { completed: true }, report: REPORT });
    if (url.includes('/finalize')) return json({ report: REPORT });
    return json({});
  });
}

/** Replaces real devices, fullscreen and the phone model with controllable fakes. */
async function installFakeDevices(page) {
  await page.addInitScript(() => {
    const ctl = {
      denyCamera: false,
      denyScreen: false,
      displaySurface: 'monitor',
      phoneInView: false,
      face: { faces: 1, yaw: 0, pitch: 0 },
      speaking: false,
      descriptor: Array.from({ length: 128 }, () => 0.1),
      fullscreenRequests: 0,
      streams: [],
    };
    window.__proctorTest = ctl;
    window.__hiremeMuteAlerts = true;

    const videoTrackStream = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(0, 0, 320, 240);
      return canvas.captureStream(5);
    };

    const track = (stream) => {
      ctl.streams.push(stream);
      return stream;
    };

    const md = navigator.mediaDevices || {};
    md.getUserMedia = async () => {
      if (ctl.denyCamera) throw new DOMException('Permission denied', 'NotAllowedError');
      const stream = videoTrackStream();
      const audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();
      audioCtx.createOscillator().connect(dest);
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      return track(stream);
    };
    md.getDisplayMedia = async () => {
      if (ctl.denyScreen) throw new DOMException('Permission denied', 'NotAllowedError');
      const stream = videoTrackStream();
      const vt = stream.getVideoTracks()[0];
      const original = vt.getSettings.bind(vt);
      vt.getSettings = () => ({ ...original(), displaySurface: ctl.displaySurface });
      return track(stream);
    };
    if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: md });

    const realRequest = Element.prototype.requestFullscreen;
    Element.prototype.requestFullscreen = function requestFullscreen(...args) {
      ctl.fullscreenRequests += 1;
      return realRequest ? realRequest.apply(this, args).catch(() => {}) : Promise.resolve();
    };

    window.__hiremeProctorDetector = async () => ctl.phoneInView;
    window.__hiremeFaceDetector = async () => ctl.face;
    window.__hiremeDeviceTier = 'normal'; // a test machine's core count must not change the timings
    window.__hiremeVoiceDetector = async () => ctl.speaking;
    window.__hiremeIdentityDetector = async () => ctl.descriptor;
    window.speechSynthesis && (window.speechSynthesis.speak = () => {});
  });
}

async function simulateTabSwitch(page) {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

async function openStudioToProctorGate(page, { consent = true } = {}) {
  await page.goto('/student/skill-assessment');
  await page.getByRole('button', { name: /Enter the studio/i }).click();
  await page.getByRole('button', { name: /Full-Stack Web Development/i }).click();
  await page.getByRole('button', { name: /Build my path/i }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: 'resume.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4 test resume'),
  });
  await expect(page.getByTestId('resume-profile')).toBeVisible();
  await page.getByRole('button', { name: /build my test/i }).click();
  await expect(page.getByTestId('proctor-gate')).toBeVisible();
  if (consent) {
    await page.getByRole('checkbox', { name: /I have read how this test is monitored/i }).check();
    await page.getByRole('button', { name: /Agree and continue/i }).click();
    await expect(page.getByTestId('consent-given')).toBeVisible();
  }
}

async function grantAllAndBegin(page) {
  await page.getByRole('button', { name: /Allow camera & mic/i }).click();
  await completeFaceScan(page);
  await page.getByRole('button', { name: /Share screen/i }).click();
  await page.getByRole('button', { name: /Begin test/i }).click();
  await expect(page.getByText(ASSESSMENT.mcq[0].question)).toBeVisible();
}

async function expectTerminated(page, reason) {
  const card = page.getByTestId('proctor-terminated');
  await expect(card).toBeVisible();
  await expect(card).toContainText('Test terminated');
  await expect(card).toContainText('You have violated the test rules.');
  await expect(card).toContainText(reason);
  await expect(page.getByTestId('proctor-hud')).toHaveCount(0);
  const live = await page.evaluate(() => window.__proctorTest.streams
    .flatMap((s) => s.getTracks())
    .filter((t) => t.readyState === 'live').length);
  expect(live).toBe(0);
}

test.describe('Skill Analysis Studio proctoring', () => {
  test.beforeEach(async ({ page }) => {
    await installFakeDevices(page);
    await mockSkillApi(page);
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'student');
  });

  test('TC-P01 full screen starts with the test, not when entering the studio', async ({ page }) => {
    await page.goto('/student/skill-assessment');
    await page.getByRole('button', { name: /Enter the studio/i }).click();
    await expect(page.getByText(/Choose your career lanes/i)).toBeVisible();
    expect(await page.evaluate(() => window.__proctorTest.fullscreenRequests)).toBe(0);
  });

  test('TC-P02 after resume verification the AI announces the test and asks for permissions', async ({ page }) => {
    await openStudioToProctorGate(page);
    await expect(page.getByText(/Resume verified — your test is about to begin/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Allow camera & mic/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Share screen/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Begin test/i })).toBeDisabled();
    await expect(page.getByText(ASSESSMENT.mcq[0].question)).toHaveCount(0);
  });

  test('TC-P03 test stays locked until camera, mic, screen and the face scan are all done', async ({ page }) => {
    await openStudioToProctorGate(page);
    const begin = page.getByRole('button', { name: /Begin test/i });

    await page.getByRole('button', { name: /Allow camera & mic/i }).click();
    await expect(page.getByLabel('Camera preview')).toBeVisible();
    await expect(begin).toBeDisabled();

    await page.getByRole('button', { name: /Share screen/i }).click();
    await expect(page.getByText('Granted')).toHaveCount(2);
    // The face scan needs its own permission click; until it is done the test stays locked.
    await expect(page.getByTestId('face-scan')).toHaveAttribute('data-status', 'idle');
    await expect(begin).toBeDisabled();
    await completeFaceScan(page);
    await expect(begin).toBeEnabled();

    expect(await page.evaluate(() => window.__proctorTest.fullscreenRequests)).toBe(0);
    await begin.click();
    await expect(page.getByText(ASSESSMENT.mcq[0].question)).toBeVisible();
    await expect(page.getByTestId('proctor-hud')).toBeVisible();
    expect(await page.evaluate(() => window.__proctorTest.fullscreenRequests)).toBeGreaterThan(0);
  });

  test('TC-P04 denying camera/mic shows an error and keeps the test locked', async ({ page }) => {
    await openStudioToProctorGate(page);
    await page.evaluate(() => { window.__proctorTest.denyCamera = true; });
    await page.getByRole('button', { name: /Allow camera & mic/i }).click();
    await expect(page.getByTestId('proctor-gate').getByRole('alert')).toContainText(/Camera and microphone access was blocked/i);
    await page.getByRole('button', { name: /Share screen/i }).click();
    await expect(page.getByRole('button', { name: /Begin test/i })).toBeDisabled();
  });

  test('TC-P05 declining or sharing only a window/tab is rejected', async ({ page }) => {
    await openStudioToProctorGate(page);
    await page.evaluate(() => { window.__proctorTest.denyScreen = true; });
    await page.getByRole('button', { name: /Share screen/i }).click();
    await expect(page.getByTestId('proctor-gate').getByRole('alert')).toContainText(/Screen sharing was declined/i);

    await page.evaluate(() => {
      window.__proctorTest.denyScreen = false;
      window.__proctorTest.displaySurface = 'browser';
    });
    await page.getByRole('button', { name: /Share screen/i }).click();
    await expect(page.getByTestId('proctor-gate').getByRole('alert')).toContainText(/share your entire screen/i);
    await expect(page.getByRole('button', { name: /Share screen/i })).toBeVisible();
  });

  test('TC-P06 switching tabs during the test terminates it', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await simulateTabSwitch(page);
    await expectTerminated(page, 'You switched tabs or minimised the browser during the test.');
    await expect(page.getByText(ASSESSMENT.mcq[0].question)).toHaveCount(0);
  });

  test('TC-P07 leaving the browser window during the test terminates it', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await page.evaluate(() => {
      document.hasFocus = () => false;
      window.dispatchEvent(new Event('blur'));
    });
    await expectTerminated(page, 'You left the test window during the test.');
  });

  test('TC-P08 a mobile phone on camera raises an alert, and repeated detections terminate', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);

    await page.evaluate(() => { window.__proctorTest.phoneInView = true; });
    const alert = page.getByRole('alertdialog', { name: 'Mobile phone detected' });
    await expect(alert).toBeVisible({ timeout: 6000 });
    await expect(alert).toContainText('Warning 1 of 3');
    await alert.getByRole('button', { name: /I have put my phone away/i }).click();
    // The phone is still in view, so the next detection may reopen the dialog at once: wait for the
    // second warning itself rather than for a closed dialog that might only last a frame.
    await expect(alert).toContainText('Warning 2 of 3', { timeout: 8000 });
    await alert.getByRole('button', { name: /I have put my phone away/i }).click();

    await expectTerminated(page, 'A mobile phone was repeatedly detected on camera.');
  });

  test('TC-P09 a phone alert is dismissable and the test continues', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await page.evaluate(() => { window.__proctorTest.phoneInView = true; });
    const alert = page.getByRole('alertdialog', { name: 'Mobile phone detected' });
    await expect(alert).toBeVisible({ timeout: 6000 });
    await page.evaluate(() => { window.__proctorTest.phoneInView = false; });
    await alert.getByRole('button', { name: /I have put my phone away/i }).click();
    await page.waitForTimeout(4500);
    await expect(alert).toHaveCount(0);
    await expect(page.getByText(ASSESSMENT.mcq[0].question)).toBeVisible();
    await expect(page.getByTestId('proctor-hud')).toContainText('Phone warnings: 1/3');
  });

  test('TC-P10 stopping screen sharing during the test terminates it', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await page.evaluate(() => {
      const screen = window.__proctorTest.streams[1];
      const t = screen.getVideoTracks()[0];
      t.stop();
      t.dispatchEvent(new Event('ended'));
    });
    await expectTerminated(page, 'Screen sharing was stopped during the test.');
  });

  test('TC-P11 tab switching before the test starts does not terminate', async ({ page }) => {
    await openStudioToProctorGate(page);
    await simulateTabSwitch(page);
    await expect(page.getByTestId('proctor-terminated')).toHaveCount(0);
    await expect(page.getByTestId('proctor-gate')).toBeVisible();
  });

  test('TC-P12 finishing the test releases camera, mic and screen', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await page.getByRole('button', { name: /def/ }).click();
    await page.getByRole('button', { name: /Finish quiz/i }).click();
    await page.getByRole('button', { name: /Run & continue to interview/i }).click();
    await page.getByLabel('Your answer').fill('I built a resume parser in Python.');
    await page.getByRole('button', { name: /Send answer/i }).click();
    await expect(page.getByTestId('proctor-hud')).toHaveCount(0);
    await expect(page.getByTestId('proctor-terminated')).toHaveCount(0);
    const live = await page.evaluate(() => window.__proctorTest.streams
      .flatMap((s) => s.getTracks())
      .filter((t) => t.readyState === 'live').length);
    expect(live).toBe(0);
  });

  test('TC-P14 quiz and coding show the skill and difficulty each item tests', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    const mcqTags = page.getByTestId('mcq-tags');
    await expect(mcqTags).toContainText('Python');
    await expect(mcqTags).toContainText('easy');
    await page.getByRole('button', { name: /def/ }).click();
    await page.getByRole('button', { name: /Finish quiz/i }).click();
    const codingTags = page.getByTestId('coding-tags');
    await expect(codingTags).toContainText('Add Two Numbers');
    await expect(codingTags).toContainText('medium');
    await expect(codingTags).toContainText('Algorithms');
    await expect(page.getByText('add(2, 3) → 5')).toBeVisible();
    await expect(page.getByText('Difficulty set by your Python level on your resume: Intermediate')).toBeVisible();
  });

  test('TC-P15 interview questions show their resume source and the report shows skill results', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await page.getByRole('button', { name: /def/ }).click();
    await page.getByRole('button', { name: /Finish quiz/i }).click();
    await page.getByRole('button', { name: /Run & continue to interview/i }).click();
    await expect(page.getByTestId('question-grounding')).toHaveText('Based on your resume: Project: Resume Parser (Python, spaCy)');
    await page.getByLabel('Your answer').fill('I built a resume parser in Python.');
    await page.getByRole('button', { name: /Send answer/i }).click();
    const skills = page.getByTestId('skill-results');
    await expect(skills).toContainText('SQL');
    await expect(skills).toContainText('1/2 correct');
    await expect(page.getByTestId('next-steps')).toContainText('Revise SQL and retake the quiz');
    await expect(page.getByTestId('narrative-source')).toContainText('1 AI call');
  });

  test('TC-P16 another person on camera warns twice, then terminates', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await page.evaluate(() => { window.__proctorTest.face = { faces: 2, yaw: 0, pitch: 0 }; });
    const alert = page.getByRole('alertdialog', { name: 'Another person detected' });
    await expect(alert).toBeVisible({ timeout: 6000 });
    await expect(alert).toContainText('Warning 1 of 3');
    await expect(page.getByTestId('proctor-checks')).toContainText('2+ people');
    await alert.getByRole('button', { name: /I understand/i }).click();
    await expect(alert).toContainText('Warning 2 of 3', { timeout: 6000 });
    await alert.getByRole('button', { name: /I understand/i }).click();
    await expectTerminated(page, 'Another person was repeatedly detected on camera.');
  });

  test('TC-P17 looking away and talking are noted for review without stopping the test', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    const hud = page.getByTestId('proctor-hud');
    await expect(hud).toContainText('1 person');
    await expect(hud).toContainText('Integrity 100');
    await page.evaluate(() => { window.__proctorTest.face = { faces: 1, yaw: 45, pitch: 0 }; });
    await expect(page.getByTestId('proctor-notice')).toContainText('turned too far to the left', { timeout: 7000 });
    await expect(hud).toContainText('Turned left');
    await expect(hud).toContainText('Integrity 97');
    await page.evaluate(() => { window.__proctorTest.face = { faces: 1, yaw: 0, pitch: 0 }; window.__proctorTest.speaking = true; });
    await expect(page.getByTestId('proctor-notice')).toContainText('talk during the quiz', { timeout: 8000 });
    await expect(hud).toContainText('Integrity 94');
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.getByText(ASSESSMENT.mcq[0].question)).toBeVisible();
  });

  test('TC-P24 the face scan asks for permission and walks through five poses', async ({ page }) => {
    await openStudioToProctorGate(page);
    await page.getByRole('button', { name: /Allow camera & mic/i }).click();
    const scan = page.getByTestId('face-scan');
    await expect(scan).toContainText('Look straight at the screen, then up, down, left and right');
    // Nothing is scanned until the student clicks the permission button.
    await page.waitForTimeout(800);
    await expect(scan).toHaveAttribute('data-status', 'idle');
    // Hold the head still: the scan takes the straight pose, then waits on "up" and gives a hint.
    await page.getByRole('button', { name: /Allow face scan/i }).click();
    await expect(scan).toHaveAttribute('data-pose', 'up', { timeout: 10000 });
    await expect(page.getByTestId('scan-overlay')).toContainText('Slowly tilt your head up');
    await expect(page.getByTestId('scan-pose-center')).toHaveAttribute('data-done', 'true');
    await expect(page.getByTestId('scan-pose-up')).toHaveAttribute('data-done', 'false');
    // Turning the head the way each step asks finishes the scan.
    const poses = { up: { pitch: 20 }, down: { pitch: -20 }, left: { yaw: 25 }, right: { yaw: -25 } };
    for (const [pose, angle] of Object.entries(poses)) {
      await expect(scan).toHaveAttribute('data-pose', pose, { timeout: 10000 });
      await page.evaluate((a) => { window.__proctorTest.face = { faces: 1, yaw: 0, pitch: 0, ...a }; }, angle);
      await expect(page.getByTestId(`scan-pose-${pose}`)).toHaveAttribute('data-done', 'true', { timeout: 10000 });
      await page.evaluate(() => { window.__proctorTest.face = { faces: 1, yaw: 0, pitch: 0 }; });
    }
    await expect(scan).toHaveAttribute('data-status', 'done');
    // Limits are 70% of each turn, kept between 18 and 30 degrees (14 and 25 up/down).
    await expect(scan).toContainText('Allowed turn: left 18°, right 18°, up 14°, down 14°.');
    await expect(page.getByTestId('identity-row')).toContainText('Reference taken');
  });

  test('TC-P25 a second person during the face scan is called out and the test stays locked', async ({ page }) => {
    await openStudioToProctorGate(page);
    await page.getByRole('button', { name: /Allow camera & mic/i }).click();
    await page.evaluate(() => { window.__proctorTest.face = { faces: 2, yaw: 0, pitch: 0 }; });
    await page.getByRole('button', { name: /Allow face scan/i }).click();
    await expect(page.getByTestId('face-scan')).toContainText('More than one person is in view');
    await page.evaluate(() => { window.__proctorTest.face = { faces: 1, yaw: 0, pitch: 0 }; });
    await page.getByRole('button', { name: /Share screen/i }).click();
    await expect(page.getByRole('button', { name: /Begin test/i })).toBeDisabled();
  });

  test('TC-P26 turning past the scanned limit warns straight away and each direction is named', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    const hud = page.getByTestId('proctor-hud');
    // Limits from the fake scan are 18 degrees; 20 degrees up is past it.
    await page.evaluate(() => { window.__proctorTest.face = { faces: 1, yaw: 0, pitch: 20 }; });
    await expect(page.getByTestId('gaze-hint')).toContainText('tilted too far up', { timeout: 5000 });
    await expect(hud).toContainText('Looking up');
    await page.evaluate(() => { window.__proctorTest.face = { faces: 1, yaw: 0, pitch: 0 }; });
    await expect(page.getByTestId('gaze-hint')).toHaveCount(0, { timeout: 5000 });
    await expect(hud).toContainText('On screen');
    // Within the limit: nothing happens.
    await page.evaluate(() => { window.__proctorTest.face = { faces: 1, yaw: -15, pitch: 0 }; });
    await page.waitForTimeout(2500);
    await expect(page.getByTestId('gaze-hint')).toHaveCount(0);
    // Eyes turned to the side while the head stays straight.
    await page.evaluate(() => { window.__proctorTest.face = { faces: 1, yaw: 0, pitch: 0, gaze: { x: 0.3, y: 0 } }; });
    await expect(hud).toContainText('Eyes away', { timeout: 5000 });
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
  });

  test('TC-P27 on a low-memory computer the phone check runs on alternate seconds and still warns', async ({ page }) => {
    await page.addInitScript(() => { window.__hiremeDeviceTier = 'low'; });
    const calls = [];
    await page.exposeFunction('__phoneCall', (t) => { calls.push(t); });
    await openStudioToProctorGate(page);
    await page.evaluate(() => {
      window.__hiremeDeviceTier = 'low';
      const fake = window.__hiremeProctorDetector;
      window.__hiremeProctorDetector = async (v) => { window.__phoneCall(Date.now()); return fake(v); };
    });
    await grantAllAndBegin(page);
    await page.waitForTimeout(6500);
    // About one run every 2 seconds instead of every second.
    expect(calls.length).toBeGreaterThanOrEqual(2);
    expect(calls.length).toBeLessThanOrEqual(4);
    await page.evaluate(() => { window.__proctorTest.phoneInView = true; });
    await expect(page.getByRole('alertdialog', { name: 'Mobile phone detected' })).toBeVisible({ timeout: 8000 });
  });

  test('TC-P28 the practice interview shows what Aria understood and why she asks again', async ({ page }) => {
    await openStudioToProctorGate(page);
    await page.route('**/interview/respond', (route) => route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ interview: {
        kind: 'redirect', turn: 2, total_turns: 8, approx_total: true, max_turns: 12, stage: 'intro',
        acknowledgement: 'I hear you, though that is a little different from what I asked.',
        question: 'Let me come back to it: what are you studying, and what do you like building?',
        heard: { summary: 'You talked about watching cricket on weekends.' },
      } }),
    }));
    await grantAllAndBegin(page);
    await page.getByRole('button', { name: /def/ }).click();
    await page.getByRole('button', { name: /Finish quiz/i }).click();
    await page.getByRole('button', { name: /Run & continue to interview/i }).click();
    await page.getByLabel('Your answer').fill('I like cricket and I watch every match on weekends.');
    await page.getByRole('button', { name: /Send answer/i }).click();
    await expect(page.getByTestId('answer-understood')).toContainText('Aria understood: You talked about watching cricket');
    await expect(page.getByTestId('question-kind')).toHaveText('Back to the question');
    await expect(page.getByTestId('question-count')).toHaveText('Question 2 · about 6 more');
    await expect(page.getByText('Let me come back to it: what are you studying')).toBeVisible();
  });

  test('TC-P29 a phone warning shows the camera evidence, warns at once and must be read before closing', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    const t0 = Date.now();
    await page.evaluate(() => { window.__proctorTest.phoneInView = true; });
    const alert = page.getByRole('alertdialog', { name: 'Mobile phone detected' });
    await expect(alert).toBeVisible({ timeout: 4000 });
    expect(Date.now() - t0).toBeLessThan(4000);                // a sure detection skips the vote
    await expect(alert.getByTestId('alert-snapshot')).toBeVisible();
    await expect(alert.getByTestId('warning-dots').locator('span')).toHaveCount(3);
    const button = alert.getByRole('button', { name: /I have put my phone away/i });
    await expect(button).toBeDisabled();
    await expect(button).toBeEnabled({ timeout: 3000 });
    await page.evaluate(() => { window.__proctorTest.phoneInView = false; });
    await button.click();
    await expect(alert).toHaveCount(0);
  });

  test('TC-P30 the face scan asks about glasses and gives advice', async ({ page }) => {
    await openStudioToProctorGate(page);
    await page.getByRole('button', { name: /Allow camera & mic/i }).click();
    const choice = page.getByTestId('glasses-choice');
    await expect(choice).toContainText('Do you wear glasses?');
    await choice.getByRole('button', { name: /Yes, I wear glasses/i }).click();
    await expect(page.getByTestId('glasses-advice')).toContainText('Keep them on for the whole test');
    await choice.getByRole('button', { name: /^No$/ }).click();
    await expect(page.getByTestId('glasses-advice')).toHaveCount(0);
  });

  test('TC-P18 the real face model runs in the browser and notices an empty camera', async ({ page }) => {
    // MediaPipe's routine start-up logs must not show up as console errors.
    const noisy = [];
    page.on('console', (m) => { if (/XNNPACK|gl_context|^INFO: /.test(m.text())) noisy.push(`${m.type()}: ${m.text()}`); });
    await openStudioToProctorGate(page);
    // The real face-recognition network (face-api) must load through the Next.js bundle.
    await page.evaluate(() => { window.__savedIdentity = window.__hiremeIdentityDetector; delete window.__hiremeIdentityDetector; });
    const weights = page.waitForResponse((r) => r.url().endsWith('/models/face-recognition/face_recognition_model.bin') && r.ok(), { timeout: 60000 });
    await page.getByRole('button', { name: /Allow camera & mic/i }).click();
    await weights;
    await page.evaluate(() => { window.__hiremeIdentityDetector = window.__savedIdentity; });
    await completeFaceScan(page);
    await page.getByRole('button', { name: /Share screen/i }).click();
    await page.getByRole('button', { name: /Begin test/i }).click();
    await expect(page.getByText(ASSESSMENT.mcq[0].question)).toBeVisible();
    // Now use the real MediaPipe models; the fake camera shows a test card with no face in it.
    await page.evaluate(() => { delete window.__hiremeFaceDetector; delete window.__hiremeProctorDetector; });
    await expect(page.getByTestId('proctor-checks')).toContainText('Not visible', { timeout: 60000 });
    await expect(page.getByTestId('proctor-checks')).toContainText('None seen');
    await expect(page.getByRole('alertdialog', { name: 'Face not visible' })).toBeVisible({ timeout: 15000 });
    expect(noisy).toEqual([]);
  });

  test('TC-P19 the report shows the integrity score and timeline', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await page.getByRole('button', { name: /def/ }).click();
    await page.getByRole('button', { name: /Finish quiz/i }).click();
    await page.getByRole('button', { name: /Run & continue to interview/i }).click();
    await page.getByLabel('Your answer').fill('I built a resume parser in Python.');
    await page.getByRole('button', { name: /Send answer/i }).click();
    const card = page.getByTestId('integrity-card');
    await expect(card).toContainText('82/100 · Medium');
    await expect(card).toContainText('Looking away from the screen');
    await expect(card).toContainText('a person will review them');
    await expect(page.getByTestId('integrity-identity')).toContainText('Identity check: Same person throughout');
    const found = page.getByTestId('interview-coverage');
    await expect(found).toContainText('What the interview found');
    await expect(page.getByTestId('coverage-background')).toContainText('Clear evidence');
    await expect(page.getByTestId('coverage-background')).toContainText('I built the placement portal backend');
    await expect(page.getByTestId('coverage-teamwork')).toContainText('Not enough evidence');
    await expect(page.getByTestId('ai-disclaimer-report')).toContainText('never emotion or personality');
    const coaching = page.getByTestId('communication-coaching');
    await expect(coaching).toContainText('Communication coaching');
    await expect(coaching).toContainText('recordings were deleted after transcription');
    await expect(page.getByTestId('coaching-pace')).toContainText('Work on this');
    await expect(page.getByTestId('coaching-eye_contact')).toContainText('On target');
    await expect(page.getByTestId('coaching-tips')).toContainText('"um" 6 times');
    await expect(page.getByTestId('coaching-progress')).toContainText('6.2 → 3.1');
    await expect(page.getByTestId('coaching-grammar')).toContainText('I did the API');
    await page.getByTestId('coaching-answers').getByRole('button').first().click();
    await expect(page.getByTestId('marked-filler')).toHaveText('um,');
    await expect(page.getByTestId('marked-repeat')).toHaveText('I');
    const usage = page.getByTestId('ai-usage');
    await expect(usage).toContainText('AI used in this test: 6 AI calls · 2.3k tokens · 6 of 6 quiz questions reused');
    await expect(usage).toContainText('Before the agents, the same test used 12 calls and 4,025 tokens.');
    await expect(usage).toContainText('Resume Agent');
  });

  test('TC-P20 monitoring must be agreed to before any device is turned on', async ({ page }) => {
    await openStudioToProctorGate(page, { consent: false });
    const panel = page.getByTestId('consent-panel');
    await expect(panel).toContainText('deleted after 30 days');
    await expect(panel).toContainText('No photo of your face, and no face data, is stored or sent');
    await expect(panel).toContainText('never on emotion, personality, accent or appearance');
    await expect(panel).toContainText('Hiring decisions are made by people');
    const agree = page.getByRole('button', { name: /Agree and continue/i });
    await expect(agree).toBeDisabled();
    await page.getByRole('button', { name: /Allow camera & mic/i }).click({ trial: true, timeout: 1000 }).catch(() => {});
    expect(await page.evaluate(() => window.__proctorTest.streams.length)).toBe(0);
    await expect(page.getByRole('button', { name: /Begin test/i })).toBeDisabled();
    await page.getByRole('checkbox', { name: /I have read how this test is monitored/i }).check();
    await agree.click();
    await expect(page.getByTestId('consent-given')).toBeVisible();
    await grantAllAndBegin(page);
  });

  test('TC-P21 the identity reference is taken at the start and a different face is flagged, not terminated', async ({ page }) => {
    await openStudioToProctorGate(page);
    await page.getByRole('button', { name: /Allow camera & mic/i }).click();
    await completeFaceScan(page);
    await expect(page.getByTestId('identity-row')).toContainText('Reference taken');
    await page.getByRole('button', { name: /Share screen/i }).click();
    await page.getByRole('button', { name: /Begin test/i }).click();
    const hud = page.getByTestId('proctor-hud');
    await expect(hud).toContainText('Same person', { timeout: 8000 });
    await page.evaluate(() => { window.__proctorTest.descriptor = Array.from({ length: 128 }, () => 0.9); });
    await expect(page.getByTestId('proctor-notice')).toContainText('did not match the one at the start', { timeout: 15000 });
    await expect(hud).toContainText('Different face?');
    await expect(hud).toContainText('Integrity 80');
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.getByTestId('proctor-terminated')).toHaveCount(0);
  });

  test('TC-P22 the interview says it is an AI that judges content only', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await page.getByRole('button', { name: /def/ }).click();
    await page.getByRole('button', { name: /Finish quiz/i }).click();
    await page.getByRole('button', { name: /Run & continue to interview/i }).click();
    await expect(page.getByTestId('ai-disclaimer-interview')).toContainText('Aria is an AI interviewer');
    await expect(page.getByTestId('ai-disclaimer-interview')).toContainText('never on emotion, personality, accent or appearance');
  });

  test('TC-P23 under each answer the interview shows what the Answer Agent picked up', async ({ page }) => {
    await openStudioToProctorGate(page);
    // Routes added later win: the first answer gets a normal next turn with the agent's digest.
    await page.route('**/interview/respond', (route) => route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ interview: {
        kind: 'question', turn: 2, total_turns: 5, stage: 'background',
        acknowledgement: 'A parser for 500 resumes is a solid start.', question: 'How did you measure its accuracy?',
        heard: { tech: ['Python', 'spaCy'], numbers: ['500 resumes'], ownership: 'I', actions: ['built'], star: 'AR' },
      } }),
    }));
    await grantAllAndBegin(page);
    await page.getByRole('button', { name: /def/ }).click();
    await page.getByRole('button', { name: /Finish quiz/i }).click();
    await page.getByRole('button', { name: /Run & continue to interview/i }).click();
    await page.getByLabel('Your answer').fill('I built a resume parser in Python with spaCy for 500 resumes.');
    await page.getByRole('button', { name: /Send answer/i }).click();
    const heard = page.getByTestId('answer-heard');
    await expect(heard).toContainText('Picked up:');
    for (const chip of ['Python', 'spaCy', '500 resumes', 'you built', 'action + result']) await expect(heard).toContainText(chip);
    await expect(page.getByText('How did you measure its accuracy?')).toBeVisible();
  });

  test('TC-P13 terminated screen returns the student to the dashboard', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await simulateTabSwitch(page);
    await page.getByRole('button', { name: /Back to dashboard/i }).click();
    await expect(page).toHaveURL(/\/student\/dashboard/);
  });
});

test.describe('Skill Analysis Studio resume agent', () => {
  async function openResumeStep(page, opts) {
    await installFakeDevices(page);
    await mockSkillApi(page, opts);
    await page.goto('/');
    await clearSession(page);
    await loginAs(page, 'student');
    await page.goto('/student/skill-assessment');
    await page.getByRole('button', { name: /Enter the studio/i }).click();
    await page.getByRole('button', { name: /Full-Stack Web Development/i }).click();
    await page.getByRole('button', { name: /Build my path/i }).click();
  }

  const upload = (page, name = 'resume.pdf') => page.locator('input[type="file"]').setInputFiles({
    name, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test resume'),
  });

  test('TC-R01 shows the details the agent extracted before building the test', async ({ page }) => {
    await openResumeStep(page);
    await upload(page);
    const card = page.getByTestId('resume-profile');
    await expect(card).toContainText('Resume verified by the Resume Agent');
    await expect(card).toContainText('Ananya Rao');
    await expect(card).toContainText('ananya@example.com');
    await expect(card).toContainText('Anna University');
    await expect(card).toContainText('AI Engineer · Infosys');
    await expect(card).toContainText('LangChain');
    await expect(card).toContainText('0 LLM tokens');
    await page.getByRole('button', { name: /View extracted JSON/i }).click();
    await expect(page.getByTestId('resume-json')).toContainText('"document_type": "resume"');
    await expect(page.getByTestId('proctor-gate')).toHaveCount(0);

    await page.getByRole('button', { name: /build my test/i }).click();
    await expect(page.getByTestId('proctor-gate')).toBeVisible();
  });

  test('TC-R05 the Resume Agent summarises the resume skills, with no AI call', async ({ page }) => {
    const llmCalls = [];
    page.on('request', (r) => { if (/resume-skill-brief|ai-engine/.test(r.url())) llmCalls.push(r.url()); });
    await openResumeStep(page);
    await upload(page);
    const brief = page.getByTestId('skill-brief');
    await expect(brief).toContainText('Your skills in brief');
    await expect(brief).toContainText('Summarised by the Resume Agent · no AI used');
    await expect(brief).toContainText('You have 4 technical skills, strongest in Generative AI and Programming.');
    await expect(brief).toContainText('LangChain');
    await expect(brief).toContainText('Advanced');
    await expect(brief).toContainText('Used at Infosys as AI Engineer; built into project: Interview Bot.');
    await expect(brief).toContainText('Listed only. Add a project or work example that uses it.');
    expect(llmCalls).toEqual([]);
  });

  test('TC-R06 shows which skills the test will focus on, and why', async ({ page }) => {
    await openResumeStep(page);
    await upload(page);
    const focus = page.getByTestId('focus-skills');
    await expect(focus).toContainText('Your test will focus on');
    await expect(focus).toContainText('Chosen from your resume and interests · no AI used');
    await expect(focus.getByRole('listitem')).toHaveCount(3);
    await expect(focus.getByRole('listitem').first()).toContainText('LangChain');
    await expect(focus.getByRole('listitem').first()).toContainText('Strong evidence on your resume');
    await expect(focus).toContainText('React Native');
    await expect(focus).toContainText('Not on resume');
  });

  test('TC-R02 "Upload a different resume" goes back to the upload box', async ({ page }) => {
    await openResumeStep(page);
    await upload(page);
    await page.getByRole('button', { name: /Upload a different resume/i }).click();
    await expect(page.getByText(/Drop resume or click to upload/i)).toBeVisible();
  });

  test('TC-R03 an invalid document shows the invalid-document message', async ({ page }) => {
    await openResumeStep(page, { invalidResume: true });
    await upload(page);
    await expect(page.getByRole('alert').filter({ hasText: 'Invalid' })).toHaveText(INVALID_DOCUMENT);
    await expect(page.getByTestId('resume-profile')).toHaveCount(0);
  });

  test('TC-R04 a file that is not PDF/DOC/DOCX is rejected with the same message', async ({ page }) => {
    await openResumeStep(page);
    await page.locator('input[type="file"]').setInputFiles({
      name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('png'),
    });
    await expect(page.getByRole('alert').filter({ hasText: 'Invalid' })).toHaveText(INVALID_DOCUMENT);
  });
});
