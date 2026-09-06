/**
 * adminMockData.js — Platform administration seed data
 */

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const SKILL_CATEGORIES = [
  'Technical', 'Soft Skills', 'Domain', 'Programming', 'Tools/Technologies', 'Emerging Skills',
];

export const ASSESSMENT_CATEGORIES = [
  'Aptitude', 'Technical', 'Domain', 'Soft Skills', 'Industry-specific',
];

export const OPPORTUNITY_MODERATION_STATUSES = ['Pending', 'Approved', 'Rejected', 'Suspended'];

export const VERIFICATION_TYPES = [
  'User Verification', 'Skill Verification', 'Organization Verification',
  'Institution Verification', 'Document Verification',
];

export const PLATFORM_STATS = {
  totalUsers: 12847,
  students: 11200,
  academicians: 620,
  institutions: 48,
  companies: 312,
  activeOpportunities: 1847,
  applications: 34521,
  placements: 2890,
  pendingVerifications: 47,
  assessments: 156,
  platformActivity: 89234,
};

export const PLATFORM_CHARTS = {
  userGrowth: [
    { label: 'Jan', value: 8200 },
    { label: 'Feb', value: 9100 },
    { label: 'Mar', value: 9800 },
    { label: 'Apr', value: 10500 },
    { label: 'May', value: 11200 },
    { label: 'Jun', value: 12847 },
  ],
  applicationsByType: [
    { label: 'Jobs', value: 42 },
    { label: 'Internships', value: 28 },
    { label: 'Projects', value: 12 },
    { label: 'Training', value: 10 },
    { label: 'Other', value: 8 },
  ],
  verificationQueue: [
    { label: 'User', value: 12 },
    { label: 'Skill', value: 18 },
    { label: 'Organization', value: 8 },
    { label: 'Institution', value: 5 },
    { label: 'Document', value: 4 },
  ],
  activityTrend: [
    { label: 'Mon', value: 12400 },
    { label: 'Tue', value: 13200 },
    { label: 'Wed', value: 11800 },
    { label: 'Thu', value: 14500 },
    { label: 'Fri', value: 15200 },
    { label: 'Sat', value: 8900 },
    { label: 'Sun', value: 7234 },
  ],
};

export const ROLE_DEFINITIONS = [
  {
    id: 'student',
    label: 'Student',
    description: 'Access assessments, job matching, portfolio, and career tools.',
    permissions: ['view_opportunities', 'apply', 'take_assessments', 'manage_portfolio'],
    canEscalate: false,
  },
  {
    id: 'company',
    label: 'Industry / Company',
    description: 'Post opportunities, manage recruitment pipeline, review candidates.',
    permissions: ['post_opportunities', 'manage_pipeline', 'view_candidates', 'schedule_interviews'],
    canEscalate: false,
  },
  {
    id: 'academician',
    label: 'Academician / Faculty',
    description: 'Monitor students, research opportunities, mentorship, curriculum alignment.',
    permissions: ['view_students', 'post_research', 'mentorship', 'curriculum_insights'],
    canEscalate: false,
  },
  {
    id: 'institution',
    label: 'Institution / College',
    description: 'Manage departments, placement analytics, student directory, compliance.',
    permissions: ['manage_students', 'view_analytics', 'generate_reports', 'manage_training'],
    canEscalate: false,
  },
  {
    id: 'admin',
    label: 'Platform Administrator',
    description: 'Full platform administration, user management, taxonomy, moderation, audit.',
    permissions: ['manage_users', 'manage_skills', 'moderate_content', 'manage_verifications', 'view_audit', 'system_config'],
    canEscalate: true,
  },
];

export const PLATFORM_USERS = [
  { id: 'usr_stu_001', name: 'Rahul Sharma', email: 'student@hireme.ai', role: 'student', status: 'Active', association: 'IIT Bombay', lastActive: '2 hours ago', joined: 'Jan 2025' },
  { id: 'usr_stu_002', name: 'Priya Patel', email: 'priya.p@iitb.ac.in', role: 'student', status: 'Active', association: 'IIT Bombay', lastActive: '1 day ago', joined: 'Feb 2025' },
  { id: 'usr_stu_003', name: 'Arjun Mehta', email: 'arjun.m@nit.ac.in', role: 'student', status: 'Inactive', association: 'NIT Trichy', lastActive: '30 days ago', joined: 'Mar 2024' },
  { id: 'usr_cmp_001', name: 'TechCorp Talent Team', email: 'company@hireme.ai', role: 'company', status: 'Active', association: 'TechCorp AI Labs', lastActive: '4 hours ago', joined: 'Dec 2024' },
  { id: 'usr_cmp_002', name: 'Google India HR', email: 'hr@google.co.in', role: 'company', status: 'Active', association: 'Google India', lastActive: '1 hour ago', joined: 'Nov 2024' },
  { id: 'usr_fac_001', name: 'Dr. Ananya Mehta', email: 'faculty@hireme.ai', role: 'academician', status: 'Active', association: 'IIT Bombay — CS', lastActive: '6 hours ago', joined: 'Oct 2024' },
  { id: 'usr_ins_001', name: 'Institution Administrator', email: 'admin@institution.edu', role: 'institution', status: 'Active', association: 'National Institute of Technology', lastActive: '3 hours ago', joined: 'Sep 2024' },
  { id: 'usr_adm_001', name: 'System Administrator', email: 'admin@hireme.ai', role: 'admin', status: 'Active', association: 'HireMe Platform', lastActive: 'Just now', joined: 'Jan 2024' },
  { id: 'usr_stu_004', name: 'Sneha Reddy', email: 'sneha.r@vit.ac.in', role: 'student', status: 'Suspended', association: 'VIT Vellore', lastActive: '15 days ago', joined: 'Jun 2025' },
  { id: 'usr_cmp_003', name: 'StartupX Recruiting', email: 'jobs@startupx.io', role: 'company', status: 'Pending', association: 'StartupX', lastActive: 'Never', joined: 'Sep 5, 2026' },
];

export const ADMIN_INSTITUTIONS = [
  { id: 'ins_001', name: 'Indian Institute of Technology Bombay', type: 'IIT', location: 'Mumbai, Maharashtra', departments: ['Computer Science', 'Electrical', 'Mechanical', 'Mathematics'], studentCount: 1240, status: 'Active', verificationStatus: 'Verified' },
  { id: 'ins_002', name: 'National Institute of Technology Trichy', type: 'NIT', location: 'Tiruchirappalli, Tamil Nadu', departments: ['CSE', 'IT', 'ECE', 'EEE'], studentCount: 890, status: 'Active', verificationStatus: 'Verified' },
  { id: 'ins_003', name: 'Vellore Institute of Technology', type: 'Private University', location: 'Vellore, Tamil Nadu', departments: ['CSE', 'AI & ML', 'Cybersecurity', 'Data Science'], studentCount: 2100, status: 'Active', verificationStatus: 'Verified' },
  { id: 'ins_004', name: 'New Horizon College of Engineering', type: 'Affiliated College', location: 'Bangalore, Karnataka', departments: ['CSE', 'ISE', 'ECE'], studentCount: 450, status: 'Pending', verificationStatus: 'Pending Review' },
  { id: 'ins_005', name: 'Regional Engineering College', type: 'State University', location: 'Jaipur, Rajasthan', departments: ['CSE', 'Mechanical'], studentCount: 320, status: 'Inactive', verificationStatus: 'Rejected' },
];

export const ADMIN_INDUSTRIES = [
  { id: 'ind_001', organization: 'TechCorp AI Labs', industry: 'Artificial Intelligence', location: 'Bangalore, KA', verificationStatus: 'Verified', status: 'Active', opportunities: 24, participation: 'High' },
  { id: 'ind_002', organization: 'Google India', industry: 'Technology', location: 'Hyderabad, TS', verificationStatus: 'Verified', status: 'Active', opportunities: 42, participation: 'High' },
  { id: 'ind_003', organization: 'StartupX', industry: 'SaaS / Startups', location: 'Pune, MH', verificationStatus: 'Pending', status: 'Pending', opportunities: 3, participation: 'Low' },
  { id: 'ind_004', organization: 'FinServe Global', industry: 'FinTech', location: 'Mumbai, MH', verificationStatus: 'Verified', status: 'Active', opportunities: 18, participation: 'Medium' },
  { id: 'ind_005', organization: 'CloudNine Systems', industry: 'Cloud Infrastructure', location: 'Chennai, TN', verificationStatus: 'Under Review', status: 'Active', opportunities: 12, participation: 'Medium' },
];

export const SKILL_TAXONOMY = [
  { id: 'sk_001', name: 'Python', category: 'Programming', description: 'General-purpose programming language for backend, data science, and automation.', proficiencyLevels: PROFICIENCY_LEVELS, active: true, relatedSkills: ['FastAPI', 'Django', 'Data Analysis'], usageCount: 8420, metadata: { isced: '0613', nace: 'J62' } },
  { id: 'sk_002', name: 'React.js', category: 'Programming', description: 'JavaScript library for building user interfaces.', proficiencyLevels: PROFICIENCY_LEVELS, active: true, relatedSkills: ['JavaScript', 'TypeScript', 'Next.js'], usageCount: 6890, metadata: {} },
  { id: 'sk_003', name: 'Machine Learning', category: 'Technical', description: 'Algorithms and models that enable systems to learn from data.', proficiencyLevels: PROFICIENCY_LEVELS, active: true, relatedSkills: ['Python', 'TensorFlow', 'Statistics'], usageCount: 5230, metadata: {} },
  { id: 'sk_004', name: 'Communication', category: 'Soft Skills', description: 'Ability to convey ideas clearly in written and verbal form.', proficiencyLevels: PROFICIENCY_LEVELS, active: true, relatedSkills: ['Presentation', 'Technical Writing'], usageCount: 9100, metadata: {} },
  { id: 'sk_005', name: 'System Design', category: 'Domain', description: 'Architecting scalable, reliable distributed systems.', proficiencyLevels: PROFICIENCY_LEVELS, active: true, relatedSkills: ['Microservices', 'Cloud Architecture'], usageCount: 4120, metadata: {} },
  { id: 'sk_006', name: 'Docker', category: 'Tools/Technologies', description: 'Containerization platform for packaging applications.', proficiencyLevels: PROFICIENCY_LEVELS, active: true, relatedSkills: ['Kubernetes', 'DevOps'], usageCount: 3890, metadata: {} },
  { id: 'sk_007', name: 'Generative AI', category: 'Emerging Skills', description: 'LLMs, prompt engineering, and AI application development.', proficiencyLevels: PROFICIENCY_LEVELS, active: true, relatedSkills: ['Python', 'Machine Learning', 'NLP'], usageCount: 2340, metadata: { emerging: true } },
  { id: 'sk_008', name: 'COBOL', category: 'Programming', description: 'Legacy programming language for mainframe systems.', proficiencyLevels: PROFICIENCY_LEVELS, active: false, relatedSkills: [], usageCount: 12, metadata: { deprecated: true } },
];

export const ADMIN_ASSESSMENTS = [
  { id: 'asmt_001', title: 'Python Advanced', type: 'Technical', category: 'Technical', difficulty: 'Advanced', skills: ['Python'], questions: 25, duration: '45 mins', active: true, completions: 1240 },
  { id: 'asmt_002', title: 'Machine Learning Fundamentals', type: 'Technical', category: 'Domain', difficulty: 'Intermediate', skills: ['Machine Learning', 'Python'], questions: 30, duration: '60 mins', active: true, completions: 890 },
  { id: 'asmt_003', title: 'Aptitude & Logical Reasoning', type: 'Aptitude', category: 'Aptitude', difficulty: 'Medium', skills: ['Problem Solving'], questions: 40, duration: '50 mins', active: true, completions: 3420 },
  { id: 'asmt_004', title: 'Behavioural & Soft Skills', type: 'Soft Skills', category: 'Soft Skills', difficulty: 'Easy', skills: ['Communication', 'Team Collaboration'], questions: 20, duration: '30 mins', active: true, completions: 2100 },
  { id: 'asmt_005', title: 'FinTech Domain Assessment', type: 'Industry-specific', category: 'Industry-specific', difficulty: 'Hard', skills: ['System Design', 'SQL'], questions: 35, duration: '75 mins', active: false, completions: 45 },
];

export const ADMIN_QUESTIONS = [
  { id: 'q_001', text: 'What is the time complexity of binary search?', assessmentId: 'asmt_001', category: 'Technical', difficulty: 'Medium', skills: ['Python', 'Data Structures'], options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], correctAnswer: 'O(log n)', explanation: 'Binary search halves the search space each iteration.', active: true },
  { id: 'q_002', text: 'Which React hook manages side effects?', assessmentId: 'asmt_001', category: 'Technical', difficulty: 'Easy', skills: ['React.js'], options: ['useState', 'useEffect', 'useContext', 'useReducer'], correctAnswer: 'useEffect', explanation: 'useEffect runs after render for side effects.', active: true },
  { id: 'q_003', text: 'In ML, overfitting occurs when…', assessmentId: 'asmt_002', category: 'Domain', difficulty: 'Medium', skills: ['Machine Learning'], options: ['Model fits training data too closely', 'Model is too simple', 'Data is insufficient', 'Features are irrelevant'], correctAnswer: 'Model fits training data too closely', explanation: 'Overfitting = high training accuracy, poor generalization.', active: true },
  { id: 'q_004', text: 'Describe a situation where you resolved a team conflict.', assessmentId: 'asmt_004', category: 'Soft Skills', difficulty: 'Medium', skills: ['Communication', 'Team Collaboration'], options: [], correctAnswer: 'Open-ended — evaluated by rubric', explanation: 'Assessed on clarity, empathy, and outcome.', active: true },
  { id: 'q_005', text: 'What is the primary purpose of KYC in FinTech?', assessmentId: 'asmt_005', category: 'Industry-specific', difficulty: 'Hard', skills: ['System Design'], options: ['Marketing', 'Customer identity verification', 'Product pricing', 'UI design'], correctAnswer: 'Customer identity verification', explanation: 'KYC is mandatory for regulatory compliance.', active: false },
];

export const MODERATION_OPPORTUNITIES = [
  { id: 'opp_001', title: 'Software Engineer — AI/ML', organization: 'TechCorp AI Labs', type: 'Job', classification: 'Entry-level', experience: 'Fresher / 0-1 Yr', studentEligible: true, status: 'Approved', submittedBy: 'company@hireme.ai', submittedDate: 'Aug 28, 2026', location: 'Bangalore', skills: ['Python', 'Machine Learning'] },
  { id: 'opp_002', title: 'Summer Internship 2026', organization: 'Google India', type: 'Internship', classification: 'Internship', experience: 'Pre-final / Final Year Student', studentEligible: true, status: 'Approved', submittedBy: 'hr@google.co.in', submittedDate: 'Aug 30, 2026', location: 'Hyderabad', skills: ['Algorithms', 'System Design'] },
  { id: 'opp_003', title: 'Full Stack Developer', organization: 'StartupX', type: 'Job', classification: 'Entry-level', experience: '0 - 2 Years', studentEligible: true, status: 'Pending', submittedBy: 'jobs@startupx.io', submittedDate: 'Sep 5, 2026', location: 'Pune', skills: ['React.js', 'Node.js'] },
  { id: 'opp_004', title: 'Campus Analytics Dashboard Project', organization: 'HireMe Platform', type: 'Industry Project', status: 'Approved', submittedBy: 'admin@hireme.ai', submittedDate: 'Sep 1, 2026', location: 'Remote', skills: ['React', 'PostgreSQL'] },
  { id: 'opp_005', title: 'Cloud Architecture Bootcamp', organization: 'CloudNine Systems', type: 'Training', status: 'Pending', submittedBy: 'cloudnine@hire.com', submittedDate: 'Sep 4, 2026', location: 'Online', skills: ['AWS', 'Docker'] },
  { id: 'opp_006', title: 'Research Assistant — NLP', organization: 'IIT Bombay', type: 'Research', status: 'Approved', submittedBy: 'faculty@hireme.ai', submittedDate: 'Aug 20, 2026', location: 'Mumbai', skills: ['NLP', 'Python'] },
  { id: 'opp_007', title: 'Suspicious Job Listing', organization: 'Unknown Corp', type: 'Job', status: 'Suspended', submittedBy: 'spam@fake.com', submittedDate: 'Sep 3, 2026', location: 'Remote', skills: [] },
  { id: 'opp_008', title: 'AI Mentorship Program', organization: 'Google DeepMind', type: 'Mentorship', status: 'Pending', submittedBy: 'mentor@hireme.ai', submittedDate: 'Sep 5, 2026', location: 'Online', skills: ['Career Guidance'] },
];

export const VERIFICATION_QUEUE = [
  { id: 'ver_001', type: 'User Verification', entity: 'Sneha Reddy (sneha.r@vit.ac.in)', submittedBy: 'sneha.r@vit.ac.in', submittedDate: 'Sep 4, 2026', status: 'Pending', documents: ['Student ID Card', 'Enrollment Letter'] },
  { id: 'ver_002', type: 'Skill Verification', entity: 'Python — Rahul Sharma', submittedBy: 'student@hireme.ai', submittedDate: 'Sep 3, 2026', status: 'Pending', documents: ['Assessment Certificate', 'Project Evidence'] },
  { id: 'ver_003', type: 'Organization Verification', entity: 'StartupX', submittedBy: 'jobs@startupx.io', submittedDate: 'Sep 5, 2026', status: 'Pending', documents: ['Company Registration', 'GST Certificate'] },
  { id: 'ver_004', type: 'Institution Verification', entity: 'New Horizon College of Engineering', submittedBy: 'admin@newhorizon.edu', submittedDate: 'Sep 2, 2026', status: 'Pending', documents: ['NAAC Certificate', 'Affiliation Letter'] },
  { id: 'ver_005', type: 'Document Verification', entity: 'Resume — Rahul Sharma.pdf', submittedBy: 'student@hireme.ai', submittedDate: 'Sep 1, 2026', status: 'Pending', documents: ['Resume PDF'] },
  { id: 'ver_006', type: 'Skill Verification', entity: 'Machine Learning — Priya Patel', submittedBy: 'priya.p@iitb.ac.in', submittedDate: 'Aug 30, 2026', status: 'Approved', documents: ['Coursera Certificate'] },
  { id: 'ver_007', type: 'Organization Verification', entity: 'CloudNine Systems', submittedBy: 'cloudnine@hire.com', submittedDate: 'Aug 28, 2026', status: 'Under Review', documents: ['Incorporation Certificate'] },
];

export const CONTENT_ITEMS = [
  { id: 'cnt_001', title: 'Getting Started with HireMe', type: 'Platform Announcement', category: 'Announcements', status: 'Published', author: 'System Administrator', updated: 'Sep 1, 2026' },
  { id: 'cnt_002', title: 'Python for Data Science — Learning Path', type: 'Learning Resource', category: 'Learning', status: 'Published', author: 'Dr. Ananya Mehta', updated: 'Aug 25, 2026' },
  { id: 'cnt_003', title: 'Career Guide: AI/ML Engineer Roadmap', type: 'Career Content', category: 'Career', status: 'Published', author: 'HireMe Editorial', updated: 'Aug 20, 2026' },
  { id: 'cnt_004', title: 'System Design Workshop Series', type: 'Workshop', category: 'Training', status: 'Draft', author: 'TechCorp AI Labs', updated: 'Sep 4, 2026' },
  { id: 'cnt_005', title: 'Placement Season 2026 Guidelines', type: 'Platform Announcement', category: 'Announcements', status: 'Published', author: 'System Administrator', updated: 'Aug 15, 2026' },
];

export const AUDIT_LOG = [
  { id: 'aud_001', user: 'Rahul Sharma', action: 'Login', entity: 'Session', timestamp: 'Sep 6, 2026 09:14 AM', status: 'Success' },
  { id: 'aud_002', user: 'Rahul Sharma', action: 'Resume Upload', entity: 'Resume — Rahul Sharma.pdf', timestamp: 'Sep 5, 2026 04:32 PM', status: 'Success' },
  { id: 'aud_003', user: 'TechCorp Talent Team', action: 'Opportunity Created', entity: 'Software Engineer — AI/ML', timestamp: 'Sep 5, 2026 02:15 PM', status: 'Success' },
  { id: 'aud_004', user: 'System Administrator', action: 'Skill Updated', entity: 'Generative AI', timestamp: 'Sep 5, 2026 11:00 AM', status: 'Success' },
  { id: 'aud_005', user: 'Rahul Sharma', action: 'Application Submitted', entity: 'Google India — SDE Intern', timestamp: 'Sep 4, 2026 06:45 PM', status: 'Success' },
  { id: 'aud_006', user: 'Unknown', action: 'Login', entity: 'Session', timestamp: 'Sep 4, 2026 03:20 AM', status: 'Failed' },
  { id: 'aud_007', user: 'Dr. Ananya Mehta', action: 'Assessment Activity', entity: 'Python Advanced — Review', timestamp: 'Sep 3, 2026 10:30 AM', status: 'Success' },
  { id: 'aud_008', user: 'System Administrator', action: 'Verification Approved', entity: 'Machine Learning — Priya Patel', timestamp: 'Aug 30, 2026 02:00 PM', status: 'Success' },
  { id: 'aud_009', user: 'Institution Administrator', action: 'Profile Update', entity: 'Institution Profile', timestamp: 'Aug 29, 2026 09:00 AM', status: 'Success' },
  { id: 'aud_010', user: 'System Administrator', action: 'User Deactivated', entity: 'Sneha Reddy', timestamp: 'Aug 28, 2026 05:30 PM', status: 'Success' },
  { id: 'aud_011', user: 'Rahul Sharma', action: 'Document Access', entity: 'Transcript — Sem 6.pdf', timestamp: 'Aug 27, 2026 11:15 AM', status: 'Success' },
  { id: 'aud_012', user: 'Google India HR', action: 'Recruitment Action', entity: 'Shortlisted 12 candidates', timestamp: 'Aug 26, 2026 04:00 PM', status: 'Success' },
];

export const ADMIN_NOTIFICATIONS = [
  { id: 'an_001', title: '47 Pending Verifications', message: 'Verification queue requires admin review.', category: 'Verification', timestamp: '2 hours ago', read: false },
  { id: 'an_002', title: '3 Opportunities Awaiting Moderation', message: 'New job and training listings submitted for approval.', category: 'Moderation', timestamp: '4 hours ago', read: false },
  { id: 'an_003', title: 'Failed Login Attempt Detected', message: 'Multiple failed logins from unknown IP at 3:20 AM.', category: 'System', timestamp: '1 day ago', read: false },
  { id: 'an_004', title: 'New Institution Registration', message: 'New Horizon College of Engineering submitted verification documents.', category: 'Verification', timestamp: '2 days ago', read: true },
  { id: 'an_005', title: 'Platform Milestone', message: 'HireMe crossed 12,000 registered users.', category: 'System', timestamp: '3 days ago', read: true },
];
