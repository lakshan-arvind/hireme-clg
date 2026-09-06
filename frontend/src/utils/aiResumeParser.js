/**
 * aiResumeParser.js
 * Modular AI Resume Parsing & Skill-to-Job Mapping Engine for HireMe.
 * Can be replaced by real LLM (e.g. Gemini / OpenAI / PyPDF parsing) backend endpoints.
 */

export function parseResumeDocument(fileName = 'Rahul_Sharma_Resume.pdf', fileSize = '1.4 MB', targetJob = null) {
  const defaultRequiredSkills = targetJob?.skills || [
    'Python', 'Machine Learning', 'PyTorch', 'FastAPI', 'Data Structures & Algorithms'
  ];

  // Simulated AI parsing extracted profile from uploaded document
  const extractedData = {
    fileName,
    fileSize,
    parsedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    candidateName: 'Rahul Sharma',
    contactEmail: 'student@hireme.ai',
    contactPhone: '+91 98765 43210',
    summary: 'High-performing 3rd Year B.Tech Computer Science student specializing in AI/ML infrastructure, neural networks, and web services. Experienced in PyTorch, React, and FastAPI.',
    
    extractedEducation: [
      {
        degree: 'B.Tech Computer Science & Engineering',
        institution: 'IIT Bombay',
        duration: '2022 - 2026',
        cgpa: '8.7 / 10.0'
      }
    ],

    extractedTechnicalSkills: [
      'Python', 'React.js', 'Machine Learning', 'PyTorch',
      'FastAPI', 'SQL / PostgreSQL', 'Docker', 'Git & GitHub', 'Data Structures & Algorithms'
    ],

    extractedSoftSkills: [
      'Problem Solving', 'Analytical Thinking', 'Team Collaboration', 'Critical Thinking'
    ],

    extractedProjects: [
      {
        title: 'HireMatch AI — Skill Matching Engine',
        tech: 'Python, FastAPI, React, FAISS, PostgreSQL',
        description: 'Built real-time job-skill matching system utilizing vector embeddings. Processed 10,000+ candidate profiles.'
      },
      {
        title: 'Real-Time Object Detection Dashboard',
        tech: 'Python, YOLOv8, OpenCV, Streamlit',
        description: 'YOLO-based object detection pipeline with custom video stream processing.'
      }
    ],

    extractedExperience: [
      {
        role: 'AI Engineering Intern',
        company: 'TechCorp Labs',
        duration: 'May 2025 - Jul 2025',
        description: 'Developed OCR extraction microservice in PyTorch and FastAPI. Improved text detection accuracy by 14%.'
      }
    ],

    extractedCertifications: [
      'NPTEL Elite Certificate — Python for Data Science',
      'AWS Cloud Practitioner (In Progress)',
      'DeepLearning.ai TensorFlow Developer Specialization'
    ],

    extractedAchievements: [
      'Smart India Hackathon 2025 — Finalist',
      'Google Summer of Code 2025 — Contributor',
      'ACM ICPC Regional 2024 — Qualified'
    ]
  };

  // Skill Mapping against Target Job Requirements
  const userSkillSet = new Set(extractedData.extractedTechnicalSkills.map(s => s.toLowerCase()));
  const requiredSkillList = defaultRequiredSkills;

  const matchedSkills = [];
  const missingSkills = [];

  requiredSkillList.forEach(reqSkill => {
    const isMatch = Array.from(userSkillSet).some(us => us.includes(reqSkill.toLowerCase()) || reqSkill.toLowerCase().includes(us));
    if (isMatch) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  const matchPercentage = Math.round((matchedSkills.length / Math.max(requiredSkillList.length, 1)) * 100);

  let matchVerdict = 'Strong Candidate Fit';
  if (matchPercentage < 60) matchVerdict = 'Partial Match — Needs Skill Upskilling';
  else if (matchPercentage >= 85) matchVerdict = 'High Compatibility — Recommended for Priority Assessment';

  extractedData.skillMapping = {
    targetRoleTitle: targetJob?.title || 'Target Job Opportunity',
    companyName: targetJob?.company || 'Hiring Partner',
    requiredSkills: requiredSkillList,
    matchedSkills,
    missingSkills,
    matchPercentage,
    matchVerdict
  };

  return extractedData;
}
