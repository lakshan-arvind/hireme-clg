import React from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck, Mail, Phone, MapPin, Link2, GraduationCap, Briefcase, FolderGit2, Award,
  ChevronRight, RotateCcw, Braces, Loader2, Sparkles, Target,
} from 'lucide-react';

const SKILL_GROUPS = [
  ['programming_languages', 'Programming languages'],
  ['machine_learning', 'Machine learning'],
  ['generative_ai', 'Generative AI'],
  ['vector_databases', 'Vector databases'],
  ['backend_development', 'Backend'],
  ['frontend_development', 'Frontend'],
  ['databases', 'Databases'],
  ['cloud_and_deployment', 'Cloud & deployment'],
  ['tools', 'Tools'],
  ['core_computer_science', 'Computer science'],
  ['other', 'Other'],
];

function Section({ icon: Icon, title, children }) {
  return (
    <div className="space-y-2">
      <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-subtext">
        <Icon className="w-3.5 h-3.5 text-purple-400" /> {title}
      </h4>
      {children}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="p-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
      <p className="text-[10px] font-bold uppercase text-subtext">{label}</p>
      <p className="text-sm font-extrabold text-heading mt-0.5">{value}</p>
    </div>
  );
}

const Chip = ({ children }) => (
  <span className="text-[11px] px-2 py-1 rounded-lg bg-purple-500/10 text-purple-500 dark:text-purple-300 border border-purple-500/25">
    {children}
  </span>
);

const join = (...parts) => parts.filter(Boolean).join(' · ');

const LEVEL_STYLE = {
  Advanced: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
  Intermediate: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
  Beginner: 'bg-slate-500/10 text-subtext border-slate-500/25',
};

const FOCUS_LEVEL_STYLE = {
  ...LEVEL_STYLE,
  'Not on resume': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
};

/** Which skills the quiz, coding and interview will target, and why (Resume Context Agent). */
function FocusSkills({ focus }) {
  if (!focus?.length) return null;
  return (
    <div data-testid="focus-skills" className="space-y-3 p-4 rounded-2xl border border-cyan-500/25 bg-cyan-500/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 text-sm font-extrabold text-heading">
          <Target className="w-4 h-4 text-cyan-500" /> Your test will focus on
        </h4>
        <span className="text-[10px] font-bold text-subtext">Chosen from your resume and interests · no AI used</span>
      </div>
      <ol className="grid md:grid-cols-2 gap-2">
        {focus.map((f, i) => (
          <li key={f.skill} className="flex items-start gap-2 p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5">
            <span className="text-xs font-extrabold text-cyan-500 mt-0.5">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-heading">{f.skill}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${FOCUS_LEVEL_STYLE[f.level] || FOCUS_LEVEL_STYLE['Not on resume']}`}>{f.level}</span>
              </div>
              <p className="text-xs text-subtext mt-0.5">{f.reason}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The Resume Agent's summary: a level and a one-line brief for each skill, from resume evidence. */
function SkillBrief({ brief }) {
  if (!brief) return null;
  return (
    <div data-testid="skill-brief" className="space-y-3 p-4 rounded-2xl border border-purple-500/20 bg-purple-500/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 text-sm font-extrabold text-heading">
          <Sparkles className="w-4 h-4 text-purple-400" /> Your skills in brief
        </h4>
        <span className="text-[10px] font-bold text-subtext">
          Summarised by the Resume Agent · no AI used
        </span>
      </div>
      {brief.overview && <p className="text-sm text-subtext leading-relaxed">{brief.overview}</p>}
      {brief.strongest_areas?.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-heading">Strongest areas:</span>
          {brief.strongest_areas.map((a) => <Chip key={a}>{a}</Chip>)}
        </div>
      )}
      <ul className="grid md:grid-cols-2 gap-2">
        {(brief.skills || []).map((s) => (
          <li key={s.skill} className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-heading">{s.skill}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${LEVEL_STYLE[s.level] || LEVEL_STYLE.Beginner}`}>{s.level}</span>
            </div>
            {s.brief && <p className="text-xs text-subtext mt-1">{s.brief}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What the Resume Agent read from the uploaded resume, shown before the test is built. */
export default function ResumeProfileCard({ profile, focusSkills, onContinue, onReupload, loading }) {
  const [showJson, setShowJson] = React.useState(false);
  const c = profile.candidate || {};
  const skills = profile.skills || {};
  const links = Object.entries(c.links || {}).filter(([, v]) => v);
  const internMonths = profile.internship_experience_months || 0;
  const experience = profile.total_experience_years
    ? `${profile.total_experience_years} yrs`
    : internMonths ? `${internMonths} mo internship` : 'Fresher';

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6" data-testid="resume-profile">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold text-emerald-500">
            <ShieldCheck className="w-4 h-4" /> Resume verified by the Resume Agent
          </p>
          <h3 className="text-xl font-extrabold text-heading mt-1">{c.name || 'Your resume'}</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-subtext">
            {c.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{c.email}</span>}
            {c.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{c.phone}</span>}
            {c.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{c.location}</span>}
            {links.map(([k, v]) => (
              <span key={k} className="flex items-center gap-1"><Link2 className="w-3 h-3" />{v}</span>
            ))}
          </div>
        </div>
        <span className="text-[10px] font-bold px-2 py-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-500">
          Read & summarised without AI · 0 LLM tokens
        </span>
      </div>

      {profile.summary && <p className="text-sm text-subtext leading-relaxed">{profile.summary}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Highest education" value={profile.highest_education || '—'} />
        <Stat label="Experience" value={experience} />
        <Stat label="Skills found" value={(profile.all_skills || []).length} />
        <Stat label="Projects" value={(profile.projects || []).length} />
      </div>

      <SkillBrief brief={profile.skills_brief} />

      <Section icon={Braces} title="Skills found on your resume">
        <div className="space-y-2">
          {SKILL_GROUPS.filter(([key]) => skills[key]?.length).map(([key, label]) => (
            <div key={key} className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-heading w-40 shrink-0">{label}</span>
              {skills[key].map((s) => <Chip key={s}>{s}</Chip>)}
            </div>
          ))}
          {!(profile.all_skills || []).length && <p className="text-xs text-subtext">No skills listed.</p>}
        </div>
      </Section>

      <div className="grid md:grid-cols-2 gap-6">
        <Section icon={GraduationCap} title="Education">
          {(profile.education || []).length ? profile.education.map((e, i) => (
            <div key={i} className="text-sm">
              <p className="font-bold text-heading">{join(e.degree, e.specialization)}</p>
              <p className="text-xs text-subtext">{join(e.institution, e.duration, e.score)}</p>
            </div>
          )) : <p className="text-xs text-subtext">Not found.</p>}
        </Section>

        <Section icon={Briefcase} title="Experience">
          {(profile.experience || []).length ? profile.experience.map((e, i) => (
            <div key={i} className="text-sm">
              <p className="font-bold text-heading">{join(e.role, e.company)}</p>
              <p className="text-xs text-subtext">{join(e.duration, e.is_internship && 'Internship')}</p>
              {e.highlights?.slice(0, 2).map((h) => (
                <p key={h} className="text-xs text-subtext">• {h}</p>
              ))}
            </div>
          )) : <p className="text-xs text-subtext">No work experience listed.</p>}
        </Section>

        <Section icon={FolderGit2} title="Projects">
          {(profile.projects || []).length ? profile.projects.map((p, i) => (
            <div key={i} className="text-sm space-y-1">
              <p className="font-bold text-heading">{p.name}</p>
              {p.description && <p className="text-xs text-subtext">{p.description}</p>}
              <div className="flex flex-wrap gap-1">{p.technologies?.map((t) => <Chip key={t}>{t}</Chip>)}</div>
            </div>
          )) : <p className="text-xs text-subtext">No projects listed.</p>}
        </Section>

        <Section icon={Award} title="Certifications & achievements">
          {[...(profile.certifications || []), ...(profile.achievements || [])].length ? (
            [...(profile.certifications || []), ...(profile.achievements || [])].map((a) => (
              <p key={a} className="text-xs text-subtext">• {a}</p>
            ))
          ) : <p className="text-xs text-subtext">None listed.</p>}
        </Section>
      </div>

      <div>
        <button type="button" onClick={() => setShowJson((v) => !v)} className="text-xs font-semibold text-cyan-500 hover:underline">
          {showJson ? 'Hide extracted JSON' : 'View extracted JSON'}
        </button>
        {showJson && (
          <pre data-testid="resume-json" className="mt-2 max-h-80 overflow-auto p-4 rounded-2xl text-[11px] leading-relaxed bg-slate-900 text-slate-100">
            {JSON.stringify(profile, null, 2)}
          </pre>
        )}
      </div>

      <FocusSkills focus={focusSkills} />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onContinue}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-purple-600 text-white font-bold text-sm disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Looks right, build my test <ChevronRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onReupload}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold text-subtext hover:text-heading"
        >
          <RotateCcw className="w-4 h-4" /> Upload a different resume
        </button>
      </div>
    </motion.div>
  );
}
