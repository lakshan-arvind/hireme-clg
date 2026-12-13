import React, { useState } from 'react';
import {
  Briefcase, CheckCircle2, ClipboardPaste, Loader2, Sparkles, Target, Wand2, X,
} from 'lucide-react';
import { createJob, extractJobDescription, updateJob } from '../../../services/opportunityService';

/** The technical categories of the structured job description (J1), in the order employers think of them. */
export const TECH_CATEGORIES = [
  ['programming_languages', 'Programming languages', 'e.g. Python, SQL'],
  ['backend_development', 'Backend', 'e.g. FastAPI, Django, REST APIs'],
  ['frontend_development', 'Frontend', 'e.g. React, Next.js'],
  ['databases', 'Databases', 'e.g. PostgreSQL, MongoDB'],
  ['machine_learning', 'Machine learning', 'e.g. PyTorch, Scikit-learn'],
  ['generative_ai', 'Generative AI', 'e.g. LLMs, RAG, LangChain'],
  ['vector_databases', 'Vector databases', 'e.g. FAISS, Pinecone, ChromaDB'],
  ['cloud_and_deployment', 'Cloud & deployment', 'e.g. AWS, Docker'],
  ['tools', 'Tools', 'e.g. Git, Jira'],
  ['core_computer_science', 'CS fundamentals', 'e.g. Data Structures, Algorithms'],
];
const KNOWN = new Set(TECH_CATEGORIES.map(([k]) => k));

const split = (v, sep = ',') => (v || '').split(sep).map((s) => s.trim()).filter(Boolean);
const lines = (v) => split(v, '\n').map((s) => s.replace(/^[-•*]\s*/, ''));
const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));

export const EMPTY_FORM = {
  title: '',
  classification: 'Entry-level job',
  employmentType: 'Full-Time',
  workMode: 'Hybrid',
  locations: '',
  expMin: '',
  expMax: '',
  relevantExp: '',
  salaryMin: '',
  salaryMax: '',
  currency: 'INR',
  salaryText: '',
  deadline: '',
  description: '',
  responsibilities: '',
  tech: {},
  anyOf: {},
  mandatorySkills: '',
  preferredSkills: '',
  education: '',
  specializations: '',
  experienceRequirements: '',
  preferredQualifications: '',
  expectations: '',
  hiringNeed: '',
};

/** A posting (with or without the JSON) as the editor's form. */
export function formFromJob(job) {
  const jd = job.jd || {};
  const exp = jd.experience_required || {};
  const sal = jd.salary || {};
  const qual = jd.qualifications || {};
  const techRaw = jd.technical_requirements || {};
  const tech = {};
  const extra = [];
  Object.entries(techRaw).forEach(([k, v]) => {
    if (KNOWN.has(k)) tech[k] = (v || []).join(', ');
    else extra.push(...(v || []));
  });
  const anyOf = Object.fromEntries((jd.any_of || []).map((k) => [k, true]));
  const sr = job.skillRequirements || {};
  const hasJd = Object.keys(techRaw).length > 0;
  return {
    ...EMPTY_FORM,
    title: job.title || jd.job_title || '',
    classification: job.classification || 'Entry-level job',
    employmentType: jd.employment_type || 'Full-Time',
    workMode: job.workMode || job.work_mode || 'Hybrid',
    locations: (jd.location || []).join(', ') || job.location || '',
    expMin: exp.minimum_years ?? '',
    expMax: exp.maximum_years ?? '',
    relevantExp: exp.relevant_experience || '',
    salaryMin: sal.minimum_lpa ?? '',
    salaryMax: sal.maximum_lpa ?? '',
    currency: sal.currency || 'INR',
    salaryText: sal.minimum_lpa != null ? '' : (job.salary || ''),
    deadline: job.deadline && job.deadline !== 'Open' ? job.deadline : '',
    description: job.description || jd.job_summary || '',
    responsibilities: (jd.responsibilities || job.responsibilities || []).join('\n'),
    tech,
    anyOf,
    mandatorySkills: hasJd ? extra.join(', ') : (sr.mandatorySkills || job.required_skills || []).join(', '),
    preferredSkills: (sr.preferredSkills || []).join(', '),
    education: qual.minimum_education || '',
    specializations: (qual.specializations || []).join(', '),
    experienceRequirements: (jd.experience_requirements || []).join('\n'),
    preferredQualifications: (jd.preferred_qualifications || []).join('\n'),
    expectations: (jd.candidate_expectations || []).join('\n'),
    hiringNeed: job.hiring_need || '',
  };
}

/** The structured JSON (the agreed format) from the form. */
export function jdFromForm(f) {
  const technical = {};
  TECH_CATEGORIES.forEach(([k]) => {
    const skills = split(f.tech[k]);
    if (skills.length) technical[k] = skills;
  });
  const listed = new Set(Object.values(technical).flat().map((s) => s.toLowerCase()));
  const other = split(f.mandatorySkills).filter((s) => !listed.has(s.toLowerCase()));
  if (other.length) technical.core_skills = other;
  const preferred = lines(f.preferredQualifications);
  const prefSkills = split(f.preferredSkills);
  if (prefSkills.length && !preferred.some((p) => p.startsWith('Preferred skills:'))) {
    preferred.push(`Preferred skills: ${prefSkills.join(', ')}`);
  }
  const alternatives = Object.entries(technical)
    .filter(([k, v]) => f.anyOf[k] && v.length >= 2)
    .map(([, v]) => v);
  return {
    job_title: f.title.trim(),
    employment_type: f.classification === 'Internship' ? 'Internship' : f.employmentType,
    experience_required: {
      minimum_years: num(f.expMin), maximum_years: num(f.expMax), relevant_experience: f.relevantExp.trim(),
    },
    salary: { currency: f.currency || 'INR', minimum_lpa: num(f.salaryMin), maximum_lpa: num(f.salaryMax) },
    location: split(f.locations),
    job_summary: f.description.trim(),
    responsibilities: lines(f.responsibilities),
    technical_requirements: technical,
    qualifications: {
      minimum_education: f.education.trim(), preferred_education: [], specializations: split(f.specializations),
    },
    experience_requirements: lines(f.experienceRequirements),
    preferred_qualifications: preferred,
    candidate_expectations: lines(f.expectations),
    alternatives,
  };
}

function payloadFromForm(f) {
  const jd = jdFromForm(f);
  const required = [...new Set(Object.values(jd.technical_requirements).flat())];
  return {
    jd,
    title: f.title.trim(),
    description: f.description.trim(),
    classification: f.classification,
    workMode: f.workMode,
    location: split(f.locations).join(', '),
    salary: f.salaryText.trim(),
    deadline: f.deadline.trim(),
    duration: f.classification === 'Internship' ? '6 Months' : 'Full Time',
    category: f.classification === 'Internship' ? 'Software Engineering Internship' : 'Full-time Software Engineering',
    mandatorySkills: required.join(', '),
    preferredSkills: f.preferredSkills,
    responsibilities: jd.responsibilities,
    required_skills: required,
    hiring_need: f.hiringNeed.trim(),
  };
}

const input = 'w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500';
const label = 'block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1';

function Field({ title, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className={label}>{title}</span>
      {children}
      {hint && <span className="block mt-1 text-[10px] text-slate-400">{hint}</span>}
    </label>
  );
}

function Section({ icon: Icon, title, children, tone = 'slate' }) {
  const tones = {
    slate: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
    indigo: 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/60',
    amber: 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60',
  };
  return (
    <fieldset className={`p-4 rounded-2xl border space-y-4 ${tones[tone]}`}>
      <legend className="px-1 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
        {Icon && <Icon className="w-4 h-4" />} {title}
      </legend>
      {children}
    </fieldset>
  );
}

/**
 * Create or edit a posting. Companies can paste a job description in any form: the AI turns it into the
 * structured fields below, which they can correct before publishing. Editing tells current applicants.
 */
export default function PostingEditor({ job, onClose, onSaved }) {
  const editing = Boolean(job);
  const [form, setForm] = useState(() => (job ? formFromJob(job) : EMPTY_FORM));
  const [pasteOpen, setPasteOpen] = useState(!editing);
  const [pasted, setPasted] = useState('');
  const [extracting, setExtracting] = useState('');
  const [extractNote, setExtractNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setTech = (k, v) => setForm((f) => ({ ...f, tech: { ...f.tech, [k]: v } }));

  /**
   * The AI reads a job description (the pasted text, or the Description paragraph) and fills the
   * matching fields. Fields it finds nothing for keep what the employer typed; everything stays editable.
   */
  const extract = async (source) => {
    const fromDescription = source === 'description';
    const text = fromDescription ? form.description : (pasted.trim() || form.description);
    if (text.trim().length < 40) {
      setError('Write or paste at least a few lines of the job description first.');
      return;
    }
    setExtracting(source);
    setExtractNote('');
    setError('');
    try {
      const res = await extractJobDescription(text);
      const found = formFromJob({ jd: res.jd });
      setForm((f) => {
        const merged = { ...f };
        Object.entries(found).forEach(([k, v]) => {
          if (k === 'tech' || k === 'anyOf') merged[k] = { ...f[k], ...Object.fromEntries(Object.entries(v).filter(([, x]) => x)) };
          else if (v !== '' && v !== null && v !== undefined && !['classification', 'workMode', 'deadline', 'hiringNeed', 'employmentType', 'currency'].includes(k)) merged[k] = v;
        });
        if (fromDescription) merged.description = f.description; // keep the employer's own paragraph
        return merged;
      });
      const groups = Object.keys(res.jd.technical_requirements || {}).length;
      const count = Object.values(res.jd.technical_requirements || {}).flat().length;
      setExtractNote(`Filled from your ${fromDescription ? 'description' : 'text'}: ${count} skills in ${groups} groups`
        + `${res.jd.responsibilities?.length ? `, ${res.jd.responsibilities.length} responsibilities` : ''}. Check and edit the fields below before publishing.`);
      if (!fromDescription) setPasteOpen(false);
    } catch (err) {
      setError(err.status === 405 || err.status === 404
        ? 'The server is running an older version without AI form filling. Restart the backend and try again.'
        : (err.message || 'Could not read that job description.'));
    } finally {
      setExtracting('');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Add a title.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = payloadFromForm(form);
      let result;
      if (editing) {
        result = await updateJob(job.id, {
          jd: payload.jd,
          title: payload.title,
          description: payload.description,
          classification: payload.classification,
          work_mode: payload.workMode,
          location: payload.location || undefined,
          salary: payload.salary || undefined,
          deadline: payload.deadline,
          hiring_need: payload.hiring_need,
          required_skills: payload.required_skills,
          responsibilities: payload.responsibilities,
        });
        setDone({ text: 'Posting updated', note: result.notified
          ? `${result.notified} applicant${result.notified === 1 ? ' was' : 's were'} notified of the change.`
          : 'No applicants yet, so nobody needed a notice.' });
      } else {
        result = await createJob(payload);
        setDone({ text: 'Opportunity Published Successfully!', note: 'Live on candidate search & AI matching engine.' });
      }
      onSaved?.(result.job, editing);
      setTimeout(onClose, 1800);
    } catch (err) {
      setError(err.message || 'Failed to save. Ensure you are logged in as Company.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div role="dialog" aria-modal="true" aria-label={editing ? 'Edit posting' : 'Create posting'}
        className="w-full sm:max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 sm:rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5 relative h-full sm:h-auto sm:max-h-[92vh] overflow-y-auto">
        <button type="button" onClick={onClose} aria-label="Close"
          className="absolute right-3 top-3 sm:right-5 sm:top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="pr-10">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-500" /> {editing ? 'Edit Posting' : 'Create Opportunity Posting'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {editing
              ? 'Applicants who already applied are notified of what changed.'
              : 'Paste your job description and let AI fill the form, or fill it yourself.'}
          </p>
        </div>

        {done ? (
          <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{done.text}</h3>
            <p className="text-xs text-slate-500">{done.note}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            {error && (
              <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs">{error}</div>
            )}

            {/* Opportunity type: the two primary flows */}
            <div>
              <span className={label}>Opportunity Type</span>
              <div role="radiogroup" aria-label="Opportunity type" className="grid grid-cols-2 gap-2 sm:max-w-md">
                {[
                  { id: 'job', label: 'Full-time Job', classification: 'Entry-level job' },
                  { id: 'internship', label: 'Internship', classification: 'Internship' },
                ].map((t) => {
                  const active = t.id === 'internship'
                    ? form.classification === 'Internship'
                    : form.classification !== 'Internship';
                  return (
                    <button key={t.id} type="button" role="radio" aria-checked={active}
                      onClick={() => set({ classification: t.classification })}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${active
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}>
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Paste & extract */}
            <div className="rounded-2xl border border-dashed border-indigo-300 dark:border-indigo-700 p-3 sm:p-4 space-y-3">
              <button type="button" onClick={() => setPasteOpen((o) => !o)} aria-expanded={pasteOpen}
                className="w-full flex items-center justify-between gap-2 text-left text-xs font-bold text-indigo-700 dark:text-indigo-300">
                <span className="flex items-center gap-2"><ClipboardPaste className="w-4 h-4" /> Paste a job description (AI fills the form)</span>
                <span className="text-[10px] font-semibold text-slate-400">{pasteOpen ? 'Hide' : 'Show'}</span>
              </button>
              {extractNote && <p className="text-[11px] text-emerald-700 dark:text-emerald-400" data-testid="jd-extract-note">{extractNote}</p>}
              {pasteOpen && (
                <div className="space-y-2">
                  <textarea rows={6} value={pasted} onChange={(e) => setPasted(e.target.value)}
                    aria-label="Pasted job description"
                    placeholder="Paste the full job description here, in any format: headings, bullet points or plain text."
                    className={input} />
                  <button type="button" onClick={() => extract('pasted')} disabled={Boolean(extracting) || pasted.trim().length < 40}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2">
                    {extracting === 'pasted' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    {extracting === 'pasted' ? 'Reading the job description…' : 'Fill the form with AI'}
                  </button>
                </div>
              )}
            </div>

            <Section icon={Briefcase} title="Basics">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field title="Opportunity Title" className="sm:col-span-2">
                  <input type="text" required value={form.title} onChange={(e) => set({ title: e.target.value })}
                    placeholder="e.g. Software Engineer — AI Systems" className={input} />
                </Field>
                <div className="sm:col-span-2 space-y-2">
                  <Field title="Description & Overview"
                    hint="Write the role in your own words; the AI can fill the other fields from it, and you can edit them after.">
                    <textarea rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })}
                      placeholder="What the role is about: the work, the skills and tools you need, experience, location and pay"
                      className={input} />
                  </Field>
                  <button type="button" onClick={() => extract('description')}
                    disabled={Boolean(extracting) || form.description.trim().length < 40}
                    className="px-3 py-2 rounded-xl border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 disabled:opacity-50 text-[11px] font-bold flex items-center gap-1.5">
                    {extracting === 'description' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                    {extracting === 'description' ? 'Reading your description…' : 'Fill the other fields from this description'}
                  </button>
                </div>
                <Field title="Classification">
                  <select value={form.classification} onChange={(e) => set({ classification: e.target.value })} className={input}>
                    {['Entry-level job', 'Experienced job', 'Internship', 'Apprenticeship', 'Live project', 'Training opportunity']
                      .map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field title="Work mode">
                  <select value={form.workMode} onChange={(e) => set({ workMode: e.target.value })} className={input}>
                    {['Hybrid', 'On-site', 'Remote'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field title="Locations" hint="Comma separated" className="sm:col-span-2">
                  <input type="text" value={form.locations} onChange={(e) => set({ locations: e.target.value })}
                    placeholder="e.g. Bangalore, Chennai, Hyderabad" className={input} />
                </Field>
                <Field title="Experience (years)">
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" min="0" step="0.5" aria-label="Minimum years" placeholder="Min" value={form.expMin}
                      onChange={(e) => set({ expMin: e.target.value })} className={input} />
                    <input type="number" min="0" step="0.5" aria-label="Maximum years" placeholder="Max" value={form.expMax}
                      onChange={(e) => set({ expMax: e.target.value })} className={input} />
                  </div>
                </Field>
                <Field title="Relevant experience">
                  <input type="text" value={form.relevantExp} onChange={(e) => set({ relevantExp: e.target.value })}
                    placeholder="e.g. AI/ML application development" className={input} />
                </Field>
                <Field title="Salary (LPA)" hint="For internships, use the stipend field instead">
                  <div className="grid grid-cols-[1fr_1fr_5rem] gap-2">
                    <input type="number" min="0" step="0.5" aria-label="Minimum salary" placeholder="Min" value={form.salaryMin}
                      onChange={(e) => set({ salaryMin: e.target.value })} className={input} />
                    <input type="number" min="0" step="0.5" aria-label="Maximum salary" placeholder="Max" value={form.salaryMax}
                      onChange={(e) => set({ salaryMax: e.target.value })} className={input} />
                    <select aria-label="Currency" value={form.currency} onChange={(e) => set({ currency: e.target.value })} className={input}>
                      {['INR', 'USD', 'EUR', 'GBP'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </Field>
                <Field title="Stipend / other pay">
                  <input type="text" value={form.salaryText} onChange={(e) => set({ salaryText: e.target.value })}
                    placeholder="e.g. ₹50,000/mo" className={input} />
                </Field>
                <Field title="Deadline">
                  <input type="text" value={form.deadline} onChange={(e) => set({ deadline: e.target.value })}
                    placeholder="e.g. Dec 31, 2026" className={input} />
                </Field>
              </div>
              <Field title="Responsibilities" hint="One per line">
                <textarea rows={4} value={form.responsibilities} onChange={(e) => set({ responsibilities: e.target.value })}
                  placeholder={'Design and build AI applications\nDevelop backend services and APIs'} className={input} />
              </Field>
            </Section>

            <Section icon={Sparkles} title="Technical requirements" tone="indigo">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Group the skills you need. Tick “any one” when candidates need only one of the listed skills
                (e.g. FAISS, Pinecone or ChromaDB). Questions and resume matching follow these groups.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TECH_CATEGORIES.map(([k, name, ph]) => (
                  <div key={k}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`${label} mb-0`}>{name}</span>
                      <label className="flex items-center gap-1 text-[10px] text-slate-500">
                        <input type="checkbox" checked={Boolean(form.anyOf[k])}
                          onChange={(e) => set({ anyOf: { ...form.anyOf, [k]: e.target.checked } })} />
                        any one
                      </label>
                    </div>
                    <input type="text" aria-label={name} value={form.tech[k] || ''} onChange={(e) => setTech(k, e.target.value)}
                      placeholder={ph} className={input} />
                  </div>
                ))}
                <Field title="Other mandatory skills (comma separated)">
                  <input type="text" value={form.mandatorySkills} onChange={(e) => set({ mandatorySkills: e.target.value })}
                    placeholder="e.g. Python, SQL, React" className={input} />
                </Field>
                <Field title="Preferred skills (comma separated)">
                  <input type="text" value={form.preferredSkills} onChange={(e) => set({ preferredSkills: e.target.value })}
                    placeholder="e.g. Kubernetes, MLOps" className={input} />
                </Field>
              </div>
            </Section>

            <Section icon={CheckCircle2} title="Qualifications & expectations">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field title="Minimum education">
                  <input type="text" value={form.education} onChange={(e) => set({ education: e.target.value })}
                    placeholder="e.g. Bachelor's Degree" className={input} />
                </Field>
                <Field title="Specializations" hint="Comma separated">
                  <input type="text" value={form.specializations} onChange={(e) => set({ specializations: e.target.value })}
                    placeholder="e.g. Computer Science, Data Science" className={input} />
                </Field>
                <Field title="Experience requirements" hint="One per line">
                  <textarea rows={3} value={form.experienceRequirements}
                    onChange={(e) => set({ experienceRequirements: e.target.value })}
                    placeholder="Built at least one AI application end-to-end" className={input} />
                </Field>
                <Field title="Preferred qualifications" hint="One per line">
                  <textarea rows={3} value={form.preferredQualifications}
                    onChange={(e) => set({ preferredQualifications: e.target.value })}
                    placeholder="Experience with Kubernetes" className={input} />
                </Field>
                <Field title="What we expect" hint="One per line" className="sm:col-span-2">
                  <textarea rows={2} value={form.expectations} onChange={(e) => set({ expectations: e.target.value })}
                    placeholder="Strong problem-solving skills" className={input} />
                </Field>
              </div>
            </Section>

            <Section icon={Target} title="Specific hiring need (optional)" tone="amber">
              <Field title="What matters most for this hire?"
                hint="Private to your company. The AI interviewer asks about it first, and candidate reports show how they did on it.">
                <textarea rows={2} value={form.hiringNeed} onChange={(e) => set({ hiringNeed: e.target.value })}
                  maxLength={1000} aria-label="Specific hiring need"
                  placeholder="e.g. Someone who has shipped a RAG system to production and can own our retrieval pipeline"
                  className={input} />
              </Field>
            </Section>

            <div className="sticky bottom-0 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 bg-white/95 dark:bg-slate-900/95 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                Cancel
              </button>
              <button type="submit" disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Publish Posting'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
