/**
 * aiMatchingEngine.js
 * Modular AI Skill-to-Opportunity Engine for HireMe.
 * Designed to be replaced seamlessly by a backend ML/AI API endpoint.
 */

export const MOCK_COMPANIES = {
  Google: {
    name: 'Google India',
    logo: '🌐',
    color: 'from-blue-600 to-red-500',
    tagline: 'Organize the world\'s information and make it universally accessible',
    rating: 4.8,
    reviews: '14.2k',
    employees: '10,000+ in India',
    website: 'careers.google.com',
    headquarters: 'Mountain View, CA (India HQ: Bangalore)',
    overview: 'Google is a global technology leader focused on improving the ways people connect with information. Our innovations in web search, cloud computing, artificial intelligence, and mobile operating systems have made our products standard components of digital life.',
    culture: ['Innovation First', 'Psychological Safety', 'Open Source Support', 'Continuous Learning']
  },
  Microsoft: {
    name: 'Microsoft India',
    logo: '🪟',
    color: 'from-blue-500 to-cyan-500',
    tagline: 'Empower every person and every organization on the planet to achieve more',
    rating: 4.7,
    reviews: '12.8k',
    employees: '18,000+ in India',
    website: 'careers.microsoft.com',
    headquarters: 'Redmond, WA (India HQ: Hyderabad)',
    overview: 'Microsoft enables digital transformation for the era of an intelligent cloud and an intelligent edge. Our mission is to empower every person and organization on the planet to achieve more through technology.',
    culture: ['Growth Mindset', 'Diversity & Inclusion', 'Customer Obsession', 'One Microsoft']
  },
  Amazon: {
    name: 'Amazon Development Centre',
    logo: '📦',
    color: 'from-amber-500 to-orange-600',
    tagline: 'Earth\'s most customer-centric company',
    rating: 4.5,
    reviews: '22.1k',
    employees: '100,000+ in India',
    website: 'amazon.jobs',
    headquarters: 'Seattle, WA (India HQ: Bangalore)',
    overview: 'Amazon is guided by four principles: customer obsession rather than competitor focus, passion for invention, commitment to operational excellence, and long-term thinking.',
    culture: ['Leadership Principles', 'Bias for Action', 'Frugality', 'Ownership']
  },
  TCS: {
    name: 'Tata Consultancy Services',
    logo: '🔷',
    color: 'from-blue-700 to-indigo-800',
    tagline: 'Building on Belief',
    rating: 4.2,
    reviews: '45.8k',
    employees: '600,000+ Global',
    website: 'tcs.com/careers',
    headquarters: 'Mumbai, Maharashtra',
    overview: 'TCS is an IT services, consulting and business solutions organization that has been partnering with many of the world\'s largest businesses in their transformation journeys for over 50 years.',
    culture: ['Integrity & Respect', 'Excellence', 'Learning Culture', 'Community Impact']
  },
  Infosys: {
    name: 'Infosys Limited',
    logo: '🟦',
    color: 'from-blue-600 to-cyan-700',
    tagline: 'Navigate your next',
    rating: 4.3,
    reviews: '38.4k',
    employees: '320,000+ Global',
    website: 'infosys.com/careers',
    headquarters: 'Bangalore, Karnataka',
    overview: 'Infosys is a global leader in next-generation digital services and consulting. We enable clients in more than 56 countries to navigate their digital transformation.',
    culture: ['Client Value', 'Leadership by Example', 'Fairness', 'Trust']
  },
  Accenture: {
    name: 'Accenture India',
    logo: '🟣',
    color: 'from-purple-600 to-pink-600',
    tagline: 'Let there be change',
    rating: 4.4,
    reviews: '31.2k',
    employees: '300,000+ in India',
    website: 'accenture.com/careers',
    headquarters: 'Dublin, Ireland (India HQ: Bangalore)',
    overview: 'Accenture is a leading global professional services company, providing a broad range of services in strategy and consulting, interactive, technology and operations.',
    culture: ['Shared Success', 'Inclusion', 'Vibrant Workplaces', 'Ethics']
  },
  Zoho: {
    name: 'Zoho Corporation',
    logo: '⚡',
    color: 'from-emerald-600 to-teal-500',
    tagline: 'Your life\'s work, powered by our life\'s work',
    rating: 4.6,
    reviews: '8.9k',
    employees: '15,000+ Global',
    website: 'zoho.com/careers',
    headquarters: 'Chennai, Tamil Nadu',
    overview: 'Zoho is a bootstrapped SaaS pioneer creating software to run your entire business. With 55+ apps in nearly every major business category, Zoho is one of the world\'s most prolific software companies.',
    culture: ['Bootstrapped Pride', 'Deep Tech Focus', 'No Micro-management', 'Rural Tech Drive']
  },
  Zepto: {
    name: 'Zepto Tech',
    logo: '🚀',
    color: 'from-purple-600 to-indigo-600',
    tagline: '10-minute grocery delivery at your doorstep',
    rating: 4.5,
    reviews: '3.4k',
    employees: '2,500+',
    website: 'zepto.co/careers',
    headquarters: 'Mumbai / Bangalore',
    overview: 'Zepto is India\'s fastest-growing quick-commerce platform delivering groceries and essentials in 10 minutes. Powered by high-throughput real-time logistics and deep learning dispatch engines.',
    culture: ['High Velocity', 'Extreme Ownership', 'Data-Driven', 'First Principles']
  },
  Flipkart: {
    name: 'Flipkart Internet',
    logo: '🛍️',
    color: 'from-blue-500 to-yellow-500',
    tagline: 'Ab Har Wish Hogi Poori',
    rating: 4.6,
    reviews: '16.5k',
    employees: '40,000+',
    website: 'flipkartcareers.com',
    headquarters: 'Bangalore, Karnataka',
    overview: 'Flipkart is India\'s leading e-commerce marketplace leading the digital commerce transformation with tech innovation across supply chain, payments, and AI recommendations.',
    culture: ['Audacity', 'Bias for Action', 'Customer Centricity', 'Integrity']
  }
};

export const RAW_OPPORTUNITIES = [
  {
    id: 'opp_google_01',
    companyKey: 'Google',
    title: 'AI / ML Graduate Engineer (2026 Batch)',
    type: 'Full-time Job',
    category: 'AI/ML Engineer',
    industry: 'Product Technology',
    workMode: 'Hybrid',
    location: 'Bangalore, KA',
    experience: 'Fresher / 0-1 Yr',
    package: '₹22.5 - ₹28.0 LPA',
    deadline: 'Sep 30, 2026',
    postedDaysAgo: 2,
    applicantsCount: 420,
    skills: ['Python', 'Machine Learning', 'PyTorch', 'FastAPI', 'Data Structures & Algorithms'],
    softSkills: ['Problem Solving', 'Analytical Thinking', 'Team Collaboration'],
    overview: 'Join Google Research & Engineering team in Bangalore to build next-generation Transformer models, ML inference pipelines, and scalable AI infrastructure powering global search and cloud APIs.',
    responsibilities: [
      'Design, train, and evaluate deep learning models for NLP and computer vision tasks.',
      'Optimize model inference speed and memory footprint using TensorRT and ONNX Runtime.',
      'Collaborate with global software engineering teams to deploy AI microservices into production.',
      'Participate in code reviews, write high-coverage unit tests, and maintain documentation.'
    ],
    requiredQualifications: [
      'B.Tech / M.Tech in Computer Science, AI, Data Science or related quantitative field.',
      'Strong proficiency in Python and familiarity with PyTorch or TensorFlow.',
      'Solid foundations in Data Structures, Algorithms, and Object-Oriented Design.',
      'Minimum CGPA of 8.0/10.0 or equivalent academic record.'
    ],
    preferredQualifications: [
      'Prior internship experience in AI research or software development.',
      'Publications in top AI conferences (CVPR, NeurIPS, EMNLP) or open-source contributions.',
      'Hands-on experience with vector databases (Chroma, FAISS) and LLM prompt frameworks.'
    ]
  },
  {
    id: 'opp_microsoft_01',
    companyKey: 'Microsoft',
    title: 'Software Development Engineer - Cloud & AI',
    type: 'Full-time Job',
    category: 'Full Stack Engineer',
    industry: 'Product Technology',
    workMode: 'Hybrid',
    location: 'Hyderabad, TS',
    experience: 'Fresher / 0-2 Yrs',
    package: '₹20.0 - ₹24.0 LPA',
    deadline: 'Oct 05, 2026',
    postedDaysAgo: 1,
    applicantsCount: 680,
    skills: ['React.js', 'Node.js', 'Python', 'Azure', 'C# / .NET', 'SQL'],
    softSkills: ['Communication', 'Critical Thinking', 'Agile Mindset'],
    overview: 'Microsoft Azure Core engineering team is seeking passionate Software Development Engineers to build hyper-scale cloud microservices, developer tools, and enterprise AI integrations.',
    responsibilities: [
      'Develop end-to-end full stack features using React, TypeScript, and cloud-native backend services.',
      'Architect resilient REST and gRPC microservices hosted on Azure Kubernetes Service (AKS).',
      'Monitor system health, write automated CI/CD pipelines, and participate in on-call rotations.'
    ],
    requiredQualifications: [
      'B.Tech / B.E. degree in Computer Science, IT, or Electrical Engineering.',
      'Hands-on experience with modern JavaScript frameworks (React) and backend languages (Node/Python/C#).',
      'Understanding of relational databases (PostgreSQL/SQL Server) and distributed caching.'
    ],
    preferredQualifications: [
      'Microsoft Azure Certification (AZ-900 or AZ-204).',
      'Experience in building responsive web UI with TailwindCSS and state management (Redux/Zustand).'
    ]
  },
  {
    id: 'opp_amazon_01',
    companyKey: 'Amazon',
    title: 'SDE Intern - Applied Machine Learning',
    type: 'Internship',
    category: 'AI/ML Engineer',
    industry: 'E-Commerce',
    workMode: 'On-site',
    location: 'Bangalore, KA',
    experience: 'Pre-final / Final Year Student',
    package: '₹80,000 / month Stipend',
    deadline: 'Sep 25, 2026',
    postedDaysAgo: 3,
    applicantsCount: 890,
    skills: ['Python', 'Machine Learning', 'SQL / PostgreSQL', 'AWS', 'Data Structures & Algorithms'],
    softSkills: ['Customer Focus', 'Bias for Action', 'Problem Solving'],
    overview: '6-month intensive internship with Amazon Personalization Engine team. Interns work directly on production recommendation systems serving hundreds of millions of daily customers.',
    responsibilities: [
      'Build feature engineering pipelines for customer behavior predicting models.',
      'Perform A/B testing analysis on ML model deployments using AWS SageMaker.',
      'Present end-of-internship project results to senior Amazon technical leaders for PPO conversion.'
    ],
    requiredQualifications: [
      'Currently enrolled in 3rd or 4th year B.Tech/M.Tech (CS/IT/Data Science).',
      'Strong coding skills in Python/C++ and statistical modeling capabilities.',
      'Demonstrated project work in Machine Learning or Data Mining.'
    ],
    preferredQualifications: [
      'Experience with AWS cloud services (S3, EC2, SageMaker, Lambda).',
      'High ranking on Competitive Programming platforms (CodeChef / LeetCode).'
    ]
  },
  {
    id: 'opp_zoho_01',
    companyKey: 'Zoho',
    title: 'Full Stack Product Developer',
    type: 'Full-time Job',
    category: 'Full Stack Engineer',
    industry: 'Enterprise SaaS',
    workMode: 'On-site',
    location: 'Chennai, TN',
    experience: 'Fresher / 0-1 Yr',
    package: '₹12.0 - ₹16.0 LPA',
    deadline: 'Oct 12, 2026',
    postedDaysAgo: 4,
    applicantsCount: 310,
    skills: ['React.js', 'FastAPI', 'Node.js', 'SQL / PostgreSQL', 'Docker'],
    softSkills: ['Team Collaboration', 'Self-Learner', 'Attention to Detail'],
    overview: 'Zoho Corporation is hiring self-driven product developers to build the core architecture of Zoho Creator and Zoho CRM software suites used by 100M+ users globally.',
    responsibilities: [
      'Build scalable web app interfaces and efficient backend REST APIs.',
      'Write clean, modular code with zero external dependency philosophy.',
      'Work closely with product designers and QA engineers to deliver weekly releases.'
    ],
    requiredQualifications: [
      'Degree in Engineering or Computer Applications (B.Tech, B.E., MCA, B.Sc CS).',
      'Strong command over JavaScript, HTML5, CSS3, and modern backend frameworks.',
      'Good understanding of relational database schema design.'
    ],
    preferredQualifications: [
      'Personal tech blog or active GitHub profile displaying 3+ full-stack projects.',
      'Knowledge of web performance optimization and browser rendering engines.'
    ]
  },
  {
    id: 'opp_zepto_01',
    companyKey: 'Zepto',
    title: 'Backend Systems & Logistics Intern',
    type: 'Internship',
    category: 'Backend Engineer',
    industry: 'FinTech / Logistics',
    workMode: 'Hybrid',
    location: 'Mumbai, MH',
    experience: '3rd / 4th Year Student',
    package: '₹65,000 / month Stipend',
    deadline: 'Sep 22, 2026',
    postedDaysAgo: 1,
    applicantsCount: 520,
    skills: ['FastAPI', 'Python', 'SQL / PostgreSQL', 'Docker', 'Git & GitHub'],
    softSkills: ['High Velocity', 'Adaptability', 'Ownership'],
    overview: 'Join Zepto Tech team building high-throughput low-latency microservices for dark-store dispatch management, automated routing, and inventory tracking.',
    responsibilities: [
      'Develop microservices handling 100,000+ API requests per minute with <50ms latency.',
      'Optimize database queries and implement Redis caching layers.',
      'Integrate real-time WebSocket telemetry for delivery partner tracking.'
    ],
    requiredQualifications: [
      'Pursuing B.Tech/B.E. in CS/IT.',
      'Proficiency in Python/Go/Node.js and RESTful API standards.',
      'Familiarity with SQL database indexing and concurrency handling.'
    ],
    preferredQualifications: [
      'Experience with Docker containerization and Kafka message queues.',
      'Familiarity with Redis and Distributed Systems fundamentals.'
    ]
  },
  {
    id: 'opp_flipkart_01',
    companyKey: 'Flipkart',
    title: 'Data Science & Search AI Associate',
    type: 'Full-time Job',
    category: 'Data Scientist',
    industry: 'E-Commerce',
    workMode: 'Hybrid',
    location: 'Bangalore, KA',
    experience: 'Fresher / 0-2 Yrs',
    package: '₹18.0 - ₹22.0 LPA',
    deadline: 'Oct 01, 2026',
    postedDaysAgo: 2,
    applicantsCount: 390,
    skills: ['Python', 'Machine Learning', 'TensorFlow / PyTorch', 'SQL / PostgreSQL'],
    softSkills: ['Analytical Thinking', 'Problem Solving', 'Data Storytelling'],
    overview: 'Flipkart Search AI team builds semantic search models, query expansion algorithms, and computer vision product discovery tools for India\'s largest e-commerce platform.',
    responsibilities: [
      'Build search relevance models using BERT and domain-adapted embeddings.',
      'Analyze query logs to extract intent and boost conversion rates.',
      'Collaborate with product managers to test new search ranking algorithms.'
    ],
    requiredQualifications: [
      'Degree in Computer Science, Statistics, Mathematics or Data Analytics.',
      'Solid understanding of supervised & unsupervised ML algorithms.',
      'Hands-on experience with Pandas, Scikit-Learn, PyTorch/TensorFlow.'
    ],
    preferredQualifications: [
      'Experience with ElasticSearch, Solr, or FAISS vector search engines.',
      'Kaggle competition participation or proven data science portfolio.'
    ]
  },
  {
    id: 'opp_tcs_01',
    companyKey: 'TCS',
    title: 'TCS Digital Engineer (Innovator Role)',
    type: 'Full-time Job',
    category: 'Full Stack Engineer',
    industry: 'IT Services & Consulting',
    workMode: 'Hybrid',
    location: 'Pune / Mumbai / Hyderabad',
    experience: 'Fresher (2026 Passout)',
    package: '₹9.0 - ₹11.5 LPA',
    deadline: 'Oct 15, 2026',
    postedDaysAgo: 5,
    applicantsCount: 1420,
    skills: ['Python', 'React.js', 'SQL / PostgreSQL', 'Git & GitHub'],
    softSkills: ['Communication', 'Teamwork', 'Punctuality'],
    overview: 'TCS Digital hiring drive for high-performing engineering freshers to work on enterprise digital transformation projects for Fortune 500 global clients.',
    responsibilities: [
      'Develop web components and microservices according to client specifications.',
      'Participate in agile sprints, daily standups, and unit testing.',
      'Undergo specialized cloud and AI certification tracks paid by TCS.'
    ],
    requiredQualifications: [
      'B.Tech / B.E. / M.Tech in any engineering discipline with >70% aggregate.',
      'Good command over at least one programming language (Python, Java, C++).',
      'No active backlogs at time of joining.'
    ],
    preferredQualifications: [
      'TCS NQT / Digital test high percentile score.',
      'Certifications in Cloud (AWS/Azure/GCP) or Web Development.'
    ]
  },
  {
    id: 'opp_accenture_01',
    companyKey: 'Accenture',
    title: 'Cloud & DevOps Trainee Engineer',
    type: 'Internship',
    category: 'Cloud Architect',
    industry: 'IT Services & Consulting',
    workMode: 'Remote',
    location: 'Pan India (Remote)',
    experience: 'Final Year Student',
    package: '₹35,000 / month Stipend',
    deadline: 'Sep 28, 2026',
    postedDaysAgo: 3,
    applicantsCount: 710,
    skills: ['Docker', 'Cloud (AWS Basics)', 'Git & GitHub', 'Python'],
    softSkills: ['Collaboration', 'Problem Solving', 'Customer Service'],
    overview: 'Remote apprenticeship program focused on Cloud Infrastructure, CI/CD automation, Kubernetes deployment, and Infrastructure-as-Code (Terraform).',
    responsibilities: [
      'Assist cloud engineers in writing Dockerfiles and Kubernetes manifests.',
      'Automate deployment pipelines using GitHub Actions and Jenkins.',
      'Perform cloud security audits and monitoring dashboard setups.'
    ],
    requiredQualifications: [
      'Final year student in B.Tech / MCA / B.Sc CS.',
      'Basic knowledge of Linux command line, networking, and Git.',
      'Understanding of Cloud concepts (IaaS, PaaS, SaaS).'
    ],
    preferredQualifications: [
      'AWS Cloud Practitioner or CKA (Certified Kubernetes Administrator) progress.',
      'Shell scripting or Python automation experience.'
    ]
  }
];

/**
 * AI Match Score Algorithm
 */
export function calculateAIMatchScore(opp, prefs = {}) {
  let score = 50; // baseline

  // 1. Skill Overlap (Weight: 40%)
  const userSkills = (prefs.technicalSkills || []).map(s => s.toLowerCase());
  const oppSkills = (opp.skills || []).map(s => s.toLowerCase());
  
  if (oppSkills.length > 0 && userSkills.length > 0) {
    const matches = oppSkills.filter(s => userSkills.some(us => us.includes(s) || s.includes(us)));
    const skillRatio = matches.length / oppSkills.length;
    score += Math.round(skillRatio * 35);
  } else {
    score += 15;
  }

  // 2. Role Alignment (Weight: 20%)
  const targetRoles = (prefs.targetRoles || []).map(r => r.toLowerCase());
  if (targetRoles.length > 0) {
    const roleMatch = targetRoles.some(tr => opp.category.toLowerCase().includes(tr) || opp.title.toLowerCase().includes(tr));
    if (roleMatch) score += 15;
  } else {
    score += 10;
  }

  // 3. Industry Fit (Weight: 15%)
  const preferredIndustries = (prefs.preferredIndustries || []).map(i => i.toLowerCase());
  if (preferredIndustries.length > 0) {
    const indMatch = preferredIndustries.some(pi => opp.industry.toLowerCase().includes(pi));
    if (indMatch) score += 10;
  } else {
    score += 8;
  }

  // 4. Dream Company Fit (Weight: 15%)
  const dreamCompanies = (prefs.dreamCompanies || []).map(c => c.toLowerCase());
  if (dreamCompanies.length > 0) {
    const companyMatch = dreamCompanies.some(dc => opp.companyKey.toLowerCase().includes(dc) || dc.includes(opp.companyKey.toLowerCase()));
    if (companyMatch) score += 10;
  } else {
    score += 5;
  }

  // 5. Work Mode & Location (Weight: 10%)
  if (prefs.workModes && prefs.workModes.includes(opp.workMode)) {
    score += 5;
  }
  if (prefs.locations && prefs.locations.some(l => opp.location.toLowerCase().includes(l.toLowerCase()))) {
    score += 5;
  }

  // Cap between 65% and 98% for realistic mock representation
  return Math.min(Math.max(score, 65), 98);
}

/**
 * Return scored & sorted recommendations
 */
export function getPersonalizedRecommendations(userPreferences = {}) {
  const scored = RAW_OPPORTUNITIES.map(opp => {
    const companyInfo = MOCK_COMPANIES[opp.companyKey] || {
      name: opp.companyKey,
      logo: '🏢',
      color: 'from-slate-600 to-slate-800'
    };

    const matchPercentage = calculateAIMatchScore(opp, userPreferences);

    return {
      ...opp,
      company: companyInfo.name,
      logo: companyInfo.logo,
      companyDetails: companyInfo,
      matchPercentage,
      matchBreakdown: {
        skillFit: Math.min(matchPercentage + 2, 98),
        industryFit: Math.min(matchPercentage - 3, 95),
        roleAlignment: Math.min(matchPercentage + 1, 99)
      }
    };
  });

  return scored.sort((a, b) => b.matchPercentage - a.matchPercentage);
}
