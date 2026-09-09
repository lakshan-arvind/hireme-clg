/**
 * mockAuth.js — Mock Authentication Service
 * 
 * JWT-READY: Replace the `mockLogin` function body with a real
 * `fetch('/api/auth/login', { method:'POST', body: JSON.stringify({email,password}) })`
 * call and the rest of the app will work unchanged.
 */

// Mock user database
const MOCK_USERS = {
  student: {
    email: 'student@hireme.ai',
    password: 'student123',
    user: {
      id: 'usr_stu_001',
      name: 'Rahul Sharma',
      email: 'student@hireme.ai',
      role: 'student',
      avatar: null,
      college: 'IIT Bombay',
      degree: 'B.Tech Computer Science',
      year: '3rd Year',
      cgpa: '8.7',
      skills: ['Python', 'React', 'Machine Learning', 'FastAPI', 'SQL'],
      profileCompleteness: 78,
    },
  },
  company: {
    email: 'company@hireme.ai',
    password: 'company123',
    user: {
      id: 'usr_cmp_001',
      name: 'TechCorp Talent Team',
      email: 'company@hireme.ai',
      role: 'company',
      avatar: null,
      organization: 'TechCorp AI Labs',
      industry: 'Artificial Intelligence',
    },
  },
  academician: {
    email: 'faculty@hireme.ai',
    password: 'faculty123',
    user: {
      id: 'usr_fac_001',
      name: 'Dr. Ananya Mehta',
      email: 'faculty@hireme.ai',
      role: 'academician',
      avatar: null,
      department: 'Computer Science',
      designation: 'Associate Professor',
      institution: 'IIT Bombay',
    },
  },
  institution: {
    email: 'admin@institution.edu',
    password: 'institution123',
    user: {
      id: 'usr_ins_001',
      name: 'Institution Administrator',
      email: 'admin@institution.edu',
      role: 'institution',
      avatar: null,
      institution: 'IIT Bombay',
    },
  },
  mentor: {
    email: 'mentor@hireme.ai',
    password: 'mentor123',
    user: {
      id: 'usr_mnt_001',
      name: 'Priya Krishnamurthy',
      email: 'mentor@hireme.ai',
      role: 'mentor',
      avatar: null,
      expertise: 'Full Stack & Cloud Architecture',
      experience: '12 years',
    },
  },
  admin: {
    email: 'admin@hireme.ai',
    password: 'DemoAdmin2026!',
    user: {
      id: 'usr_adm_001',
      name: 'System Administrator',
      email: 'admin@hireme.ai',
      role: 'admin',
      avatar: null,
      department: 'Platform Operations',
      designation: 'Platform Administrator',
    },
  },
};

// Simulated network delay (ms)
const NETWORK_DELAY = 1200;

/** In-memory store for mock registrations (email+role → { password, user }) */
const registeredUsers = new Map();

/**
 * Generates a mock JWT-like token (base64 encoded payload).
 * In production: replace with real JWT from backend.
 */
function generateMockToken(user) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      email: user.email,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400, // 24h
    })
  );
  const signature = btoa(`hireme_mock_sig_${user.id}`);
  return `${header}.${payload}.${signature}`;
}

/**
 * Mock login — simulates server round trip.
 * @param {string} role   - The selected role key (e.g. 'student')
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ success: boolean, user?: object, token?: string, error?: string }>}
 */
export async function mockLogin(role, email, password) {
  await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY));

  const record = MOCK_USERS[role];
  const regKey = `${email.trim().toLowerCase()}_${role}`;
  const registered = registeredUsers.get(regKey);

  if (registered) {
    if (password !== registered.password) {
      return { success: false, error: 'Invalid email or password.' };
    }
    const token = generateMockToken(registered.user);
    return { success: true, user: registered.user, token };
  }

  if (!record) {
    return { success: false, error: 'Invalid role selected.' };
  }

  if (
    email.trim().toLowerCase() !== record.email.toLowerCase() ||
    password !== record.password
  ) {
    return {
      success: false,
      error: 'Invalid email or password. Check the demo credentials hint.',
    };
  }

  const token = generateMockToken(record.user);
  return { success: true, user: record.user, token };
}

/**
 * Mock registration — stores user in memory for subsequent mock logins.
 */
export async function mockRegister(payload) {
  await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY));

  const { name, email, password, role } = payload;
  const normalizedEmail = email.trim().toLowerCase();
  const regKey = `${normalizedEmail}_${role}`;

  if (role === 'admin') {
    return { success: false, error: 'Admin accounts cannot be self-registered.' };
  }

  if (!ROLES.find((r) => r.id === role)) {
    return { success: false, error: 'Invalid role selected.' };
  }

  if (registeredUsers.has(regKey)) {
    return { success: false, error: 'Email already registered for this role.' };
  }

  const demoRecord = MOCK_USERS[role];
  if (demoRecord && normalizedEmail === demoRecord.email.toLowerCase()) {
    return { success: false, error: 'Email already registered.' };
  }

  const user = {
    id: `usr_${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    role,
    avatar: null,
    ...(payload.college && { college: payload.college }),
    ...(payload.institution_id && { institution_id: payload.institution_id }),
    ...(payload.institution_name && { institution_name: payload.institution_name }),
    ...(payload.organization && { organization: payload.organization }),
    ...(payload.institution && { institution: payload.institution }),
    ...(payload.department && { department: payload.department }),
    ...(payload.designation && { designation: payload.designation }),
    ...(payload.expertise && { expertise: payload.expertise }),
    ...(role === 'student' && { profileCompleteness: 25 }),
  };

  registeredUsers.set(regKey, { password, user });
  const token = generateMockToken(user);
  return { success: true, user, token };
}

/**
 * Get demo credentials hint for a given role.
 */
export function getDemoCredentials(role) {
  const record = MOCK_USERS[role];
  if (!record) return null;
  return { email: record.email, password: record.password };
}

/**
 * Get all roles with their metadata (used in RoleSelectionPage).
 */
export const ROLES = [
  {
    id: 'student',
    label: 'Student',
    description: 'Access AI skill assessments, job matching, mock interviews and your career roadmap.',
    color: 'blue',
    gradient: 'from-blue-500 to-cyan-500',
    border: 'border-blue-500/40',
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    dashboardPath: '/student/dashboard',
    functional: true,
  },
  {
    id: 'company',
    label: 'Company / Industry',
    description: 'Post opportunities, discover AI-matched candidates and manage recruitment pipelines.',
    color: 'indigo',
    gradient: 'from-indigo-500 to-purple-500',
    border: 'border-indigo-500/40',
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    dashboardPath: '/dashboard/company',
    functional: true,
  },
  {
    id: 'academician',
    label: 'Academician / Faculty',
    description: 'Monitor student progress, map curriculum gaps and collaborate with industry.',
    color: 'purple',
    gradient: 'from-purple-500 to-pink-500',
    border: 'border-purple-500/40',
    bg: 'bg-purple-500/10',
    text: 'text-purple-400',
    dashboardPath: '/dashboard/academician',
    functional: true,
  },
  {
    id: 'institution',
    label: 'Institution / College',
    description: 'Manage departments, track placement analytics and generate compliance reports.',
    color: 'cyan',
    gradient: 'from-cyan-500 to-teal-500',
    border: 'border-cyan-500/40',
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-400',
    dashboardPath: '/institution/dashboard',
    functional: true,
  },
  {
    id: 'admin',
    label: 'Platform Administrator',
    description: 'Manage users, skills, assessments, verifications, moderation, and platform configuration.',
    color: 'rose',
    gradient: 'from-rose-500 to-orange-600',
    border: 'border-rose-500/40',
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    dashboardPath: '/admin/dashboard',
    functional: true,
  },
  {
    id: 'mentor',
    label: 'Industry Mentor',
    description: 'Guide students, conduct mentorship sessions and provide real-world career insights.',
    color: 'amber',
    gradient: 'from-amber-500 to-orange-500',
    border: 'border-amber-500/40',
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    dashboardPath: '/dashboard/mentor',
    functional: false,
  },
];

export const INSTITUTION_FACULTY_PORTAL = {
  id: 'institution-faculty',
  label: 'Institution / Faculty',
  description: 'Manage placement analytics, departments, and faculty collaboration with industry.',
  color: 'cyan',
  gradient: 'from-cyan-500 to-purple-500',
  border: 'border-cyan-500/40',
  bg: 'bg-cyan-500/10',
  text: 'text-cyan-400',
  subRoles: ['institution', 'academician'],
  functional: true,
};

/** Roles exposed on the public login portal (student, institution/faculty, company). */
export const LOGIN_PORTAL_ROLES = [
  ROLES.find((r) => r.id === 'student'),
  INSTITUTION_FACULTY_PORTAL,
  ROLES.find((r) => r.id === 'company'),
].filter(Boolean);

export const LOGIN_PORTAL_ROLE_IDS = ['student', 'company', 'institution', 'academician'];

/** Direct login URLs allowed off-portal (e.g. admin bookmark, e2e). */
export const ALLOWED_LOGIN_ROLE_IDS = [...LOGIN_PORTAL_ROLE_IDS, 'admin'];

export function isLoginPortalRole(roleId) {
  return roleId === 'institution-faculty' || LOGIN_PORTAL_ROLE_IDS.includes(roleId);
}

export function isLoginAllowedRole(roleId) {
  return roleId === 'institution-faculty' || ALLOWED_LOGIN_ROLE_IDS.includes(roleId);
}

export function getRoleMeta(roleId) {
  if (roleId === 'institution-faculty') return INSTITUTION_FACULTY_PORTAL;
  return ROLES.find((r) => r.id === roleId);
}

/**
 * Get dashboard path for a given role.
 */
export function getDashboardPath(role) {
  const record = ROLES.find((r) => r.id === role);
  return record?.dashboardPath || `/dashboard/${role}`;
}
