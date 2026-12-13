/**
 * Curated photography (Unsplash, free to use) for marketing and empty states.
 * `imageUrl` returns a CDN-resized, auto-formatted URL so pages only download what they show.
 */
const aiRecruitmentOffice = '/images/landing/ai-recruitment-office.jpg';
const humanRobotFistBump = '/images/landing/human-robot-fist-bump.jpg';
const employeeAuth = '/images/auth/employee-login.jpg';
const employerAuth = '/images/auth/employer-login.jpg';

const PHOTOS = {
  studentsCollaborating: '1522202176988-66273c2fd55f',
  studentsTeam: '1543269865-cbf427effbad',
  studentsStudying: '1523240795612-9a054b0db644',
  graduation: '1541339907198-e08756dedf3f',
  developersPairing: '1531482615713-2afd69097998',
  employersHighFive: '1600880292203-757bb62b4baf',
  officeWorkshop: '1552664730-d307ca884978',
  lectureHall: '1524178232363-1fb2b075b655',
  guestTalk: '1556761175-5973dc0f32e7',
  professionalPortrait: '1573496359142-b8d87734a5a2',
  laptopMeeting: '1517245386807-bb43f82c33c4',
  codingDesk: '1580894894513-541e068a3e2b',
};

export function imageUrl(key, { w = 800, h, q = 70 } = {}) {
  const id = PHOTOS[key];
  if (!id) return '';
  const size = h ? `&h=${h}` : '';
  return `https://images.unsplash.com/photo-${id}?w=${w}${size}&q=${q}&auto=format&fit=crop`;
}

export const MEDIA = {
  hero: [
    { src: aiRecruitmentOffice, alt: 'AI assistant helping students and a recruiter shortlist candidates' },
    { src: humanRobotFistBump, alt: 'Student fist-bumping a friendly AI assistant at his desk' },
    { key: 'employersHighFive', alt: 'Hiring team celebrating a successful hire' },
    { key: 'graduation', alt: 'Graduates throwing caps in the air' },
  ],
  roles: {
    student: { key: 'studentsTeam', alt: 'Students working together' },
    company: { key: 'officeWorkshop', alt: 'Industry team planning in an office' },
  },
  about: { key: 'guestTalk', alt: 'Industry expert speaking to students' },
  auth: { key: 'studentsCollaborating', alt: 'Students collaborating on laptops' },
  authByRole: {
    student: { src: employeeAuth, alt: 'Employee AI Assistant — Find. Prepare. Get Hired.' },
    company: { src: employerAuth, alt: 'Employer AI Assistant — Screen. Shortlist. Hire.' },
  },
};
