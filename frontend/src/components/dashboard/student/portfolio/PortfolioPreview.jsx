import React from 'react';
import {
  User, MapPin, Target, Building2, GraduationCap, Github, Linkedin,
  Globe, ShieldCheck, Briefcase, Award, Brain, MessageSquare
} from 'lucide-react';
import { SectionCard, VerifiedSkillBadge, ProficiencyBar, StatusPill } from './PortfolioUI';

export default function PortfolioPreview({ data, privacy }) {
  const { profile, skills, verifiedSkills, projects, internships, certifications, training, workshops, achievements, industryExperience, mentorFeedback, assessments, interviewPerformance } = data;
  const sv = privacy?.sectionVisibility || {};

  const visibleSkills = sv.skills !== false ? skills : [];
  const visibleVerified = sv.verifiedSkills !== false ? verifiedSkills : [];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Preview Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 text-center">
        <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Recruiter Preview Mode</p>
        <p className="text-[11px] text-subtext mt-1">This is how authorized viewers see your portfolio based on privacy settings.</p>
      </div>

      {/* Header */}
      {sv.profile !== false && (
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-2xl font-black shadow-xl">
              {profile.initials}
            </div>
            <div className="flex-1 space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black">{profile.name}</h1>
              <p className="text-slate-300 text-sm">{profile.degree}</p>
              <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> {profile.institution}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.location}</span>
                <span>Class of {profile.graduationYear}</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold flex items-center gap-1">
                  <Target className="w-3 h-3" /> {profile.targetRole}
                </span>
                {profile.targetCompanies.slice(0, 3).map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded-full bg-white/10 text-[10px]">{c}</span>
                ))}
              </div>
            </div>
            <div className="text-center sm:text-right shrink-0">
              <p className="text-4xl font-black text-cyan-400">{profile.employabilityScore}</p>
              <p className="text-[10px] text-slate-400 uppercase">Employability</p>
            </div>
          </div>
        </div>
      )}

      {/* Skills */}
      {visibleSkills.length > 0 && (
        <SectionCard title="Skills" icon={Brain}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleSkills.slice(0, 8).map((s) => (
              <div key={s.skill} className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-bold text-heading">{s.skill}</span>
                  <span className="text-xs font-black text-blue-500">{s.proficiency}%</span>
                </div>
                <ProficiencyBar value={s.proficiency} />
                <div className="mt-1.5"><VerifiedSkillBadge skill={s.skill} verificationType={s.verificationType} compact /></div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Verified Skill Badges */}
      {visibleVerified.length > 0 && (
        <SectionCard title="Verified Skills" icon={ShieldCheck}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleVerified.map((s) => (
              <VerifiedSkillBadge
                key={s.skill}
                skill={s.skill}
                verificationType={s.verificationType}
                source={s.evidenceRecords?.[0]?.source}
                date={s.evidenceRecords?.[0]?.date}
                evidence={s.evidence}
              />
            ))}
          </div>
        </SectionCard>
      )}

      {/* Projects */}
      {sv.projects !== false && projects.length > 0 && (
        <SectionCard title="Projects" icon={Briefcase}>
          <div className="space-y-3">
            {projects.filter((p) => p.featured).map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-bold text-sm text-heading">{p.name}</h4>
                  <StatusPill status={p.status} />
                </div>
                <p className="text-xs text-subtext mt-1 line-clamp-2">{p.description}</p>
                <p className="text-[10px] text-blue-400 mt-1">{p.company} • {p.role}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Experience summary */}
      {sv.industryExperience !== false && industryExperience.length > 0 && (
        <SectionCard title="Industry Experience" icon={Building2}>
          <div className="space-y-2">
            {industryExperience.slice(0, 3).map((exp, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/5">
                <Briefcase className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-heading">{exp.title}</p>
                  <p className="text-[10px] text-subtext">{exp.organization} • {exp.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Certifications */}
      {sv.certifications !== false && (
        <SectionCard title="Certifications" icon={Award}>
          <div className="flex flex-wrap gap-2">
            {certifications.filter((c) => c.verified).map((c) => (
              <span key={c.id} className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-500">
                {c.name}
              </span>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Mentor Feedback */}
      {sv.mentorFeedback !== false && mentorFeedback.length > 0 && (
        <SectionCard title="Mentor Feedback" icon={MessageSquare}>
          {mentorFeedback.map((f) => (
            <blockquote key={f.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border-l-4 border-amber-500 text-xs italic text-subtext">
              "{f.feedback}"
              <footer className="mt-2 not-italic font-semibold text-heading">— {f.mentor}, {f.company}</footer>
            </blockquote>
          ))}
        </SectionCard>
      )}

      {/* Assessment summary */}
      {sv.assessments !== false && (
        <SectionCard title="Assessment Results" icon={Brain}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {assessments.slice(0, 4).map((a) => (
              <div key={a.id} className="text-center p-3 rounded-xl bg-slate-50 dark:bg-white/5">
                <p className="text-xl font-black text-blue-500">{a.score}</p>
                <p className="text-[10px] text-subtext mt-0.5 line-clamp-2">{a.title}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Interview performance */}
      {sv.interviewPerformance !== false && interviewPerformance.mockInterviews.length > 0 && (
        <SectionCard title="Interview Performance" icon={MessageSquare}>
          {interviewPerformance.mockInterviews.slice(0, 1).map((mi) => (
            <div key={mi.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 space-y-2">
              <div className="flex justify-between">
                <p className="text-xs font-bold text-heading">{mi.type}</p>
                <span className="text-lg font-black text-purple-500">{mi.overallScore}%</span>
              </div>
              <p className="text-[10px] text-subtext">{mi.summary}</p>
            </div>
          ))}
        </SectionCard>
      )}

      <p className="text-[10px] text-subtext text-center italic">
        Portfolio preview reflects current privacy settings. Sensitive internal AI reasoning is not exposed.
      </p>
    </div>
  );
}
