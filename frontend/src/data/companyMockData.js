/**
 * companyMockData.js
 * Single source of truth for Industry / Company Portal mock data.
 */

export const COMPANY_PROFILE = {
  id: 'comp_001',
  name: 'Google India',
  logo: '🌐',
  industry: 'Information Technology & Cloud Computing',
  about: 'Google’s mission is to organize the world’s information and make it universally accessible and useful. Through technology innovations in AI, Cloud, Search, and Mobile, we build products that help billions of people.',
  website: 'https://careers.google.com',
  headquarters: 'Bangalore, Karnataka, India',
  locations: ['Bangalore', 'Hyderabad', 'Gurugram', 'Mumbai'],
  companySize: '10,000+ Employees',
  domains: ['Artificial Intelligence', 'Cloud Infrastructure', 'Mobile (Android)', 'Search & Information Retrieval'],
  technologies: ['Python', 'C++', 'Java', 'TensorFlow', 'Kubernetes', 'Go', 'React', 'GCP'],
  benefits: [
    'Health & Wellness Insurance',
    'Flexible Work & Hybrid Policy',
    'Continuous Learning & Education Stipend',
    'Relocation Assistance & Stock Options'
  ],
  contactInfo: {
    email: 'university-hiring-india@google.com',
    phone: '+91 80 6789 0000',
    recruitmentLead: 'Priya Sundaram (Head of Campus Talent)'
  }
};

export const COMPANY_STATS = {
  activeOpportunities: 8,
  totalApplications: 142,
  aiRecommendedCandidates: 18,
  shortlisted: 24,
  interviews: 12,
  selected: 6,
  placementRate: '88%'
};

export const POSTED_OPPORTUNITIES = [
  {
    id: 'opp_001',
    title: 'Software Engineer — AI & Cloud Systems',
    classification: 'Entry-level job',
    category: 'Full-time Software Engineering',
    workMode: 'Hybrid',
    location: 'Bangalore, KA',
    salary: '₹18,00,000 - ₹24,00,000 LPA',
    deadline: 'Sep 30, 2026',
    status: 'Active',
    applicantsCount: 48,
    description: 'We are seeking passionate entry-level software engineers to design, build, and optimize large-scale distributed AI models and GCP cloud APIs.',
    responsibilities: [
      'Write clean, efficient C++ and Python code for backend microservices',
      'Optimize distributed neural network inference pipelines',
      'Collaborate with global product teams on cloud database scale'
    ],
    skillRequirements: {
      mandatorySkills: ['Python', 'Data Structures & Algorithms', 'C++'],
      preferredSkills: ['TensorFlow', 'Kubernetes', 'Docker', 'System Design'],
      proficiencyLevel: 'Intermediate',
      qualification: 'B.Tech / M.Tech in CS / IT / AI',
      certifications: ['Google Cloud Certified Associate', 'AWS Certified Developer'],
      experience: '0 - 1 Years',
      softSkills: ['Problem Solving', 'Team Collaboration', 'Technical Communication']
    }
  },
  {
    id: 'opp_002',
    title: 'Machine Learning Research Intern',
    classification: 'Internship',
    category: 'AI Research Internship',
    workMode: 'On-site',
    location: 'Hyderabad, TS',
    stipend: '₹85,000 / Month',
    duration: '6 Months (Jan - Jun 2027)',
    deadline: 'Oct 15, 2026',
    status: 'Active',
    applicantsCount: 36,
    description: 'Join Google Research India for a 6-month immersion into Multimodal LLM fine-tuning and natural language processing for low-resource languages.',
    responsibilities: [
      'Implement experimental neural architectures using PyTorch and JAX',
      'Evaluate model performance on multilingual datasets',
      'Publish research findings in top-tier conferences (ACL, EMNLP, NeurIPS)'
    ],
    skillRequirements: {
      mandatorySkills: ['PyTorch', 'Deep Learning', 'Python'],
      preferredSkills: ['NLP', 'Transformers', 'JAX'],
      proficiencyLevel: 'Advanced',
      qualification: 'Pre-final / Final Year B.Tech or M.Tech',
      certifications: ['DeepLearning.AI Specialization'],
      experience: 'Fresher / Academic Projects',
      softSkills: ['Research Aptitude', 'Analytical Mindset']
    }
  },
  {
    id: 'opp_003',
    title: 'Cloud DevOps & Infrastructure Apprentice',
    classification: 'Apprenticeship',
    category: 'Cloud Apprenticeship',
    workMode: 'Hybrid',
    location: 'Bangalore, KA',
    stipend: '₹45,000 / Month',
    duration: '12 Months',
    deadline: 'Oct 20, 2026',
    status: 'Active',
    applicantsCount: 22,
    description: 'Structured 1-year apprenticeship program pairing you with senior Google Cloud architects to master CI/CD, Kubernetes orchestration, and cloud security.',
    responsibilities: [
      'Manage CI/CD pipeline automation scripts using Terraform & Ansible',
      'Monitor multi-region Kubernetes clusters',
      'Participate in cloud infrastructure post-mortems and incident resolution'
    ],
    skillRequirements: {
      mandatorySkills: ['Linux CLI', 'Docker', 'Python or Bash'],
      preferredSkills: ['Kubernetes', 'GCP', 'Terraform'],
      proficiencyLevel: 'Beginner - Intermediate',
      qualification: 'Diploma or B.E. / B.Tech in CSE/ECE/EE',
      certifications: ['Google Cloud Digital Leader'],
      experience: 'Fresher',
      softSkills: ['Adaptability', 'Troubleshooting']
    }
  },
  {
    id: 'opp_004',
    title: 'Generative AI Industry Live Project',
    classification: 'Live project',
    category: 'Industry Mentored Project',
    workMode: 'Remote',
    location: 'Online',
    duration: '3 Months',
    deadline: 'Sep 25, 2026',
    status: 'Active',
    applicantsCount: 30,
    description: 'Build a practical RAG (Retrieval-Augmented Generation) internal knowledge assistant for enterprise document searching using Gemini APIs.',
    responsibilities: [
      'Develop vector embedding pipelines using Pinecone / FAISS',
      'Construct React UI frontends with stream responses',
      'Deliver final benchmark demo to Google engineering directors'
    ],
    skillRequirements: {
      mandatorySkills: ['Python', 'LangChain / LlamaIndex', 'React.js'],
      preferredSkills: ['Vector Databases', 'REST APIs'],
      proficiencyLevel: 'Intermediate',
      qualification: 'Enrolled in accredited Degree / B.Tech',
      certifications: ['GenAI Fundamentals Certificate'],
      experience: 'Hands-on Projects',
      softSkills: ['Presentation Skills', 'Self-discipline']
    }
  }
];

export const CANDIDATES_PIPELINE = [
  {
    id: 'cand_101',
    name: 'Aarav Sharma',
    headline: 'B.Tech CS Student @ IIT Bombay | GenAI & Systems Enthusiast',
    email: 'aarav.sharma@iitb.ac.in',
    phone: '+91 98765 43210',
    location: 'Mumbai, MH',
    appliedRole: 'Software Engineer — AI & Cloud Systems',
    opportunityId: 'opp_001',
    stage: 'Interview', // Applied -> Screening -> Shortlisted -> Interview -> Selected / Rejected -> Placed
    appliedDate: 'Sep 02, 2026',
    aiMatchScore: 94,
    readinessStatus: 'Highly Ready',
    assessmentScore: 92,
    aiInterviewScore: 90,
    matchedSkills: ['Python', 'Data Structures & Algorithms', 'C++', 'TensorFlow', 'System Design'],
    missingSkills: ['Kubernetes (Beginner)'],
    riskIndicators: ['Low industry internship experience (compensated by top projects)'],
    matchRationale: 'Exceptional DSA proficiency (95%), 3 published AI projects, Google Cloud Certified. High synergy with AI Cloud engineering responsibilities.',
    education: 'B.Tech in Computer Science & Engineering, IIT Bombay (CGPA: 9.2/10, 2027)',
    experience: 'ML Research Intern @ IISc (3 Mos) | Google Developer Student Club Lead',
    certifications: ['Google Cloud Associate Cloud Engineer', 'DeepLearning.AI TensorFlow Developer'],
    projects: [
      'Distributed Vector Search Engine — C++ and gRPC',
      'Multimodal Crop Diagnostic App — PyTorch Mobile'
    ],
    resumeUrl: '#',
    interviewDetails: {
      type: 'Technical System Design & Coding',
      interviewer: 'Rohan Mehta (Staff Engineer, Google)',
      scheduledTime: 'Sep 12, 2026 at 3:00 PM IST',
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      score: 92,
      notes: 'Demonstrated strong algorithmic reasoning on distributed hash tables.',
      decision: 'Recommend Hire'
    },
    offerDetails: {
      offerStatus: 'Pending Final Selection',
      joiningDate: 'Jul 01, 2027',
      placementStatus: 'In Pipeline'
    }
  },
  {
    id: 'cand_102',
    name: 'Ananya Verma',
    headline: 'M.Tech AI Student @ IISc Bangalore | PyTorch & Transformer Specialist',
    email: 'ananya.v@iisc.ac.in',
    phone: '+91 98111 22334',
    location: 'Bangalore, KA',
    appliedRole: 'Machine Learning Research Intern',
    opportunityId: 'opp_002',
    stage: 'Selected',
    appliedDate: 'Sep 01, 2026',
    aiMatchScore: 97,
    readinessStatus: 'Production Ready',
    assessmentScore: 95,
    aiInterviewScore: 96,
    matchedSkills: ['PyTorch', 'Deep Learning', 'Python', 'NLP', 'Transformers', 'JAX'],
    missingSkills: [],
    riskIndicators: ['None identified'],
    matchRationale: 'Author of 2 EMNLP paper submissions on Indian Regional Language translation. Perfect match for Google Research India internship.',
    education: 'M.Tech in Artificial Intelligence, IISc Bangalore (CGPA: 9.6/10, 2027)',
    experience: 'Research Fellow @ Microsoft Research India (6 Mos)',
    certifications: ['NVIDIA Certified Deep Learning Specialist', 'AWS ML Specialty'],
    projects: [
      'IndicTransformer: Low-Resource NMT Model',
      'Quantized Vision Transformer on Raspberry Pi'
    ],
    resumeUrl: '#',
    interviewDetails: {
      type: 'Research & Technical Deep Dive',
      interviewer: 'Dr. Anand Ramanathan (Principal Scientist, Google)',
      scheduledTime: 'Sep 05, 2026',
      meetingLink: 'https://meet.google.com/res-interview',
      score: 96,
      notes: 'Outstanding clarity on transformer cross-attention mechanisms.',
      decision: 'Selected for Internship'
    },
    offerDetails: {
      offerStatus: 'Offer Issued',
      joiningDate: 'Jan 05, 2027',
      placementStatus: 'Placed'
    }
  },
  {
    id: 'cand_103',
    name: 'Rohan Deshmukh',
    headline: 'B.E. Computer Engineering @ VJTI Mumbai | Cloud & DevOps Fanatic',
    email: 'rohan.d@vjti.ac.in',
    phone: '+91 97654 12345',
    location: 'Mumbai, MH',
    appliedRole: 'Cloud DevOps & Infrastructure Apprentice',
    opportunityId: 'opp_003',
    stage: 'Shortlisted',
    appliedDate: 'Sep 03, 2026',
    aiMatchScore: 88,
    readinessStatus: 'Ready with Mentorship',
    assessmentScore: 85,
    aiInterviewScore: 84,
    matchedSkills: ['Linux CLI', 'Docker', 'Python', 'Kubernetes', 'GCP'],
    missingSkills: ['Terraform (Basic)'],
    riskIndicators: ['Needs practical exposure to multi-cloud Terraform setups'],
    matchRationale: 'Built automated CI/CD pipelines for college techfest. Strong foundational Linux & Docker skills.',
    education: 'B.E. Computer Engineering, VJTI Mumbai (CGPA: 8.4/10, 2027)',
    experience: 'DevOps Lead @ VJTI Student Chapter',
    certifications: ['Google Cloud Digital Leader', 'Docker Certified Associate'],
    projects: [
      'Kubernetes Cluster Auto-scaler on GCP',
      'Automated Microservice Monitoring Stack (Prometheus + Grafana)'
    ],
    resumeUrl: '#',
    interviewDetails: {
      type: 'DevOps & Linux Practical Round',
      interviewer: 'Sunil Rao (DevOps Manager)',
      scheduledTime: 'Sep 15, 2026 at 2:00 PM IST',
      meetingLink: 'https://meet.google.com/devops-interview',
      score: 85,
      notes: 'Good script writing skills in Bash and Python.',
      decision: 'Proceeding to Next Round'
    },
    offerDetails: {
      offerStatus: 'Under Evaluation',
      joiningDate: 'Jul 01, 2027',
      placementStatus: 'In Pipeline'
    }
  },
  {
    id: 'cand_104',
    name: 'Priya Iyer',
    headline: 'B.Tech IT @ NIT Trichy | Full-Stack & GenAI Builder',
    email: 'priya.iyer@nitt.edu',
    phone: '+91 94444 55566',
    location: 'Chennai, TN',
    appliedRole: 'Generative AI Industry Live Project',
    opportunityId: 'opp_004',
    stage: 'Screening',
    appliedDate: 'Sep 04, 2026',
    aiMatchScore: 91,
    readinessStatus: 'Highly Ready',
    assessmentScore: 89,
    aiInterviewScore: 88,
    matchedSkills: ['Python', 'LangChain', 'React.js', 'REST APIs', 'Vector Databases'],
    missingSkills: ['LlamaIndex'],
    riskIndicators: ['None'],
    matchRationale: 'Built 2 full-stack LLM wrapper tools on GitHub with 200+ stars. High domain match for Gemini Live Project.',
    education: 'B.Tech Information Technology, NIT Trichy (CGPA: 8.9/10, 2027)',
    experience: 'Web Development Intern @ Freshworks (2 Mos)',
    certifications: ['freeCodeCamp Full Stack Developer', 'GenAI Fundamentals Certificate'],
    projects: [
      'DocuQuery: PDF AI Assistant using LangChain & Pinecone',
      'AI Code Review Assistant Chrome Extension'
    ],
    resumeUrl: '#',
    interviewDetails: {
      type: 'Portfolio & Live Project Screening',
      interviewer: 'Meera Nair (Senior Product Manager)',
      scheduledTime: 'Sep 14, 2026',
      meetingLink: 'https://meet.google.com/proj-screen',
      score: 89,
      notes: 'Impressed by GitHub portfolio and clean React frontend code.',
      decision: 'Shortlisted'
    },
    offerDetails: {
      offerStatus: 'Screening In Progress',
      joiningDate: 'Oct 01, 2026',
      placementStatus: 'In Pipeline'
    }
  },
  {
    id: 'cand_105',
    name: 'Karan Patel',
    headline: 'B.Tech Computer Engineering @ BITS Pilani',
    email: 'karan.patel@bits-pilani.ac.in',
    phone: '+91 99887 76655',
    location: 'Hyderabad, TS',
    appliedRole: 'Software Engineer — AI & Cloud Systems',
    opportunityId: 'opp_001',
    stage: 'Placed',
    appliedDate: 'Aug 28, 2026',
    aiMatchScore: 98,
    readinessStatus: 'Production Ready',
    assessmentScore: 98,
    aiInterviewScore: 97,
    matchedSkills: ['Python', 'Data Structures & Algorithms', 'C++', 'TensorFlow', 'Kubernetes', 'System Design'],
    missingSkills: [],
    riskIndicators: [],
    matchRationale: 'ACM ICPC Regional Finalist. Perfect 100% score on algorithmic evaluation and system design interview.',
    education: 'B.Tech CS, BITS Pilani (CGPA: 9.8/10, 2027)',
    experience: 'Software Engineering Intern @ Microsoft (3 Mos)',
    certifications: ['AWS Certified Solutions Architect'],
    projects: [
      'High-Throughput Distributed Shared Memory Engine',
      'Real-Time Ray Tracing Renderer in C++'
    ],
    resumeUrl: '#',
    interviewDetails: {
      type: 'Final Executive & Technical Round',
      interviewer: 'Vikram Sethi (VP Engineering, Google Cloud)',
      scheduledTime: 'Sep 02, 2026',
      meetingLink: 'https://meet.google.com/final-karan',
      score: 98,
      notes: 'Exceptional candidate. Extend immediate PPO offer.',
      decision: 'Hire & Issue Offer'
    },
    offerDetails: {
      offerStatus: 'Accepted',
      joiningDate: 'Jun 15, 2027',
      placementStatus: 'Placed'
    }
  }
];

export const RECRUITMENT_STAGES = [
  'Applied',
  'Screening',
  'Shortlisted',
  'Interview',
  'Selected',
  'Placed'
];

export const INDUSTRY_ANALYTICS = {
  pipelineDistribution: [
    { stage: 'Applied', count: 142 },
    { stage: 'Screening', count: 65 },
    { stage: 'Shortlisted', count: 24 },
    { stage: 'Interview', count: 12 },
    { stage: 'Selected', count: 6 },
    { stage: 'Placed', count: 5 }
  ],
  topSkillsDemanded: [
    { skill: 'Python', demand: 95 },
    { skill: 'Data Structures & Algorithms', demand: 90 },
    { skill: 'PyTorch / TensorFlow', demand: 84 },
    { skill: 'Docker & Kubernetes', demand: 76 },
    { skill: 'System Design', demand: 70 },
    { skill: 'React / Web Tech', demand: 62 }
  ],
  hiringTrends: [
    { month: 'May', hires: 2 },
    { month: 'Jun', hires: 4 },
    { month: 'Jul', hires: 3 },
    { month: 'Aug', hires: 5 },
    { month: 'Sep', hires: 6 }
  ]
};

export const COMPANY_NOTIFICATIONS = [
  {
    id: 'cn_1',
    title: 'New High-Match Applicant',
    message: 'Aarav Sharma (94% AI Match) applied for Software Engineer — AI & Cloud Systems.',
    time: '1 hour ago',
    unread: true
  },
  {
    id: 'cn_2',
    title: 'Interview Scheduled',
    message: 'Technical interview with Ananya Verma confirmed for Sep 12 at 3:00 PM.',
    time: '3 hours ago',
    unread: true
  },
  {
    id: 'cn_3',
    title: 'Candidate Offer Accepted',
    message: 'Karan Patel accepted your full-time Software Engineer offer!',
    time: 'Yesterday',
    unread: false
  },
  {
    id: 'cn_4',
    title: 'AI Recommendation Batch Ready',
    message: 'HireMe AI engine matched 18 top candidates for your Machine Learning Research Internship.',
    time: '2 days ago',
    unread: false
  }
];
