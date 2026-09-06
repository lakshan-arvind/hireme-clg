/**
 * academicianMockData.js
 * Single source of truth for Academician / Faculty Portal mock data.
 */

export const FACULTY = {
  id: 'usr_aca_001',
  name: 'Dr. Rajesh K. Sharma',
  title: 'Senior Professor & HOD',
  institution: 'IIT Bombay',
  department: 'Computer Science & Artificial Intelligence',
  designation: 'Professor & HOD',
  email: 'rajesh.sharma@cse.iitb.ac.in',
  phone: '+91 98200 12345',
  location: 'Mumbai, Maharashtra',
  expertise: ['Deep Learning', 'Distributed AI Systems', 'Natural Language Processing'],
  qualifications: 'Ph.D. in Computer Science (IISc Bangalore), M.Tech (IIT Kharagpur)',
  experience: '18+ Years Academic & Research Experience',
  publicationsCount: 42,
  citationsCount: 1850,
  hIndex: 22,
  researchInterests: [
    'Transformer Architectures for Low-Resource Languages',
    'High-Throughput Distributed AI Training',
    'AI Ethics & Explainable AI (XAI)'
  ],
  publications: [
    'Efficient Transformer Inference on Edge Accelerators — IEEE Transactions on AI (2025)',
    'Scalable Vector Search for Heterogeneous Datasets — ACM SIGMOD (2024)',
    'Robust Neural Machine Translation for Indian Regional Languages — EMNLP (2023)'
  ],
  certifications: [
    'NVIDIA Certified Deep Learning Educator',
    'AWS Certified Machine Learning Specialist',
    'IEEE Senior Member Certification'
  ],
  achievements: [
    'National Outstanding Faculty Award 2025 — Ministry of Education',
    'Best Research Paper Award — ACM Compute 2024',
    'Principal Investigator for ₹1.2 Cr DST Research Grant'
  ]
};

export const FACULTY_STATS = {
  activeApplications: 4,
  researchOpportunities: 6,
  industryCollaborations: 5,
  upcomingPrograms: 3,
  mentorshipSessions: 8,
  activeProjects: 3
};

export const RESEARCH_OPPORTUNITIES = [
  {
    id: 'res_01',
    organization: 'Google Research India',
    logo: '🌐',
    title: 'Multimodal Generative AI for Agriculture Diagnostics',
    problemStatement: 'Develop lightweight vision-language models capable of running on mobile devices to diagnose crop diseases in rural areas.',
    researchArea: 'Computer Vision & GenAI',
    requiredExpertise: ['PyTorch', 'Vision Transformers', 'Model Quantization'],
    expectedOutcomes: ['Open-source dataset', '2 Joint IEEE Papers', 'Production Android SDK'],
    duration: '12 Months',
    fundingStatus: '₹45,000,000 Sponsored Grant',
    eligibility: 'Ph.D. Faculty in CS / AI / ECE',
    deadline: 'Sep 30, 2026',
    status: 'Active'
  },
  {
    id: 'res_02',
    organization: 'TCS Innovation Labs',
    logo: '🔷',
    title: 'Automated Code Vulnerability Detection via LLMs',
    problemStatement: 'Architect fine-tuned LLM pipelines to detect zero-day security vulnerabilities in enterprise Java and Python repositories.',
    researchArea: 'Cybersecurity & Code Intelligence',
    requiredExpertise: ['LLM Fine-tuning', 'Static Code Analysis', 'Security Auditing'],
    expectedOutcomes: ['Patented Vulnerability Scanner', 'Joint Patent Application'],
    duration: '18 Months',
    fundingStatus: '₹60,000,000 Industry Grant',
    eligibility: 'Senior Professors & Research Fellows',
    deadline: 'Oct 15, 2026',
    status: 'Proposed'
  },
  {
    id: 'res_03',
    organization: 'Microsoft Research India',
    logo: '🪟',
    title: 'Privacy-Preserving Federated Learning for Healthcare',
    problemStatement: 'Construct differential privacy frameworks for collaborative AI medical diagnostic training across multi-hospital networks.',
    researchArea: 'Privacy & Federated ML',
    requiredExpertise: ['Federated Learning', 'Differential Privacy', 'Healthcare AI'],
    expectedOutcomes: ['Clinical Trial Platform', 'Nature Digital Medicine Paper'],
    duration: '24 Months',
    fundingStatus: '₹80,000,000 Sponsored Project',
    eligibility: 'Faculty with Healthcare ML publication record',
    deadline: 'Oct 30, 2026',
    status: 'Proposed'
  }
];

export const FACULTY_OPPORTUNITIES = [
  {
    id: 'fop_01',
    organization: 'IISc Bangalore x AICTE',
    logo: '🎓',
    title: 'National FDP on Advanced Deep Learning & MLOps',
    category: 'Faculty Development Program (FDP)',
    workMode: 'Hybrid',
    location: 'IISc Campus & Online',
    duration: '2 Weeks (Oct 1 - Oct 14, 2026)',
    skills: ['MLOps', 'PyTorch', 'Distributed Training', 'Docker'],
    eligibility: 'Engineering & Polytechnic Faculty',
    deadline: 'Sep 25, 2026',
    status: 'Applied'
  },
  {
    id: 'fop_02',
    organization: 'NVIDIA AI Academy',
    logo: '🟢',
    title: 'Industrial Immersion Internship for AI Faculty',
    category: 'Faculty Internship',
    workMode: 'On-site',
    location: 'Bangalore, KA',
    duration: '1 Month (Dec 2026)',
    skills: ['CUDA Programming', 'TensorRT', 'GPU Clustering'],
    eligibility: 'CS / ECE Faculty teaching Parallel Computing',
    deadline: 'Oct 05, 2026',
    status: 'Saved'
  },
  {
    id: 'fop_03',
    organization: 'IBM Quantum Network',
    logo: '🔵',
    title: 'Quantum Computing & Qiskit Educator Workshop',
    category: 'Workshops & Training',
    workMode: 'Remote',
    location: 'Online',
    duration: '5 Days',
    skills: ['Quantum Algorithms', 'Qiskit', 'Linear Algebra'],
    eligibility: 'All University Faculty',
    deadline: 'Sep 20, 2026',
    status: 'Recommended'
  }
];

export const COLLABORATIONS = [
  {
    id: 'col_01',
    partner: 'TCS Innovation Labs',
    logo: '🔷',
    type: 'Joint AI Research Lab',
    activeProjects: 2,
    status: 'Active Partnership',
    leadFaculty: 'Dr. Rajesh K. Sharma',
    contactPerson: 'Dr. Anand Ramanathan (VP Research)',
    summary: 'Joint research initiatives on high-throughput transformer inference and regional language translation models.'
  },
  {
    id: 'col_02',
    partner: 'Amazon Web Services (AWS Academy)',
    logo: '📦',
    type: 'Cloud Certification & Student Training Partner',
    activeProjects: 1,
    status: 'Active Partnership',
    leadFaculty: 'Dr. Rajesh K. Sharma',
    contactPerson: 'Nikhil Verma (AWS Education Lead)',
    summary: 'Providing free AWS cloud credits and certification vouchers for IIT Bombay CS students.'
  }
];

export const GUEST_LECTURES = [
  {
    id: 'gl_01',
    inviter: 'BITS Pilani CS Department',
    title: 'Keynote: Scaling LLM Inference on Resource-Constrained Hardware',
    date: 'Sep 22, 2026',
    time: '2:00 PM IST',
    mode: 'Hybrid (Zoom + BITS Auditorium)',
    stipend: 'Honorarium ₹15,000 + Certificate',
    status: 'Confirmed'
  },
  {
    id: 'gl_02',
    inviter: 'Infosys Leadership Institute',
    title: 'Executive Masterclass: Responsible AI & Model Governance',
    date: 'Oct 10, 2026',
    time: '11:00 AM IST',
    mode: 'Online',
    stipend: 'Honorarium ₹25,000',
    status: 'Pending Acceptance'
  }
];

export const FACULTY_NOTIFICATIONS = [
  { id: 'fn_1', title: 'Research Grant Proposal Approved', message: 'DST has approved ₹1.2 Cr grant for your Low-Resource NLP project.', time: '2 hours ago', unread: true },
  { id: 'fn_2', title: 'New FDP Invitation from AICTE', message: 'You are invited as Chief Guest for National Deep Learning FDP.', time: 'Yesterday', unread: true },
  { id: 'fn_3', title: 'Mentorship Request from Junior Faculty', message: 'Prof. Ankit Verma requested 1:1 research mentorship session.', time: '2 days ago', unread: false }
];
