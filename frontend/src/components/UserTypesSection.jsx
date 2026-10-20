import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Building2, BookOpen, ShieldCheck, CheckCircle2, ArrowRight, UserCheck } from 'lucide-react';
import SegmentedTabs from './ui/SegmentedTabs';
import SmartImage from './ui/SmartImage';
import { MEDIA } from '../data/media';

// Each stakeholder gets one colour from the RGB palette (+ amber).
const ACCENTS = {
  blue:  { tile: 'icon-tile-blue',  text: 'text-accent-blue',  bar: 'from-blue-500 to-sky-400',      check: 'text-blue-600 dark:text-blue-400' },
  red:   { tile: 'icon-tile-red',   text: 'text-accent-red',   bar: 'from-rose-500 to-orange-400',   check: 'text-rose-600 dark:text-rose-400' },
  green: { tile: 'icon-tile-green', text: 'text-accent-green', bar: 'from-emerald-500 to-teal-400',  check: 'text-emerald-600 dark:text-emerald-400' },
  amber: { tile: 'icon-tile-amber', text: 'text-accent-amber', bar: 'from-amber-500 to-yellow-400',  check: 'text-amber-600 dark:text-amber-400' },
};

const ROLES = [
  {
    id: 'student', title: 'For Students', shortTitle: 'Students',
    icon: GraduationCap, accent: 'blue', media: MEDIA.roles.student,
    tagline: 'Take control of your employability journey',
    description: 'Transform your academic knowledge into market-ready skills with AI guidance, mock interviews, live projects, and direct company placement matching.',
    capabilities: [
      'Build AI-parsed skill profile & upload multiple resume versions',
      'Take standardized technical, aptitude, & soft skill assessments',
      'Discover exact skill gaps for dream companies (e.g. Google, Amazon)',
      'Receive personalized course & certification recommendations',
      'Apply for jobs, internships, apprenticeships & live industry projects',
      'Practice unlimited voice-enabled AI mock interviews with feedback',
      'Maintain a tamper-proof verified Digital Portfolio for recruiters',
    ],
    ctaText: 'Access Student Portal',
  },
  {
    id: 'industry', title: 'For Industry & Employers', shortTitle: 'Industry',
    icon: Building2, accent: 'red', media: MEDIA.roles.company,
    tagline: 'Hire pre-screened & verified technical talent',
    description: 'Streamline recruitment by sourcing candidates based on verified skill scores rather than unverified resume claims.',
    capabilities: [
      'Post jobs, internships, apprenticeships & real-world projects',
      'Define structured skill requirements & mandatory cutoffs',
      'Search candidate database filtered by verified skill assessments',
      'Receive AI-matched candidate shortlists with compatibility scores',
      'Track recruitment lifecycle (Applied → Screening → Interview → Placed)',
      'Provide industry mentorship, bootcamps & guest workshops',
    ],
    ctaText: 'Access Industry Portal',
  },
  {
    id: 'academician', title: 'For Academicians & Faculty', shortTitle: 'Academicians',
    icon: BookOpen, accent: 'amber', media: MEDIA.roles.academician,
    tagline: 'Bridge academic research with industrial practice',
    description: 'Discover faculty development programs, industrial training, sponsored research, and corporate consultancy opportunities.',
    capabilities: [
      'Apply for faculty internships & industrial training programs',
      'Participate in Faculty Development Programs (FDPs) with tech leaders',
      'Access industry problem statements for research & consultancy',
      'Offer technical mentorship & guest lectures to industry partners',
      'Collaborate on joint industry-academia research projects',
    ],
    ctaText: 'Access Academician Portal',
  },
  {
    id: 'institution', title: 'For Educational Institutions', shortTitle: 'Institutions',
    icon: ShieldCheck, accent: 'green', media: MEDIA.roles.institution,
    tagline: 'Monitor skill analytics & boost placement outcomes',
    description: 'Gain centralized visibility into student technical skills, department skill gaps, internship participation, and placement readiness.',
    capabilities: [
      'Monitor aggregate student skill distribution across departments',
      'Identify common high-priority skill gaps to update curricula',
      'Track student participation in internships, projects & training',
      'Calculate Placement Readiness Scores for upcoming campus drives',
      'Analyze regional industry skill demand trends for strategy',
    ],
    ctaText: 'Access Institution Portal',
  },
];

export default function UserTypesSection() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('student');
  const current = ROLES.find((r) => r.id === selectedRole) || ROLES[0];
  const accent = ACCENTS[current.accent];
  const Icon = current.icon;

  return (
    <section id="user-types" className="py-20 sm:py-28 relative bg-section-main transition-colors overflow-hidden">
      <div className="orb orb-blue w-[600px] h-[600px] bottom-[-20%] right-[-10%] opacity-25" />
      <div className="orb orb-red  w-[420px] h-[420px] top-[5%] left-[-10%] opacity-20" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 pill-badge pill-brand">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Stakeholder Portals</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-heading tracking-tight">
            Tailored experiences for{' '}
            <span className="text-gradient-vivid">every stakeholder</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            HireMe empowers four key pillars of the academia-industry ecosystem with custom workflows.
          </p>
        </div>

        <div className="mt-10 sm:mt-12 flex justify-center px-2">
          <SegmentedTabs
            items={ROLES.map((r) => ({ id: r.id, label: r.shortTitle, icon: r.icon }))}
            value={selectedRole}
            onChange={setSelectedRole}
            layoutId="stakeholder-tab"
            className="w-full max-w-3xl"
            stretch
          />
        </div>

        <div className="mt-8 sm:mt-10 max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="neon-card !p-0 overflow-hidden grid lg:grid-cols-[0.9fr_1.1fr] hover:!translate-y-0"
            >
              {/* Photo */}
              <div className="relative min-h-[220px] lg:min-h-full">
                <SmartImage photo={current.media.key} alt={current.media.alt} w={760} h={820} className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 keep-dark">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-white text-[11px] font-bold uppercase tracking-wider">
                    <Icon className="w-3.5 h-3.5" /> {current.shortTitle}
                  </span>
                  <p className="mt-2 text-white text-lg font-bold leading-snug drop-shadow">{current.tagline}</p>
                </div>
              </div>

              {/* Details */}
              <div className="relative p-6 sm:p-10 space-y-6">
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${accent.bar}`} />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className={`icon-tile ${accent.tile} w-14 h-14 flex-shrink-0`}><Icon className="w-7 h-7" /></span>
                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-heading">{current.title}</h3>
                  </div>
                  <motion.button
                    whileHover={{ x: 2 }}
                    onClick={() => navigate('/auth')}
                    className="btn-neon !px-5 !py-3 !rounded-xl !text-sm whitespace-nowrap flex-shrink-0"
                  >
                    <span>{current.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>

                <p className="text-sm sm:text-base text-body leading-relaxed">{current.description}</p>

                <div className="space-y-3">
                  <div className={`text-xs font-bold uppercase tracking-wider ${accent.text}`}>Key capabilities</div>
                  <motion.ul
                    initial="hidden"
                    animate="show"
                    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-2.5"
                  >
                    {current.capabilities.map((cap) => (
                      <motion.li
                        key={cap}
                        variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0 } }}
                        className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] flex items-start gap-2.5 text-xs sm:text-sm text-body"
                      >
                        <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${accent.check}`} />
                        <span>{cap}</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
