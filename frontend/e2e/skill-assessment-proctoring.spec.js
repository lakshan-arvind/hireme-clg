import { test, expect } from '@playwright/test';
import { loginAs, clearSession } from './helpers/auth.js';

/**
 * Proctored AI Skill Analysis Studio.
 * Backend calls are mocked; camera, microphone and screen are replaced with
 * synthetic streams so the permission flow is deterministic in headless Chrome.
 */

const ASSESSMENT = {
  mcq: [{ id: 'q1', question: 'Which keyword defines a function in Python?', options: ['func', 'def', 'fn', 'lambda'] }],
  coding: [{ id: 'c1', question: 'Return the sum of a and b.', starter_code: 'def add(a, b):\n    pass' }],
};

const REPORT = {
  overall_score: 82,
  section_scores: { mcq: 90, coding: 75, interview: 80 },
};

async function mockSkillApi(page) {
  await page.route('**/skill-analysis/**', async (route) => {
    const url = route.request().url();
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (url.includes('/interest-presets')) return json({ presets: ['Full-Stack Web Development', 'Cloud & DevOps'] });
    if (url.endsWith('/sessions')) return json({ session_id: 'sess-1' });
    if (url.includes('/interests')) return json({ ok: true });
    if (url.includes('/resume')) return json({ parsed_skills: ['Python', 'React'] });
    if (url.includes('/generate-assessment')) return json({ assessment: ASSESSMENT });
    if (url.includes('/submit/mcq')) return json({ ok: true });
    if (url.includes('/submit/coding')) {
      return json({ interview: { question: 'Tell me about a project.', turn: 1, total_turns: 1, tts_text: '' } });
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
      fullscreenRequests: 0,
      streams: [],
    };
    window.__proctorTest = ctl;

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
    window.speechSynthesis && (window.speechSynthesis.speak = () => {});
  });
}

async function simulateTabSwitch(page) {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

async function openStudioToProctorGate(page) {
  await page.goto('/student/skill-assessment');
  await page.getByRole('button', { name: /Enter the studio/i }).click();
  await page.getByRole('button', { name: /Full-Stack Web Development/i }).click();
  await page.getByRole('button', { name: /Build my path/i }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: 'resume.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4 test resume'),
  });
  await expect(page.getByTestId('proctor-gate')).toBeVisible();
}

async function grantAllAndBegin(page) {
  await page.getByRole('button', { name: /Allow camera & mic/i }).click();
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

  test('TC-P01 entering the studio switches the page to full screen', async ({ page }) => {
    await page.goto('/student/skill-assessment');
    await page.getByRole('button', { name: /Enter the studio/i }).click();
    await expect(page.getByText(/Choose your career lanes/i)).toBeVisible();
    expect(await page.evaluate(() => window.__proctorTest.fullscreenRequests)).toBeGreaterThan(0);
  });

  test('TC-P02 after resume verification the AI announces the test and asks for permissions', async ({ page }) => {
    await openStudioToProctorGate(page);
    await expect(page.getByText(/Resume verified — your test is about to begin/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Allow camera & mic/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Share screen/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Begin test/i })).toBeDisabled();
    await expect(page.getByText(ASSESSMENT.mcq[0].question)).toHaveCount(0);
  });

  test('TC-P03 test stays locked until camera, mic and screen are all granted', async ({ page }) => {
    await openStudioToProctorGate(page);
    const begin = page.getByRole('button', { name: /Begin test/i });

    await page.getByRole('button', { name: /Allow camera & mic/i }).click();
    await expect(page.getByLabel('Camera preview')).toBeVisible();
    await expect(begin).toBeDisabled();

    await page.getByRole('button', { name: /Share screen/i }).click();
    await expect(page.getByText('Granted')).toHaveCount(2);
    await expect(begin).toBeEnabled();

    await begin.click();
    await expect(page.getByText(ASSESSMENT.mcq[0].question)).toBeVisible();
    await expect(page.getByTestId('proctor-hud')).toBeVisible();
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
    await expect(alert).toHaveCount(0);

    await expect(alert).toBeVisible({ timeout: 6000 });
    await expect(alert).toContainText('Warning 2 of 3');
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

  test('TC-P13 terminated screen returns the student to the dashboard', async ({ page }) => {
    await openStudioToProctorGate(page);
    await grantAllAndBegin(page);
    await simulateTabSwitch(page);
    await page.getByRole('button', { name: /Back to dashboard/i }).click();
    await expect(page).toHaveURL(/\/student\/dashboard/);
  });
});
