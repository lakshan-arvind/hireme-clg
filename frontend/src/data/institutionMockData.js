/**
 * institutionMockData.js
 * Single source of truth for Institution Portal mock data.
 * Aligned with studentMockData.js and companyMockData.js for data consistency.
 */

import { CANDIDATES_PIPELINE, INDUSTRY_ANALYTICS, POSTED_OPPORTUNITIES } from './companyMockData';
import { STUDENT, SKILLS, SKILL_GAPS } from './studentMockData';

export const INSTITUTION_PROFILE = {
  id: 'inst_001',
  name: 'National Institute of Technology',
  shortName: 'NIT',
  logo: '🏛️',
  location: 'Trichy, Tamil Nadu',
  type: 'Engineering & Technology',
  departments: ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Electrical'],
  contactEmail: 'placement@nitt.edu',
  placementOfficer: 'Dr. Rajesh Kumar',
};

export const INSTITUTION_STUDENTS = [
  {
    id: 'stu_001',
    name: 'Rahul Sharma',
    email: 'student@hireme.ai',
    department: 'Computer Science',
    year: '3rd Year',
    rollNo: 'CS21B001',
    skillScore: 78,
    assessmentStatus: 'Completed',
    placementReadiness: 'Nearly Ready',
    readinessScore: 72,
    internshipStatus: 'Active',
    placementStatus: 'In Pipeline',
    skills: ['Python', 'React', 'Machine Learning', 'FastAPI', 'SQL'],
    education: STUDENT.degree,
    careerGoal: STUDENT.careerGoal.role,
    targetRole: STUDENT.careerGoal.role,
    targetCompanies: STUDENT.careerGoal.targetCompanies,
    skillDetails: [
      ...SKILLS.technical.slice(0, 6).map((s) => ({
        skill: s.name,
        proficiency: s.level,
        verification: s.verified ? 'Assessment Verified' : 'Self Declared',
        evidence: s.verified ? 'HireMe Skill Assessment' : 'Self-reported profile',
      })),
    ],
    assessments: [
      { type: 'Technical Skills', score: 82, strengths: ['Python', 'ML'], weaknesses: ['System Design'], attempts: 2 },
      { type: 'Aptitude', score: 76, strengths: ['Logical Reasoning'], weaknesses: ['Speed'], attempts: 1 },
    ],
    skillGaps: SKILL_GAPS.slice(0, 4).map((g) => ({
      skill: g.skill,
      currentProficiency: g.current,
      requiredProficiency: g.required,
      severity: g.severity === 'critical' ? 'Critical' : g.severity === 'moderate' ? 'High' : 'Medium',
      recommendedAction: g.recommendation,
    })),
    experience: {
      internships: [{ company: 'TechCorp AI Labs', role: 'ML Intern', duration: '2 months', status: 'Active' }],
      apprenticeships: [],
      projects: [{ name: 'AI Resume Parser', company: 'Self', status: 'Completed' }],
      training: [{ name: 'AWS Cloud Practitioner Prep', provider: 'NPTEL', status: 'In Progress' }],
      certifications: ['NPTEL Elite — Python for Data Science'],
    },
    readinessDetails: {
      score: 72,
      explanation: 'Strong technical foundation with minor gaps in System Design and Cloud. Resume updated; interview prep recommended.',
      resumeStatus: 'Updated',
      interviewScore: 74,
      recommendedActions: ['Complete System Design course', 'Practice mock interviews', 'Obtain AWS certification'],
    },
    placementHistory: [],
  },
  {
    id: 'stu_002',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@iitb.ac.in',
    department: 'Computer Science',
    year: '4th Year',
    rollNo: 'CS20B045',
    skillScore: 92,
    assessmentStatus: 'Completed',
    placementReadiness: 'Ready',
    readinessScore: 94,
    internshipStatus: 'Completed',
    placementStatus: 'In Pipeline',
    skills: ['Python', 'C++', 'TensorFlow', 'System Design', 'Kubernetes'],
    education: 'B.Tech CS, IIT Bombay (CGPA 9.2)',
    careerGoal: 'Software Engineer — AI & Cloud',
    targetRole: 'Software Engineer',
    targetCompanies: ['Google', 'Microsoft', 'Amazon'],
    skillDetails: [
      { skill: 'Python', proficiency: 95, verification: 'Assessment Verified', evidence: 'HireMe + Google OA' },
      { skill: 'System Design', proficiency: 88, verification: 'Industry Verified', evidence: 'Google Interview Panel' },
      { skill: 'TensorFlow', proficiency: 90, verification: 'Certification Verified', evidence: 'Google Cloud Certified' },
    ],
    assessments: [{ type: 'Technical', score: 92, strengths: ['DSA', 'ML'], weaknesses: ['Kubernetes depth'], attempts: 1 }],
    skillGaps: [{ skill: 'Kubernetes', currentProficiency: 65, requiredProficiency: 80, severity: 'Medium', recommendedAction: 'Cloud DevOps Bootcamp' }],
    experience: {
      internships: [{ company: 'IISc Bangalore', role: 'ML Research Intern', duration: '3 months', status: 'Completed' }],
      apprenticeships: [],
      projects: [{ name: 'Distributed Vector Search Engine', company: 'Academic', status: 'Completed' }],
      training: [],
      certifications: ['Google Cloud Associate Cloud Engineer'],
    },
    readinessDetails: { score: 94, explanation: 'Highly placement-ready with verified industry skills.', resumeStatus: 'Verified', interviewScore: 90, recommendedActions: ['Finalize offer negotiations'] },
    placementHistory: [{ company: 'Google India', role: 'Software Engineer', stage: 'Interview', date: 'Sep 2026' }],
  },
  {
    id: 'stu_003',
    name: 'Ananya Verma',
    email: 'ananya.v@iisc.ac.in',
    department: 'Computer Science',
    year: '2nd Year (M.Tech)',
    rollNo: 'AI22M012',
    skillScore: 95,
    assessmentStatus: 'Completed',
    placementReadiness: 'Ready',
    readinessScore: 97,
    internshipStatus: 'Active',
    placementStatus: 'Placed',
    skills: ['PyTorch', 'Deep Learning', 'NLP', 'Transformers', 'Python'],
    education: 'M.Tech AI, IISc Bangalore (CGPA 9.6)',
    careerGoal: 'ML Research Scientist',
    targetRole: 'ML Research Intern',
    targetCompanies: ['Google Research', 'DeepMind', 'Microsoft Research'],
    skillDetails: [
      { skill: 'PyTorch', proficiency: 98, verification: 'Industry Verified', evidence: 'EMNLP Paper Submission' },
      { skill: 'NLP', proficiency: 96, verification: 'Assessment Verified', evidence: 'HireMe Assessment' },
    ],
    assessments: [{ type: 'Research Aptitude', score: 95, strengths: ['NLP', 'Transformers'], weaknesses: [], attempts: 1 }],
    skillGaps: [],
    experience: {
      internships: [{ company: 'Microsoft Research India', role: 'Research Fellow', duration: '6 months', status: 'Completed' }],
      apprenticeships: [],
      projects: [{ name: 'IndicTransformer NMT', company: 'Research', status: 'Completed' }],
      training: [],
      certifications: ['NVIDIA Deep Learning Specialist'],
    },
    readinessDetails: { score: 97, explanation: 'Production-ready research profile with industry offer.', resumeStatus: 'Verified', interviewScore: 96, recommendedActions: ['Complete internship onboarding'] },
    placementHistory: [{ company: 'Google Research India', role: 'ML Research Intern', stage: 'Placed', date: 'Sep 2026' }],
  },
  {
    id: 'stu_004',
    name: 'Rohan Deshmukh',
    email: 'rohan.d@vjti.ac.in',
    department: 'Computer Science',
    year: '4th Year',
    rollNo: 'CE21B078',
    skillScore: 85,
    assessmentStatus: 'Completed',
    placementReadiness: 'Nearly Ready',
    readinessScore: 88,
    internshipStatus: 'Applied',
    placementStatus: 'In Pipeline',
    skills: ['Linux', 'Docker', 'Python', 'Kubernetes', 'GCP'],
    education: 'B.E. Computer Engineering, VJTI Mumbai (CGPA 8.4)',
    careerGoal: 'Cloud DevOps Engineer',
    targetRole: 'Cloud Apprentice',
    targetCompanies: ['Google Cloud', 'AWS', 'Flipkart'],
    skillDetails: [
      { skill: 'Docker', proficiency: 88, verification: 'Certification Verified', evidence: 'Docker Certified Associate' },
      { skill: 'Kubernetes', proficiency: 82, verification: 'Assessment Verified', evidence: 'HireMe Assessment' },
    ],
    assessments: [{ type: 'DevOps Practical', score: 85, strengths: ['Linux', 'Docker'], weaknesses: ['Terraform'], attempts: 1 }],
    skillGaps: [{ skill: 'Terraform', currentProficiency: 55, requiredProficiency: 75, severity: 'High', recommendedAction: 'Infrastructure as Code Workshop' }],
    experience: {
      internships: [],
      apprenticeships: [{ company: 'Google India', role: 'Cloud DevOps Apprentice', duration: '12 months', status: 'Applied' }],
      projects: [{ name: 'K8s Auto-scaler on GCP', company: 'Academic', status: 'Completed' }],
      training: [{ name: 'GCP Digital Leader', provider: 'Google', status: 'Completed' }],
      certifications: ['Google Cloud Digital Leader', 'Docker Certified Associate'],
    },
    readinessDetails: { score: 88, explanation: 'Strong DevOps foundation; needs Terraform exposure.', resumeStatus: 'Updated', interviewScore: 84, recommendedActions: ['Terraform hands-on lab', 'Mock DevOps interview'] },
    placementHistory: [{ company: 'Google India', role: 'Cloud Apprentice', stage: 'Shortlisted', date: 'Sep 2026' }],
  },
  {
    id: 'stu_005',
    name: 'Priya Iyer',
    email: 'priya.iyer@nitt.edu',
    department: 'Information Technology',
    year: '4th Year',
    rollNo: 'IT21B034',
    skillScore: 89,
    assessmentStatus: 'Completed',
    placementReadiness: 'Ready',
    readinessScore: 91,
    internshipStatus: 'Active',
    placementStatus: 'In Pipeline',
    skills: ['Python', 'LangChain', 'React', 'REST APIs', 'Vector DBs'],
    education: 'B.Tech IT, NIT Trichy (CGPA 8.9)',
    careerGoal: 'Full-Stack AI Engineer',
    targetRole: 'GenAI Live Project',
    targetCompanies: ['Google', 'Freshworks', 'Zoho'],
    skillDetails: [
      { skill: 'LangChain', proficiency: 90, verification: 'Industry Verified', evidence: 'GitHub Portfolio (200+ stars)' },
      { skill: 'React.js', proficiency: 88, verification: 'Assessment Verified', evidence: 'HireMe Assessment' },
    ],
    assessments: [{ type: 'Full-Stack + GenAI', score: 89, strengths: ['React', 'LLM APIs'], weaknesses: ['LlamaIndex'], attempts: 1 }],
    skillGaps: [{ skill: 'LlamaIndex', currentProficiency: 60, requiredProficiency: 75, severity: 'Low', recommendedAction: 'GenAI Framework Comparison Module' }],
    experience: {
      internships: [{ company: 'Freshworks', role: 'Web Dev Intern', duration: '2 months', status: 'Completed' }],
      apprenticeships: [],
      projects: [{ name: 'DocuQuery PDF Assistant', company: 'Self', status: 'In Progress' }],
      training: [{ name: 'GenAI Fundamentals', provider: 'HireMe', status: 'Completed' }],
      certifications: ['freeCodeCamp Full Stack', 'GenAI Fundamentals Certificate'],
    },
    readinessDetails: { score: 91, explanation: 'Excellent GenAI portfolio; strong placement candidate.', resumeStatus: 'Verified', interviewScore: 88, recommendedActions: ['Complete live project submission'] },
    placementHistory: [{ company: 'Google India', role: 'GenAI Live Project', stage: 'Screening', date: 'Sep 2026' }],
  },
  {
    id: 'stu_006',
    name: 'Karan Patel',
    email: 'karan.patel@bits-pilani.ac.in',
    department: 'Computer Science',
    year: '4th Year',
    rollNo: 'CS20B112',
    skillScore: 98,
    assessmentStatus: 'Completed',
    placementReadiness: 'Ready',
    readinessScore: 98,
    internshipStatus: 'Completed',
    placementStatus: 'Placed',
    skills: ['Python', 'C++', 'System Design', 'Kubernetes', 'TensorFlow'],
    education: 'B.Tech CS, BITS Pilani (CGPA 9.8)',
    careerGoal: 'Software Engineer',
    targetRole: 'Software Engineer — AI & Cloud',
    targetCompanies: ['Google', 'Microsoft'],
    skillDetails: [
      { skill: 'System Design', proficiency: 96, verification: 'Industry Verified', evidence: 'Google Final Interview' },
      { skill: 'DSA', proficiency: 100, verification: 'Assessment Verified', evidence: 'ACM ICPC Regional Finalist' },
    ],
    assessments: [{ type: 'Algorithmic + System Design', score: 98, strengths: ['All areas'], weaknesses: [], attempts: 1 }],
    skillGaps: [],
    experience: {
      internships: [{ company: 'Microsoft', role: 'SWE Intern', duration: '3 months', status: 'Completed' }],
      apprenticeships: [],
      projects: [{ name: 'Distributed Shared Memory Engine', company: 'Academic', status: 'Completed' }],
      training: [],
      certifications: ['AWS Solutions Architect'],
    },
    readinessDetails: { score: 98, explanation: 'Top-tier candidate with confirmed placement offer.', resumeStatus: 'Verified', interviewScore: 97, recommendedActions: ['Onboarding preparation'] },
    placementHistory: [{ company: 'Google India', role: 'Software Engineer', stage: 'Placed', date: 'Aug 2026' }],
  },
  {
    id: 'stu_007',
    name: 'Sneha Reddy',
    email: 'sneha.reddy@nitt.edu',
    department: 'Electronics',
    year: '3rd Year',
    rollNo: 'EC22B056',
    skillScore: 62,
    assessmentStatus: 'Partial',
    placementReadiness: 'Needs Improvement',
    readinessScore: 58,
    internshipStatus: 'Not Applied',
    placementStatus: 'Not Applied',
    skills: ['C', 'Embedded Systems', 'MATLAB', 'IoT'],
    education: 'B.Tech Electronics, NIT Trichy (CGPA 7.2)',
    careerGoal: 'Embedded Systems Engineer',
    targetRole: 'Embedded Engineer',
    targetCompanies: ['Intel', 'Texas Instruments', 'Bosch'],
    skillDetails: [
      { skill: 'Embedded C', proficiency: 70, verification: 'Self Declared', evidence: 'Course projects' },
      { skill: 'IoT', proficiency: 55, verification: 'Self Declared', evidence: 'Lab work' },
    ],
    assessments: [{ type: 'Technical', score: 62, strengths: ['C programming'], weaknesses: ['Communication', 'Industry exposure'], attempts: 1 }],
    skillGaps: [
      { skill: 'Communication Skills', currentProficiency: 55, requiredProficiency: 80, severity: 'Critical', recommendedAction: 'Soft Skills Workshop' },
      { skill: 'Industry IoT Protocols', currentProficiency: 45, requiredProficiency: 70, severity: 'High', recommendedAction: 'IoT Industry Bootcamp' },
    ],
    experience: { internships: [], apprenticeships: [], projects: [{ name: 'Smart Home Controller', company: 'Academic', status: 'Completed' }], training: [], certifications: [] },
    readinessDetails: { score: 58, explanation: 'Needs industry exposure and soft skills development before placement season.', resumeStatus: 'Draft', interviewScore: null, recommendedActions: ['Complete skill assessments', 'Apply for internships', 'Attend communication workshop'] },
    placementHistory: [],
  },
  {
    id: 'stu_008',
    name: 'Vikram Singh',
    email: 'vikram.singh@nitt.edu',
    department: 'Mechanical',
    year: '4th Year',
    rollNo: 'ME21B023',
    skillScore: 71,
    assessmentStatus: 'Completed',
    placementReadiness: 'Nearly Ready',
    readinessScore: 74,
    internshipStatus: 'Completed',
    placementStatus: 'In Pipeline',
    skills: ['AutoCAD', 'SolidWorks', 'Python', 'FEA', 'Manufacturing'],
    education: 'B.Tech Mechanical, NIT Trichy (CGPA 8.1)',
    careerGoal: 'Design Engineer',
    targetRole: 'Mechanical Design Engineer',
    targetCompanies: ['Tata Motors', 'Mahindra', 'Siemens'],
    skillDetails: [
      { skill: 'SolidWorks', proficiency: 85, verification: 'Certification Verified', evidence: 'CSWA Certification' },
      { skill: 'FEA', proficiency: 72, verification: 'Assessment Verified', evidence: 'HireMe Domain Assessment' },
    ],
    assessments: [{ type: 'Domain Technical', score: 71, strengths: ['CAD', 'Design'], weaknesses: ['Python automation'], attempts: 1 }],
    skillGaps: [{ skill: 'Python for Automation', currentProficiency: 50, requiredProficiency: 70, severity: 'Medium', recommendedAction: 'Engineering Python Module' }],
    experience: {
      internships: [{ company: 'Tata Motors', role: 'Design Intern', duration: '2 months', status: 'Completed' }],
      apprenticeships: [],
      projects: [{ name: 'EV Chassis Optimization', company: 'Academic', status: 'Completed' }],
      training: [{ name: 'Advanced FEA', provider: 'NPTEL', status: 'Completed' }],
      certifications: ['SolidWorks Associate (CSWA)'],
    },
    readinessDetails: { score: 74, explanation: 'Good domain skills with internship experience; minor automation gap.', resumeStatus: 'Updated', interviewScore: 70, recommendedActions: ['Python automation course', 'Mock HR interviews'] },
    placementHistory: [{ company: 'Tata Motors', role: 'Design Engineer', stage: 'Interview', date: 'Sep 2026' }],
  },
  {
    id: 'stu_009',
    name: 'Meera Nair',
    email: 'meera.nair@nitt.edu',
    department: 'Computer Science',
    year: '2nd Year',
    rollNo: 'CS23B019',
    skillScore: 45,
    assessmentStatus: 'Not Started',
    placementReadiness: 'Not Ready',
    readinessScore: 38,
    internshipStatus: 'Not Applied',
    placementStatus: 'Not Applied',
    skills: ['C', 'Java', 'HTML'],
    education: 'B.Tech CS, NIT Trichy (CGPA 6.8)',
    careerGoal: 'Software Developer',
    targetRole: 'Junior Developer',
    targetCompanies: ['TCS', 'Infosys', 'Wipro'],
    skillDetails: [
      { skill: 'Java', proficiency: 50, verification: 'Self Declared', evidence: 'Coursework' },
      { skill: 'C', proficiency: 55, verification: 'Self Declared', evidence: 'Coursework' },
    ],
    assessments: [],
    skillGaps: [
      { skill: 'Data Structures', currentProficiency: 35, requiredProficiency: 70, severity: 'Critical', recommendedAction: 'DSA Foundations — 8 weeks' },
      { skill: 'Python', currentProficiency: 20, requiredProficiency: 65, severity: 'Critical', recommendedAction: 'Python for Engineers' },
    ],
    experience: { internships: [], apprenticeships: [], projects: [], training: [], certifications: [] },
    readinessDetails: { score: 38, explanation: 'Early-stage student requiring foundational skill development.', resumeStatus: 'Not Created', interviewScore: null, recommendedActions: ['Complete initial skill assessment', 'Enroll in DSA course', 'Build first project'] },
    placementHistory: [],
  },
  {
    id: 'stu_010',
    name: 'Arjun Menon',
    email: 'arjun.menon@nitt.edu',
    department: 'Information Technology',
    year: '3rd Year',
    rollNo: 'IT22B041',
    skillScore: 76,
    assessmentStatus: 'Completed',
    placementReadiness: 'Nearly Ready',
    readinessScore: 79,
    internshipStatus: 'Active',
    placementStatus: 'Not Applied',
    skills: ['Java', 'Spring Boot', 'React', 'MySQL', 'AWS Basics'],
    education: 'B.Tech IT, NIT Trichy (CGPA 8.3)',
    careerGoal: 'Full Stack Developer',
    targetRole: 'Full Stack Developer',
    targetCompanies: ['Flipkart', 'Zomato', 'PhonePe'],
    skillDetails: [
      { skill: 'Spring Boot', proficiency: 78, verification: 'Assessment Verified', evidence: 'HireMe Assessment' },
      { skill: 'React', proficiency: 75, verification: 'Assessment Verified', evidence: 'HireMe Assessment' },
    ],
    assessments: [{ type: 'Full-Stack', score: 76, strengths: ['Backend', 'APIs'], weaknesses: ['System Design'], attempts: 1 }],
    skillGaps: [{ skill: 'System Design', currentProficiency: 48, requiredProficiency: 75, severity: 'High', recommendedAction: 'System Design for Web Apps' }],
    experience: {
      internships: [{ company: 'PhonePe', role: 'Backend Intern', duration: '2 months', status: 'Active' }],
      apprenticeships: [],
      projects: [{ name: 'E-commerce Microservices', company: 'Academic', status: 'Completed' }],
      training: [{ name: 'Spring Boot Advanced', provider: 'Udemy', status: 'In Progress' }],
      certifications: [],
    },
    readinessDetails: { score: 79, explanation: 'Solid full-stack skills with active internship; system design gap to address.', resumeStatus: 'Updated', interviewScore: 72, recommendedActions: ['System design prep', 'Complete internship evaluation'] },
    placementHistory: [],
  },
];

// ── Derived KPIs ─────────────────────────────────────────────────
const readinessCounts = INSTITUTION_STUDENTS.reduce(
  (acc, s) => {
    const key = s.placementReadiness.replace(' ', '');
    if (s.placementReadiness === 'Ready') acc.ready += 1;
    else if (s.placementReadiness === 'Nearly Ready') acc.nearlyReady += 1;
    else if (s.placementReadiness === 'Needs Improvement') acc.needsImprovement += 1;
    else acc.notReady += 1;
    return acc;
  },
  { ready: 0, nearlyReady: 0, needsImprovement: 0, notReady: 0 }
);

export const INSTITUTION_STATS = {
  totalStudents: INSTITUTION_STUDENTS.length,
  activeStudents: INSTITUTION_STUDENTS.filter((s) => s.year !== 'Alumni').length,
  assessedStudents: INSTITUTION_STUDENTS.filter((s) => s.assessmentStatus === 'Completed').length,
  completeProfiles: INSTITUTION_STUDENTS.filter((s) => s.readinessDetails.resumeStatus !== 'Not Created' && s.readinessDetails.resumeStatus !== 'Draft').length,
  averageSkillScore: Math.round(INSTITUTION_STUDENTS.reduce((sum, s) => sum + s.skillScore, 0) / INSTITUTION_STUDENTS.length),
  placementReady: readinessCounts.ready,
  nearlyReady: readinessCounts.nearlyReady,
  needsImprovement: readinessCounts.needsImprovement,
  notReady: readinessCounts.notReady,
  activeInternships: INSTITUTION_STUDENTS.filter((s) => s.internshipStatus === 'Active').length,
  activeApprenticeships: 2,
  activeProjects: 4,
  studentsEngaged: INSTITUTION_STUDENTS.filter((s) => ['Active', 'Completed', 'Applied'].includes(s.internshipStatus)).length,
  studentsPlaced: INSTITUTION_STUDENTS.filter((s) => s.placementStatus === 'Placed').length,
  placementRate: `${Math.round((INSTITUTION_STUDENTS.filter((s) => s.placementStatus === 'Placed').length / INSTITUTION_STUDENTS.length) * 100)}%`,
  participatingCompanies: 12,
  activeRecruitmentDrives: POSTED_OPPORTUNITIES.filter((o) => o.status === 'Active').length,
};

export const DASHBOARD_CHARTS = {
  skillDistribution: [
    { skill: 'Python', proficiency: 82, students: 8 },
    { skill: 'React / Web', proficiency: 74, students: 6 },
    { skill: 'Machine Learning', proficiency: 68, students: 5 },
    { skill: 'System Design', proficiency: 52, students: 4 },
    { skill: 'Cloud / DevOps', proficiency: 58, students: 5 },
    { skill: 'Java / Spring', proficiency: 65, students: 4 },
  ],
  placementReadiness: [
    { category: 'Ready', count: readinessCounts.ready, color: 'from-emerald-500 to-teal-600' },
    { category: 'Nearly Ready', count: readinessCounts.nearlyReady, color: 'from-blue-500 to-indigo-600' },
    { category: 'Needs Improvement', count: readinessCounts.needsImprovement, color: 'from-amber-500 to-orange-600' },
    { category: 'Not Ready', count: readinessCounts.notReady, color: 'from-rose-500 to-red-600' },
  ],
  placementTrends: [
    { period: 'Jan 2026', placed: 1 },
    { period: 'Feb 2026', placed: 0 },
    { period: 'Mar 2026', placed: 2 },
    { period: 'Apr 2026', placed: 1 },
    { period: 'May 2026', placed: 2 },
    { period: 'Jun 2026', placed: 1 },
    { period: 'Jul 2026', placed: 3 },
    { period: 'Aug 2026', placed: 2 },
    { period: 'Sep 2026', placed: 2 },
  ],
  participationStatus: [
    { status: 'Active', count: 5, color: 'bg-emerald-500' },
    { status: 'Completed', count: 8, color: 'bg-blue-500' },
    { status: 'Pending', count: 3, color: 'bg-amber-500' },
    { status: 'Withdrawn', count: 1, color: 'bg-rose-500' },
  ],
};

export const INSTITUTION_SKILL_GAPS = [
  { skill: 'System Design', studentsAffected: 6, percentageAffected: 60, avgCurrentProficiency: 52, requiredProficiency: 80, severity: 'Critical', industryDemand: 90, recommendedTraining: 'System Design for Engineers — 4 weeks', priority: 'Critical' },
  { skill: 'Cloud Architecture (AWS/GCP)', studentsAffected: 5, percentageAffected: 50, avgCurrentProficiency: 55, requiredProficiency: 75, severity: 'High', industryDemand: 85, recommendedTraining: 'Cloud Practitioner Bootcamp', priority: 'High' },
  { skill: 'Communication Skills', studentsAffected: 4, percentageAffected: 40, avgCurrentProficiency: 62, requiredProficiency: 85, severity: 'High', industryDemand: 78, recommendedTraining: 'Technical Communication Workshop', priority: 'High' },
  { skill: 'MLOps / Model Deployment', studentsAffected: 3, percentageAffected: 30, avgCurrentProficiency: 45, requiredProficiency: 70, severity: 'Critical', industryDemand: 72, recommendedTraining: 'MLOps Foundations', priority: 'Critical' },
  { skill: 'Data Structures & Algorithms', studentsAffected: 2, percentageAffected: 20, avgCurrentProficiency: 58, requiredProficiency: 80, severity: 'Medium', industryDemand: 95, recommendedTraining: 'DSA Intensive — 8 weeks', priority: 'Medium' },
  { skill: 'Terraform / IaC', studentsAffected: 2, percentageAffected: 20, avgCurrentProficiency: 50, requiredProficiency: 75, severity: 'Medium', industryDemand: 68, recommendedTraining: 'Infrastructure as Code Workshop', priority: 'Low' },
];

export const TRAINING_PROGRAMS = [
  { id: 'tr_001', name: 'System Design for Engineers', skills: ['System Design', 'Scalability'], targetStudents: 45, provider: 'Dr. Ananya Mehta + Industry Mentor', duration: '4 weeks', schedule: 'Oct 1 – Oct 28, 2026', capacity: 50, status: 'Upcoming', completionRate: null, avgImprovement: null, type: 'Recommended' },
  { id: 'tr_002', name: 'AWS Cloud Practitioner Bootcamp', skills: ['AWS', 'Cloud Architecture'], targetStudents: 30, provider: 'NPTEL + AWS Educate', duration: '2 weeks', schedule: 'Sep 15 – Sep 30, 2026', capacity: 35, status: 'Active', completionRate: '72%', avgImprovement: '+18%', type: 'Existing' },
  { id: 'tr_003', name: 'Technical Communication Workshop', skills: ['Communication', 'Presentation'], targetStudents: 60, provider: 'Placement Cell', duration: '1 week', schedule: 'Aug 10 – Aug 17, 2026', capacity: 60, status: 'Completed', completionRate: '95%', avgImprovement: '+12%', type: 'Completed' },
  { id: 'tr_004', name: 'MLOps Foundations', skills: ['MLOps', 'Docker', 'Kubernetes'], targetStudents: 25, provider: 'Google Cloud + HireMe', duration: '3 weeks', schedule: 'Oct 5 – Oct 26, 2026', capacity: 30, status: 'Upcoming', completionRate: null, avgImprovement: null, type: 'Recommended' },
  { id: 'tr_005', name: 'GenAI Application Development', skills: ['LangChain', 'Python', 'React'], targetStudents: 40, provider: 'Industry Partner — Google', duration: '2 weeks', schedule: 'Sep 1 – Sep 14, 2026', capacity: 40, status: 'Completed', completionRate: '88%', avgImprovement: '+22%', type: 'Completed' },
];

export const INSTITUTION_INTERNSHIPS = [
  { id: 'int_001', student: 'Rahul Sharma', studentId: 'stu_001', company: 'TechCorp AI Labs', role: 'ML Intern', startDate: 'Aug 1, 2026', endDate: 'Oct 31, 2026', status: 'Active', mentor: 'Dr. Rajesh Kumar', progress: 65, evaluation: 'Good progress on model pipeline', completion: 'In Progress' },
  { id: 'int_002', student: 'Ananya Verma', studentId: 'stu_003', company: 'Google Research India', role: 'ML Research Intern', startDate: 'Jan 5, 2027', endDate: 'Jun 30, 2027', status: 'Selected', mentor: 'Dr. Ananya Mehta', progress: 0, evaluation: 'Pending start', completion: 'Not Started' },
  { id: 'int_003', student: 'Priya Iyer', studentId: 'stu_005', company: 'Google India', role: 'GenAI Live Project', startDate: 'Oct 1, 2026', endDate: 'Dec 31, 2026', status: 'Active', mentor: 'Dr. Rajesh Kumar', progress: 40, evaluation: 'Strong initial submission', completion: 'In Progress' },
  { id: 'int_004', student: 'Arjun Menon', studentId: 'stu_010', company: 'PhonePe', role: 'Backend Intern', startDate: 'Jul 1, 2026', endDate: 'Sep 30, 2026', status: 'Active', mentor: 'Prof. Suresh Iyer', progress: 80, evaluation: 'Excellent API work', completion: 'In Progress' },
  { id: 'int_005', student: 'Aarav Sharma', studentId: 'stu_002', company: 'IISc Bangalore', role: 'ML Research Intern', startDate: 'May 1, 2026', endDate: 'Jul 31, 2026', status: 'Completed', mentor: 'Dr. Ananya Mehta', progress: 100, evaluation: 'Outstanding research output', completion: 'Completed' },
  { id: 'int_006', student: 'Vikram Singh', studentId: 'stu_008', company: 'Tata Motors', role: 'Design Intern', startDate: 'Jun 1, 2026', endDate: 'Jul 31, 2026', status: 'Completed', mentor: 'Prof. Ramesh Nair', progress: 100, evaluation: 'Good CAD portfolio', completion: 'Completed' },
  { id: 'int_007', student: 'Rohan Deshmukh', studentId: 'stu_004', company: 'Google India', role: 'Cloud DevOps Apprentice', startDate: 'TBD', endDate: 'TBD', status: 'Applied', mentor: '—', progress: 0, evaluation: '—', completion: 'Pending' },
];

export const INSTITUTION_APPRENTICESHIPS = [
  { id: 'app_001', student: 'Rohan Deshmukh', studentId: 'stu_004', company: 'Google India', role: 'Cloud DevOps Apprentice', duration: '12 months', mentor: 'Sunil Rao (Google)', progress: 0, evaluation: 'Application under review', completion: 'Pending', status: 'Applied' },
  { id: 'app_002', student: 'Arjun Menon', studentId: 'stu_010', company: 'Flipkart', role: 'Full-Stack Apprentice', duration: '6 months', mentor: 'Industry Mentor Pool', progress: 0, evaluation: '—', completion: 'Pending', status: 'Applied' },
  { id: 'app_003', student: 'Karan Patel', studentId: 'stu_006', company: 'Microsoft', role: 'SWE Apprentice', duration: '6 months', mentor: 'Microsoft Campus Lead', progress: 100, evaluation: 'Completed with distinction', completion: 'Completed', status: 'Completed' },
];

export const INSTITUTION_PROJECTS = [
  { id: 'proj_001', project: 'Generative AI Knowledge Assistant', company: 'Google India', students: ['Priya Iyer'], facultyMentor: 'Dr. Rajesh Kumar', startDate: 'Oct 1, 2026', deadline: 'Dec 31, 2026', progress: 40, status: 'In Progress', submission: 'Phase 1 submitted', evaluation: 'Good architecture' },
  { id: 'proj_002', project: 'Campus Placement Analytics Dashboard', company: 'HireMe Platform', students: ['Rahul Sharma', 'Arjun Menon'], facultyMentor: 'Dr. Ananya Mehta', startDate: 'Sep 1, 2026', deadline: 'Oct 1, 2026', progress: 75, status: 'In Progress', submission: 'UI mockups done', evaluation: 'Pending review' },
  { id: 'proj_003', project: 'EV Chassis Optimization', company: 'Tata Motors', students: ['Vikram Singh'], facultyMentor: 'Prof. Ramesh Nair', startDate: 'Jul 1, 2026', deadline: 'Aug 31, 2026', progress: 100, status: 'Completed', submission: 'Final report submitted', evaluation: 'Grade: A' },
  { id: 'proj_004', project: 'Distributed Vector Search Engine', company: 'Academic + Industry', students: ['Aarav Sharma'], facultyMentor: 'Dr. Ananya Mehta', startDate: 'Apr 1, 2026', deadline: 'Jun 30, 2026', progress: 100, status: 'Evaluated', submission: 'Demo + paper draft', evaluation: 'Excellent' },
  { id: 'proj_005', project: 'Smart IoT Campus Monitor', company: 'Bosch India', students: ['Sneha Reddy'], facultyMentor: 'Prof. Lakshmi Devi', startDate: 'Sep 15, 2026', deadline: 'Nov 15, 2026', progress: 15, status: 'Assigned', submission: '—', evaluation: '—' },
];

export const SKILL_ANALYTICS = {
  topSkills: [
    { skill: 'Python', popularity: 80, avgProficiency: 78 },
    { skill: 'React / Web Tech', popularity: 60, avgProficiency: 72 },
    { skill: 'Machine Learning', popularity: 50, avgProficiency: 70 },
    { skill: 'Java / Spring', popularity: 40, avgProficiency: 68 },
    { skill: 'Cloud / DevOps', popularity: 50, avgProficiency: 58 },
  ],
  departmentComparison: [
    { department: 'Computer Science', avgScore: 84, students: 4 },
    { department: 'Information Technology', avgScore: 80, students: 2 },
    { department: 'Electronics', avgScore: 62, students: 1 },
    { department: 'Mechanical', avgScore: 71, students: 1 },
  ],
  emergingSkills: [
    { skill: 'LangChain / GenAI', growth: '+45%', students: 3 },
    { skill: 'MLOps', growth: '+38%', students: 4 },
    { skill: 'Kubernetes', growth: '+32%', students: 5 },
    { skill: 'Vector Databases', growth: '+28%', students: 2 },
  ],
  proficiencyDistribution: [
    { range: '90–100', count: 2 },
    { range: '80–89', count: 3 },
    { range: '70–79', count: 2 },
    { range: '60–69', count: 1 },
    { range: 'Below 60', count: 2 },
  ],
};

export const RECRUITMENT_FUNNEL = {
  stages: CANDIDATES_PIPELINE.reduce(
    (acc, c) => {
      const stage = c.stage;
      acc[stage] = (acc[stage] || 0) + 1;
      return acc;
    },
    { Applied: 0, Screening: 0, Shortlisted: 0, Interview: 0, Selected: 0, Placed: 0 }
  ),
  totalApplications: CANDIDATES_PIPELINE.length + 8,
  shortlisted: CANDIDATES_PIPELINE.filter((c) => ['Shortlisted', 'Interview', 'Selected', 'Placed'].includes(c.stage)).length,
  interviews: CANDIDATES_PIPELINE.filter((c) => ['Interview', 'Selected', 'Placed'].includes(c.stage)).length,
  selected: CANDIDATES_PIPELINE.filter((c) => ['Selected', 'Placed'].includes(c.stage)).length,
  placed: CANDIDATES_PIPELINE.filter((c) => c.stage === 'Placed').length,
  companies: ['Google India', 'TechCorp AI Labs', 'PhonePe', 'Tata Motors', 'Freshworks', 'Microsoft'],
  conversionRates: {
    applicationToShortlist: '38%',
    shortlistToInterview: '50%',
    interviewToSelect: '50%',
    selectToPlace: '83%',
  },
};

export const INDUSTRY_DEMAND = {
  topSkills: INDUSTRY_ANALYTICS.topSkillsDemanded,
  emergingSkills: [
    { skill: 'Generative AI / LLMs', demand: 92, growth: '+55%' },
    { skill: 'MLOps', demand: 78, growth: '+40%' },
    { skill: 'Cloud Native (K8s)', demand: 76, growth: '+35%' },
  ],
  roleDemand: [
    { role: 'Software Engineer', openings: 24, trend: '+12%' },
    { role: 'ML Engineer', openings: 18, trend: '+28%' },
    { role: 'Full Stack Developer', openings: 15, trend: '+8%' },
    { role: 'Cloud DevOps', openings: 12, trend: '+22%' },
    { role: 'Data Scientist', openings: 10, trend: '+15%' },
  ],
  industryDemand: [
    { industry: 'Information Technology', demand: 95 },
    { industry: 'Artificial Intelligence', demand: 88 },
    { industry: 'Cloud Computing', demand: 82 },
    { industry: 'Automotive', demand: 45 },
    { industry: 'FinTech', demand: 72 },
  ],
  recruitmentTrends: INDUSTRY_ANALYTICS.hiringTrends,
  industrySkillMatrix: [
    { industry: 'IT / Software', Python: 95, React: 70, SystemDesign: 85, Cloud: 75, ML: 80 },
    { industry: 'AI / ML', Python: 98, React: 40, SystemDesign: 70, Cloud: 65, ML: 95 },
    { industry: 'Cloud / DevOps', Python: 75, React: 30, SystemDesign: 80, Cloud: 95, ML: 45 },
    { industry: 'FinTech', Python: 80, React: 75, SystemDesign: 85, Cloud: 70, ML: 60 },
    { industry: 'Automotive', Python: 40, React: 20, SystemDesign: 35, Cloud: 30, ML: 25 },
  ],
};

export const INSTITUTION_COLLABORATIONS = [
  {
    id: 'col_001',
    partner: 'Google India',
    type: 'MoU — Campus Hiring & Research',
    status: 'Active',
    since: 'Jan 2024',
    activities: {
      projects: 2,
      internships: 4,
      apprenticeships: 1,
      training: 2,
      workshops: 3,
      recruitmentDrives: 2,
      facultyCollaboration: 1,
    },
    contact: 'Priya Sundaram (Head of Campus Talent)',
    description: 'Joint research, internship pipeline, and annual campus recruitment drive.',
  },
  {
    id: 'col_002',
    partner: 'TechCorp AI Labs',
    type: 'Industry Project Partnership',
    status: 'Active',
    since: 'Jun 2025',
    activities: { projects: 1, internships: 2, apprenticeships: 0, training: 1, workshops: 1, recruitmentDrives: 1, facultyCollaboration: 0 },
    contact: 'Talent Team',
    description: 'Live industry projects and ML internship placements.',
  },
  {
    id: 'col_003',
    partner: 'Tata Motors',
    type: 'Design & Engineering Collaboration',
    status: 'Active',
    since: 'Mar 2023',
    activities: { projects: 1, internships: 1, apprenticeships: 0, training: 0, workshops: 2, recruitmentDrives: 1, facultyCollaboration: 1 },
    contact: 'Campus Relations',
    description: 'Mechanical engineering internships and design projects.',
  },
  {
    id: 'col_004',
    partner: 'PhonePe',
    type: 'Full-Stack Talent Pipeline',
    status: 'Active',
    since: 'Sep 2025',
    activities: { projects: 0, internships: 1, apprenticeships: 1, training: 1, workshops: 0, recruitmentDrives: 0, facultyCollaboration: 0 },
    contact: 'University Hiring',
    description: 'Backend internship and apprenticeship program for IT students.',
  },
];

export const REPORT_TYPES = [
  { id: 'skill', name: 'Student Skill Report', description: 'Skill profiles and proficiency across all students' },
  { id: 'skill-gap', name: 'Skill Gap Report', description: 'Institution-wide skill gaps and severity analysis' },
  { id: 'readiness', name: 'Placement Readiness Report', description: 'Readiness scores and categorization' },
  { id: 'internship', name: 'Internship Report', description: 'Internship participation and completion metrics' },
  { id: 'apprenticeship', name: 'Apprenticeship Report', description: 'Apprenticeship program outcomes' },
  { id: 'project', name: 'Project Participation Report', description: 'Industry project engagement summary' },
  { id: 'recruitment', name: 'Recruitment Report', description: 'Recruitment funnel and placement outcomes' },
  { id: 'industry-demand', name: 'Industry Skill Demand Report', description: 'Industry skill demand trends and matrix' },
  { id: 'training', name: 'Training Effectiveness Report', description: 'Training completion and improvement metrics' },
  { id: 'placement-outcome', name: 'Placement Outcome Report', description: 'Final placement statistics and company breakdown' },
];

export const INSTITUTION_NOTIFICATIONS = [
  { id: 'in_1', type: 'recruitment', title: 'New Recruitment Drive', message: 'Google India launched campus hiring for Software Engineer — AI & Cloud Systems.', time: '2 hours ago', unread: true },
  { id: 'in_2', type: 'shortlisted', title: 'Student Shortlisted', message: 'Rohan Deshmukh shortlisted for Cloud DevOps Apprentice at Google India.', time: '4 hours ago', unread: true },
  { id: 'in_3', type: 'selected', title: 'Student Selected', message: 'Ananya Verma selected for ML Research Intern at Google Research India.', time: 'Yesterday', unread: true },
  { id: 'in_4', type: 'placed', title: 'Student Placed', message: 'Karan Patel placed at Google India as Software Engineer — AI & Cloud Systems.', time: 'Yesterday', unread: false },
  { id: 'in_5', type: 'internship', title: 'Internship Completed', message: 'Aarav Sharma completed ML Research Internship at IISc Bangalore with outstanding evaluation.', time: '2 days ago', unread: false },
  { id: 'in_6', type: 'apprenticeship', title: 'Apprenticeship Completed', message: 'Karan Patel completed SWE Apprenticeship at Microsoft.', time: '3 days ago', unread: false },
  { id: 'in_7', type: 'project', title: 'Project Submission', message: 'Priya Iyer submitted Phase 1 of Generative AI Knowledge Assistant project.', time: '3 days ago', unread: false },
  { id: 'in_8', type: 'training', title: 'Training Completed', message: 'GenAI Application Development batch completed with 88% completion rate.', time: '1 week ago', unread: false },
  { id: 'in_9', type: 'demand', title: 'New Industry Demand', message: 'Generative AI / LLMs demand index increased by 55% across partner companies.', time: '1 week ago', unread: false },
  { id: 'in_10', type: 'collaboration', title: 'Collaboration Update', message: 'PhonePe partnership expanded to include apprenticeship program for IT students.', time: '2 weeks ago', unread: false },
];

/** Helper: get student by ID */
export function getStudentById(id) {
  return INSTITUTION_STUDENTS.find((s) => s.id === id) || null;
}

/** Helper: get students affected by a skill gap */
export function getStudentsForSkillGap(skillName) {
  return INSTITUTION_STUDENTS.filter((s) =>
    s.skillGaps.some((g) => g.skill.toLowerCase().includes(skillName.toLowerCase().split(' ')[0]))
  );
}

/** Demo export — generates downloadable text report */
export function generateReportExport(reportId) {
  const report = REPORT_TYPES.find((r) => r.id === reportId);
  if (!report) return null;
  const content = [
    `HireMe — ${report.name}`,
    `Institution: ${INSTITUTION_PROFILE.name}`,
    `Generated: ${new Date().toLocaleString()}`,
    '─'.repeat(50),
    report.description,
    '',
    `Total Students: ${INSTITUTION_STATS.totalStudents}`,
    `Average Skill Score: ${INSTITUTION_STATS.averageSkillScore}`,
    `Placement Rate: ${INSTITUTION_STATS.placementRate}`,
    '',
    'This is a demo export. Connect to backend API for full report generation.',
  ].join('\n');
  return { filename: `hireme-${reportId}-report.txt`, content };
}
