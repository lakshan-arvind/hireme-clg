import React from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, Briefcase, Brain, Award, Target, AlertTriangle,
  ChevronRight, Bell, Clock, MapPin, CheckCircle, ArrowRight,
  Zap, Star, BookOpen, MessageSquare, Play, Layers, Code2, Users
} from 'lucide-react';
import SmartImage from '../../ui/SmartImage';
import {
  EMPLOYABILITY_BREAKDOWN, SKILL_GAPS, JOBS,
  INTERVIEWS
} from '../../../data/studentMockData';
import { useAuth } from '../../../context/AuthContext';
import { mergeStudentDisplay, studentFirstName } from '../../../utils/studentProfile';
import { getApplications, getNotifications, getActivities } from '../../../services/activityService';
import MyJourneyMap from './MyJourneyMap';
import useLiveOpportunities from '../../../hooks/useLiveOpportunities';
import { StaggerReveal, StaggerItem } from '../../ui/StaggerReveal';

function StatCard({ icon: Icon, label, value, delta, barValue, barColor, iconBg, iconText }) {
  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${iconBg}`}>
          <Icon className={`w-5 h-5 ${iconText}`} />
        </div>
        <span className="text-xs text-subtext text-right">{delta}</span>
      </div>
      <p className="text-2xl font-extrabold text-heading mb-0.5">{value}</p>
      <p className="text-xs text-subtext mb-3">{label}</p>
      <div className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${barColor} rounded-full`} style={{ width: `${barValue}%` }} />
      </div>
    </div>
  );
}

function EmployabilityRing({ score }) {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;
  const grade = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 55 ? 'Fair' : 'Developing';
  const gradeColor = score >= 85 ? 'text-emerald-500' : score >= 70 ? 'text-blue-500' : score >= 55 ? 'text-amber-500' : 'text-red-500';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-200 dark:text-white/10" />
          <circle
            cx="60" cy="60" r="54" fill="none" stroke="url(#scoreGrad)" strokeWidth="8"
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
            className="transition-all duration-1000"
          />
          <defs>
            <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-heading">{score}</span>
          <span className="text-xs text-subtext">/100</span>
        </div>
      </div>
      <p className={`text-sm font-bold mt-2 ${gradeColor}`}>{grade}</p>
      <p className="text-xs text-subtext">Employability Score</p>
    </div>
  );
}

const STAGE_COLORS = {
  Applied: 'bg-blue-500/15 text-blue-500 border-blue-500/20',
  Shortlisted: 'bg-amber-500/15 text-amber-600 border-amber-500/20',
  Interview: 'bg-purple-500/15 text-purple-500 border-purple-500/20',
  Offer: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/20',
  Rejected: 'bg-red-500/15 text-red-500 border-red-500/20',
};

export default function DashboardHome({ setCurrentPage }) {
  const { user } = useAuth();
  const student = mergeStudentDisplay(user);
  const applications = getApplications();
  const { opportunities: liveJobs, live } = useLiveOpportunities();
  // Newest company postings when connected; sample data only in demo mode.
  const topJobs = live
    ? liveJobs.slice(0, 3).map((o) => ({ id: o.id, title: o.title, company: o.company, location: o.location, type: o.type, matchScore: o.matchPercentage }))
    : JOBS.filter(j => !j.applied).slice(0, 3).map((j) => ({ ...j, matchScore: j.match }));
  const criticalGaps = SKILL_GAPS.filter(g => g.severity === 'critical').slice(0, 2);
  const unread = getNotifications('student').filter(n => !n.read);
  const recentActivities = getActivities().slice(0, 3);

  return (
    <div className="space-y-6">

      {/* PHASE 9 UNIFIED STUDENT JOURNEY MAP */}
      <MyJourneyMap setCurrentPage={setCurrentPage} />

      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="keep-dark relative rounded-3xl overflow-hidden bg-[#0B1020] text-white shadow-xl"
      >
        <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-blue-500/30 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-28 left-1/3 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl" aria-hidden="true" />
        <div className="absolute top-0 right-1/4 w-64 h-64 rounded-full bg-rose-500/20 blur-3xl" aria-hidden="true" />
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-brand" />
        <SmartImage
          photo="studentsStudying" alt="Students studying together" w={640} h={360}
          className="hidden md:block absolute inset-y-0 right-0 w-[38%] [mask-image:linear-gradient(to_right,transparent,black_45%)]"
        />
        <div className="relative z-10 p-6 sm:p-8 md:pr-[40%] flex flex-col gap-5">
          <div>
            <p className="text-slate-300 text-sm font-semibold mb-1.5">
              🎓 {student.degree} • {student.college} • {student.year}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-1.5">
              Welcome back, {studentFirstName(user)}! 👋
            </h2>
            <p className="text-slate-300 text-sm">
              CGPA: <strong className="text-white">{student.cgpa}</strong> • {JOBS.filter(j => j.applied).length} active applications • {unread.length} new notifications
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setCurrentPage('skill-assessment')}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-sm shadow-lg"
            >
              <Brain className="w-4 h-4 text-rose-600" /> Analyze My Skills
            </motion.button>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setCurrentPage('jobs')}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-sm backdrop-blur hover:bg-white/15"
            >
              <Zap className="w-4 h-4 text-emerald-300" /> Explore Jobs & Matching
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Employability Score + Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">

        {/* Score ring */}
        <div className="md:col-span-1 glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 flex flex-col items-center justify-center">
          <EmployabilityRing score={student.employabilityScore} />
          <div className="mt-4 w-full space-y-2">
            {EMPLOYABILITY_BREAKDOWN.slice(0, 3).map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="text-subtext">{item.label}</span>
                  <span className="font-bold text-heading">{item.score}</span>
                </div>
                <div className="w-full h-1 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color}`} style={{ width: `${item.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stat cards */}
        <StaggerReveal className="md:col-span-2 lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StaggerItem>
          <StatCard
            icon={Target}
            label="Target Goal Readiness"
            value={`${student.careerGoal.readiness}%`}
            delta="AI/ML Engineer"
            barValue={student.careerGoal.readiness}
            barColor="bg-blue-500"
            iconBg="bg-blue-500/10"
            iconText="text-blue-600 dark:text-blue-400"
          />
          </StaggerItem>
          <StaggerItem>
          <StatCard
            icon={Briefcase}
            label="Active Applications"
            value={applications.length}
            delta="2 in Interview round"
            barValue={60}
            barColor="bg-rose-500"
            iconBg="bg-rose-500/10"
            iconText="text-rose-600 dark:text-rose-400"
          />
          </StaggerItem>
          <StaggerItem>
          <StatCard
            icon={Brain}
            label="Skills Assessed"
            value="14/18"
            delta="5 Verified Badges"
            barValue={77}
            barColor="bg-emerald-500"
            iconBg="bg-emerald-500/10"
            iconText="text-emerald-600 dark:text-emerald-400"
          />
          </StaggerItem>
          <StaggerItem>
          <StatCard
            icon={Award}
            label="Profile Completeness"
            value={`${student.profileCompleteness}%`}
            delta="+5% this week"
            barValue={student.profileCompleteness}
            barColor="bg-amber-500"
            iconBg="bg-amber-500/10"
            iconText="text-amber-600 dark:text-amber-400"
          />
          </StaggerItem>
        </StaggerReveal>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: 2 cols */}
        <div className="lg:col-span-2 space-y-6">

          {/* Critical Skill Gaps Warning */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-heading text-sm">Critical Skill Gaps Identified</h3>
              </div>
              <button onClick={() => setCurrentPage('skill-gaps')} className="text-xs text-blue-500 font-semibold hover:underline flex items-center gap-1">
                View All Gaps <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {criticalGaps.map(gap => (
                <div key={gap.skill} className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-2">
                  <div className="flex justify-between items-center font-bold text-amber-400">
                    <span>{gap.skill}</span>
                    <span>Gap: -{gap.gap}%</span>
                  </div>
                  <p className="text-subtext">{gap.impact}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Top Job Recommendations */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-heading text-sm">Top AI Job & Internship Matches</h3>
              <button onClick={() => setCurrentPage('jobs')} className="text-xs text-blue-500 font-semibold hover:underline flex items-center gap-1">
                Browse All <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-3">
              {topJobs.length === 0 && (
                <p className="text-xs text-subtext">No openings yet — company postings appear here as soon as they go live.</p>
              )}
              {topJobs.map(job => (
                <div key={job.id} className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <h4 className="font-bold text-heading text-sm">{job.title}</h4>
                    <p className="text-subtext">{job.company} • {job.location} ({job.type})</p>
                  </div>
                  <button
                    onClick={() => {
                      if (live) { try { sessionStorage.setItem('hireme:open-opportunity', String(job.id)); } catch { /* storage blocked */ } }
                      setCurrentPage('jobs');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs flex-shrink-0"
                  >
                    View Match ({job.matchScore}%)
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: 1 col */}
        <div className="space-y-6">

          {/* Upcoming Interviews & Mentorship */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-3">
            <h3 className="font-bold text-heading text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-500" /> Upcoming Interviews & Mentorship
            </h3>
            {INTERVIEWS.map(interview => (
              <div key={interview.id} className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs space-y-1">
                <p className="font-bold text-heading">{interview.title}</p>
                <p className="text-purple-300 font-semibold">{interview.company} • {interview.date} at {interview.time}</p>
              </div>
            ))}
          </div>

          {/* Notifications Brief */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-3">
            <h3 className="font-bold text-heading text-sm flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-500" /> Recent Notifications
            </h3>
            {unread.slice(0, 3).map(n => (
              <div key={n.id} className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-xs space-y-0.5">
                <p className="font-bold text-heading">{n.title}</p>
                <p className="text-subtext">{n.timestamp}</p>
              </div>
            ))}
            <button onClick={() => setCurrentPage('notifications')} className="text-xs text-blue-500 font-semibold hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Recent Activity */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-3">
            <h3 className="font-bold text-heading text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-500" /> Recent Activity
            </h3>
            {recentActivities.map(a => (
              <div key={a.id} className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-xs space-y-0.5">
                <p className="font-bold text-heading">{a.title}</p>
                <p className="text-subtext">{a.timestamp}</p>
              </div>
            ))}
            <button onClick={() => setCurrentPage('activity')} className="text-xs text-blue-500 font-semibold hover:underline flex items-center gap-1">
              View Timeline <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
