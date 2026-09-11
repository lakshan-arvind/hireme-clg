import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp, BookOpen, Building2, CheckCircle2, AlertTriangle, ArrowRight,
  Sparkles, Award, Play, Target, Check, RotateCcw, ExternalLink, ShieldCheck, Layers, ChevronRight, Brain
} from 'lucide-react';
import { STUDENT } from '../../../data/studentMockData';
import { useAuth } from '../../../context/AuthContext';
import {
  fetchSkillDashboard,
  getActiveSkillGaps,
  gapsToLearningResources,
} from '../../../services/skillProfileService';

const MAPPED_LEARNING_RESOURCES = [
  {
    gapSkill: 'System Design & High-Throughput Architecture',
    gapSeverity: 'Critical (-25% below Google threshold)',
    resources: [
      {
        id: 'res_1',
        title: 'System Design for Engineers & Distributed Systems',
        platform: 'Coursera (DeepLearning.ai)',
        logo: '🎓',
        difficulty: 'Intermediate',
        duration: '4 weeks (4 hrs/wk)',
        certificate: 'Verified Certificate',
        skillsCovered: ['Load Balancing', 'Redis Caching', 'Database Sharding', 'gRPC'],
        link: 'https://coursera.org'
      },
      {
        id: 'res_2',
        title: 'System Design Primer & Microservices Architecture',
        platform: 'GeeksforGeeks',
        logo: '🟢',
        difficulty: 'Beginner-Intermediate',
        duration: '3 weeks',
        certificate: 'Shareable Badge',
        skillsCovered: ['Scalability', 'API Gateway', 'CAP Theorem', 'Message Queues'],
        link: 'https://geeksforgeeks.org'
      }
    ]
  },
  {
    gapSkill: 'Cloud Architecture & Containerization',
    gapSeverity: 'Moderate (-12% below requirement)',
    resources: [
      {
        id: 'res_3',
        title: 'AWS Cloud Practitioner & Docker Fundamentals',
        platform: 'Udemy',
        logo: '🟣',
        difficulty: 'Beginner',
        duration: '2 weeks',
        certificate: 'Certificate of Completion',
        skillsCovered: ['Docker Containers', 'AWS EC2 & S3', 'IAM Roles', 'ECS'],
        link: 'https://udemy.com'
      },
      {
        id: 'res_4',
        title: 'Cloud Infrastructure & DevOps Essentials',
        platform: 'edX (MIT OpenCourseware)',
        logo: '📘',
        difficulty: 'Intermediate',
        duration: '6 weeks',
        certificate: 'Verified Certificate',
        skillsCovered: ['CI/CD Pipelines', 'Kubernetes Basics', 'Terraform'],
        link: 'https://edx.org'
      }
    ]
  },
  {
    gapSkill: 'Data Structures & Algorithmic Optimization',
    gapSeverity: 'Minor (-10% below threshold)',
    resources: [
      {
        id: 'res_5',
        title: 'Advanced Algorithms & Dynamic Programming',
        platform: 'freeCodeCamp',
        logo: '🔥',
        difficulty: 'Intermediate',
        duration: 'Self-Paced (Free)',
        certificate: 'Free Certification',
        skillsCovered: ['Dynamic Programming', 'Graph Theory', 'Time Complexity'],
        link: 'https://freecodecamp.org'
      }
    ]
  }
];

const ALTERNATIVE_COMPANIES = [
  {
    id: 'alt_zoho',
    company: 'Zoho Corporation',
    logo: '⚡',
    role: 'Junior Software Developer',
    matchScore: 87,
    status: 'Strong Immediate Match',
    location: 'Chennai, TN',
    package: '₹12.0 - ₹16.0 LPA',
    whyMatch: '100% Python, React & API proficiency match. Zero gap in core developer stack.',
    matchingSkills: ['Python', 'React.js', 'FastAPI', 'SQL', 'Communication'],
    minorGaps: ['Web Performance Tuning (-5%)'],
    workMode: 'On-site'
  },
  {
    id: 'alt_tcs',
    company: 'TCS Digital',
    logo: '🔷',
    role: 'Software Engineer (Innovator Track)',
    matchScore: 82,
    status: 'Eligible for Direct Drive',
    location: 'Pune / Mumbai / Hyderabad',
    package: '₹9.0 - ₹11.5 LPA',
    whyMatch: 'Exceeds aggregate academic criteria (8.7 CGPA) and core backend requirements.',
    matchingSkills: ['Python', 'SQL', 'Git & GitHub', 'Problem Solving'],
    minorGaps: ['Enterprise Java (Optional)'],
    workMode: 'Hybrid'
  },
  {
    id: 'alt_infosys',
    company: 'Infosys Limited',
    logo: '🟦',
    role: 'Associate Software Engineer',
    matchScore: 79,
    status: 'High Profile Fit',
    location: 'Bangalore, KA',
    package: '₹8.5 - ₹10.5 LPA',
    whyMatch: 'Strong baseline coding & open-source project experience.',
    matchingSkills: ['Python', 'React.js', 'SQL', 'Data Structures'],
    minorGaps: ['Cloud Basics (-8%)'],
    workMode: 'Hybrid'
  },
  {
    id: 'alt_accenture',
    company: 'Accenture India',
    logo: '🟣',
    role: 'Application Development Associate',
    matchScore: 76,
    status: 'Eligible',
    location: 'Pan India (Remote)',
    package: '₹8.0 - ₹10.0 LPA',
    whyMatch: 'High communication score (90%) and solid developer portfolio.',
    matchingSkills: ['React.js', 'Communication', 'Python'],
    minorGaps: ['DevOps Basics (-10%)'],
    workMode: 'Remote'
  }
];

const ROADMAP_STEPS = [
  { step: 1, title: 'Current Skills', desc: 'Python 92%, React 85%, PyTorch 78%', status: 'completed' },
  { step: 2, title: 'Skill Gap Diagnostics', desc: 'System Design 55%, AWS 58%', status: 'completed' },
  { step: 3, title: 'Recommended Learning', desc: 'Enrolled in Coursera & GeeksforGeeks', status: 'active' },
  { step: 4, title: 'Training & Certification', desc: 'AWS Cloud Practitioner & NPTEL', status: 'pending' },
  { step: 5, title: 'Industry Capstone', desc: 'Freshworks Sponsored AI Project', status: 'pending' },
  { step: 6, title: 'Apprenticeship', desc: 'Microsoft or Amazon Apprenticeship', status: 'pending' },
  { step: 7, title: 'Retake AI Interview', desc: 'Aim for >85% System Design score', status: 'pending' },
  { step: 8, title: 'Placement Readiness', desc: '100% Verified Candidate Badge', status: 'pending' },
  { step: 9, title: 'Job Offer', desc: 'Offer from Google & Target Companies', status: 'goal' },
];

export default function CareerImprovementPath({ setCurrentPage }) {
  const { user } = useAuth();
  const [targetCompany, setTargetCompany] = useState('Google India');
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [selectedAltCompany, setSelectedAltCompany] = useState(null);
  const [learningGroups, setLearningGroups] = useState(MAPPED_LEARNING_RESOURCES);
  const [skillGaps, setSkillGaps] = useState([]);
  const [assessmentDriven, setAssessmentDriven] = useState(false);

  const loadGaps = useCallback(async () => {
    const data = await fetchSkillDashboard(user?.id);
    const gaps = getActiveSkillGaps(data);
    setSkillGaps(gaps);
    const mapped = gapsToLearningResources(data);
    if (mapped?.length) {
      setLearningGroups(mapped);
      setAssessmentDriven(true);
    }
  }, [user?.id]);

  useEffect(() => {
    loadGaps();
    const onUpdate = () => loadGaps();
    window.addEventListener('hireme:skill-profile-updated', onUpdate);
    return () => window.removeEventListener('hireme:skill-profile-updated', onUpdate);
  }, [loadGaps]);

  const handleEnroll = (id, link) => {
    if (!enrolledCourseIds.includes(id)) {
      setEnrolledCourseIds([...enrolledCourseIds, id]);
    }
    window.open(link, '_blank');
  };

  const handleSetTarget = (compName) => {
    setTargetCompany(compName);
    alert(`${compName} set as your primary target company! Dashboard recommendations updated.`);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-blue-600/10 via-cyan-500/10 to-purple-600/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-500 border border-blue-500/20">
              HireMe Core Innovation
            </span>
            <span className="text-xs text-subtext font-mono">• Employability Engine</span>
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-500" />
            Career Improvement Path & Alternative Company Matching
          </h2>
          <p className="text-xs text-subtext mt-1 max-w-2xl">
            Even when you are bridging gaps for your dream target (<strong className="text-heading">{targetCompany}</strong>), HireMe maps exact learning resources and connects you with immediate hiring partners where you are currently a strong match.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {assessmentDriven && (
            <span className="text-[10px] font-bold px-3 py-1.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              From latest skill assessment
            </span>
          )}
          <button
            type="button"
            onClick={() => setCurrentPage && setCurrentPage('skill-assessment')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-purple-500/40 text-purple-300 font-bold text-xs"
          >
            <Brain className="w-4 h-4" /> Retake assessment
          </button>
          <button
            onClick={() => setCurrentPage && setCurrentPage('skill-profile')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-cyan-500/40 text-cyan-300 font-bold text-xs"
          >
            <ShieldCheck className="w-4 h-4" /> Skill profile
          </button>
          <button
            onClick={() => setCurrentPage && setCurrentPage('jobs')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all"
          >
            <Building2 className="w-4 h-4" /> View All Opportunities
          </button>
        </div>
      </div>

      {skillGaps.length > 0 && assessmentDriven && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {skillGaps.slice(0, 6).map((g) => (
            <div key={g.skill} className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 text-xs">
              <p className="font-bold text-heading">{g.skill}</p>
              <p className="text-subtext mt-1">Current {g.current}% → need {g.required}%</p>
              <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: `${g.current}%` }} />
              </div>
              <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                g.severity === 'critical' ? 'bg-red-500/20 text-red-300' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {g.severity} gap (−{g.gap}%)
              </span>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 1: PERSONALIZED LEARNING RECOMMENDATIONS MAPPED TO SKILL GAPS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-heading flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-500" />
              1. Learning Resources Mapped to Your Skill Gaps
            </h3>
            <p className="text-xs text-subtext mt-0.5">Every identified gap is paired with top courses on Coursera, GeeksforGeeks, Udemy & edX.</p>
          </div>
        </div>

        <div className="space-y-5">
          {learningGroups.map((group, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <h4 className="font-bold text-heading text-sm">{group.gapSkill}</h4>
                </div>
                <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20 w-fit">
                  {group.gapSeverity}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {group.resources.map((res) => {
                  const isEnrolled = enrolledCourseIds.includes(res.id);
                  return (
                    <div key={res.id} className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3 flex flex-col justify-between hover:border-blue-500/30 transition-all">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{res.logo}</span>
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500">{res.platform}</span>
                              <h5 className="font-bold text-heading text-xs mt-0.5">{res.title}</h5>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-subtext pt-1">
                          <span>Level: <strong className="text-heading">{res.difficulty}</strong></span> •
                          <span>Duration: <strong className="text-heading">{res.duration}</strong></span>
                        </div>

                        <div className="flex flex-wrap gap-1 pt-1">
                          {res.skillsCovered.map((sk, i) => (
                            <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
                              +{sk}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex justify-between items-center">
                        <span className="text-[10px] text-emerald-400 font-bold">{res.certificate}</span>
                        <button
                          onClick={() => handleEnroll(res.id, res.link)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                            isEnrolled
                              ? 'bg-emerald-500/20 text-emerald-400 cursor-default'
                              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20'
                          }`}
                        >
                          {isEnrolled ? <><CheckCircle2 className="w-3.5 h-3.5" /> Enrolled</> : <><Play className="w-3.5 h-3.5 fill-current" /> Start Learning</>}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: HIREME'S ALTERNATIVE COMPANY RECOMMENDATIONS (CORE INNOVATION) */}
      <div className="space-y-4">
        <div className="glass-card p-6 rounded-3xl border border-blue-500/30 bg-gradient-to-r from-blue-900/20 via-purple-900/20 to-indigo-900/20 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-blue-500/20 pb-4">
            <div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Core Innovation Feature
              </span>
              <h3 className="text-lg font-black text-heading mt-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                2. Alternative Company Recommendations (Immediate Strong Matches)
              </h3>
            </div>
          </div>

          <p className="text-xs text-subtext leading-relaxed">
            While you are currently bridging 2 skill gaps for your dream target (<strong className="text-heading">{targetCompany}</strong>), your current skill matrix makes you an <strong>immediate top candidate</strong> for the following hiring partners:
          </p>

          {/* Grid of Ranked Alternative Companies */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            {ALTERNATIVE_COMPANIES.map((alt) => (
              <div key={alt.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 hover:border-blue-500/40 transition-all flex flex-col justify-between bg-white/80 dark:bg-[#0B0F19]/80">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-2xl">
                        {alt.logo}
                      </div>
                      <div>
                        <h4 className="font-bold text-heading text-sm">{alt.company}</h4>
                        <p className="text-xs text-blue-400 font-semibold">{alt.role}</p>
                      </div>
                    </div>

                    <span className="text-xs font-black px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md">
                      {alt.matchScore}% Match
                    </span>
                  </div>

                  <p className="text-xs text-subtext leading-relaxed bg-slate-100 dark:bg-white/5 p-2.5 rounded-xl border border-slate-200 dark:border-white/5">
                    💡 <strong>Match Reason:</strong> {alt.whyMatch}
                  </p>

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-subtext uppercase">Matching Skills:</p>
                    <div className="flex flex-wrap gap-1">
                      {alt.matchingSkills.map((sk, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                          ✓ {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleSetTarget(alt.company)}
                    className="text-xs font-bold text-blue-500 hover:underline"
                  >
                    Set as Target Company
                  </button>

                  <button
                    onClick={() => setCurrentPage && setCurrentPage('jobs')}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1"
                  >
                    View Opportunity <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 3: END-TO-END CAREER IMPROVEMENT ROADMAP (9 STEPS) */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10 space-y-6">
        <div>
          <h3 className="text-base font-extrabold text-heading flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-500" />
            3. End-to-End Career Improvement Roadmap
          </h3>
          <p className="text-xs text-subtext mt-0.5">Sequential milestone journey to transition from student profile to dream placement.</p>
        </div>

        {/* Timeline Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 relative">
          {ROADMAP_STEPS.map((s) => (
            <div
              key={s.step}
              className={`p-4 rounded-2xl border space-y-2 relative transition-all ${
                s.status === 'completed'
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : s.status === 'active'
                  ? 'bg-blue-500/10 border-blue-500/40 ring-2 ring-blue-500/20'
                  : s.status === 'goal'
                  ? 'bg-gradient-to-br from-amber-500/10 to-purple-500/10 border-amber-500/40'
                  : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  s.status === 'completed' ? 'bg-emerald-500 text-white' : s.status === 'active' ? 'bg-blue-600 text-white' : 'bg-slate-300 dark:bg-white/10 text-subtext'
                }`}>
                  {s.step}
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  s.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : s.status === 'active' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-200 dark:bg-white/10 text-subtext'
                }`}>
                  {s.status}
                </span>
              </div>

              <h4 className="font-bold text-heading text-xs">{s.title}</h4>
              <p className="text-[11px] text-subtext leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* Global Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-white/10">
          <span className="text-xs text-subtext">Quick Actions:</span>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCurrentPage && setCurrentPage('learning')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md"
            >
              Start Learning Path
            </button>
            <button
              onClick={() => setCurrentPage && setCurrentPage('jobs')}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-all shadow-md"
            >
              View Opportunities
            </button>
            <button
              onClick={() => setCurrentPage && setCurrentPage('ai-interview')}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-md"
            >
              Retake AI Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
