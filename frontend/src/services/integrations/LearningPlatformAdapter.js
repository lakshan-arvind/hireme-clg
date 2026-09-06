/**
 * LearningPlatformAdapter — Mock adapter for external learning platforms.
 * Replace provider methods with real API calls when credentials are available.
 */

import { COURSES, LEARNING_PATHS, ENHANCED_TRAINING } from '../../data/studentMockData';

const PLATFORMS = {
  coursera: { id: 'coursera', name: 'Coursera', logo: '🎓', connected: false },
  udemy: { id: 'udemy', name: 'Udemy', logo: '🟣', connected: false },
  edx: { id: 'edx', name: 'edX', logo: '📘', connected: false },
  geeksforgeeks: { id: 'geeksforgeeks', name: 'GeeksforGeeks', logo: '🟢', connected: false },
  freecodecamp: { id: 'freecodecamp', name: 'freeCodeCamp', logo: '🔥', connected: false },
};

export function getConnectedPlatforms() {
  return Object.values(PLATFORMS).map((p) => ({
    ...p,
    status: p.connected ? 'connected' : 'mock',
    message: p.connected ? 'Live API' : 'Mock adapter — no API credentials configured',
  }));
}

export async function searchCourses(query = '', platform = 'all') {
  await simulateLatency();
  let items = [
    ...COURSES.map((c) => ({ ...c, platform: c.provider?.toLowerCase().includes('coursera') ? 'coursera' : 'udemy', type: 'course' })),
    ...ENHANCED_TRAINING.map((t) => ({ id: t.id, title: t.title, provider: t.organization, platform: 'hireme', type: 'training', duration: t.duration })),
    ...LEARNING_PATHS.map((lp) => ({ id: lp.id, title: lp.title, provider: 'HireMe', platform: 'hireme', type: 'path', progress: lp.progress })),
  ];
  if (platform !== 'all') items = items.filter((i) => i.platform === platform);
  if (query.trim()) {
    const q = query.toLowerCase();
    items = items.filter((i) => i.title.toLowerCase().includes(q));
  }
  return { success: true, data: items, source: 'mock' };
}

export async function enrollInCourse(courseId, userId) {
  await simulateLatency();
  return {
    success: true,
    enrollmentId: `enr_${Date.now()}`,
    courseId,
    userId,
    message: 'Enrollment recorded (mock). Connect Coursera/Udemy API for live enrollment.',
    source: 'mock',
  };
}

function simulateLatency(ms = 400) {
  return new Promise((r) => setTimeout(r, ms));
}

export default { getConnectedPlatforms, searchCourses, enrollInCourse, PLATFORMS };
