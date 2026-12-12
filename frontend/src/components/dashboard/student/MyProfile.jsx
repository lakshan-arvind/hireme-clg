import React, { useEffect, useMemo, useState } from 'react';
import {
  User, Mail, Phone, MapPin, Linkedin, Github, Globe, Edit3, CheckCircle,
  GraduationCap, Award, Languages, Heart, TrendingUp, Loader2, AlertCircle, Target, Code2,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

function InfoRow({ icon: Icon, label, value, link }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 dark:border-white/5 last:border-0">
      <Icon className="w-4 h-4 text-subtext mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-subtext uppercase tracking-wider">{label}</p>
        {link && value ? (
          <a href={value.startsWith('http') ? value : `https://${value}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-500 hover:text-blue-400 truncate block">{value}</a>
        ) : (
          <p className="text-sm font-semibold text-heading truncate">{value || '—'}</p>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, editing, type = 'text' }) {
  if (!editing) {
    return (
      <div>
        <p className="text-[11px] text-subtext uppercase tracking-wider mb-1">{label}</p>
        <p className="text-sm font-semibold text-heading">{value || '—'}</p>
      </div>
    );
  }
  return (
    <div>
      <label className="text-[11px] text-subtext uppercase tracking-wider mb-1 block">{label}</label>
      <input
        type={type}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-slate-900/50 text-sm text-heading"
      />
    </div>
  );
}

/** Comma-separated text <-> list, for the list fields (skills, languages, ...). */
const toList = (text) => String(text || '').split(',').map((x) => x.trim()).filter(Boolean);

function ListField({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-[11px] text-subtext uppercase tracking-wider mb-1 block">{label}</label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-slate-900/50 text-sm text-heading"
      />
      <p className="text-[10px] text-subtext mt-1">Separate items with commas.</p>
    </div>
  );
}

function EmptyNote({ children }) {
  return <p className="text-xs text-subtext">{children}</p>;
}

/** The signed-in student's own profile. Nothing is filled with sample data. */
function profileFromUser(user) {
  const u = user || {};
  return {
    name: u.name || '',
    email: u.email || '',
    phone: u.phone || '',
    location: u.location || '',
    linkedin: u.linkedin || '',
    github: u.github || '',
    portfolio: u.portfolio || '',
    college: u.college || u.institution_name || '',
    degree: u.degree || '',
    year: u.year ? String(u.year) : '',
    semester: u.semester ? String(u.semester) : '',
    cgpa: u.cgpa ? String(u.cgpa) : '',
    branch: u.branch || '',
    roll_no: u.roll_no || '',
    career_goal: u.career_goal || '',
    skills: (u.skills || []).join(', '),
    languages: (u.languages || []).join(', '),
    interests: (u.interests || []).join(', '),
    achievements: (u.achievements || []).join(', '),
    profileCompleteness: Number(u.profileCompleteness) || 0,
  };
}

export default function MyProfile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(() => profileFromUser(user));

  useEffect(() => {
    setForm(profileFromUser(user));
  }, [user]);

  const initials = useMemo(
    () => (form.name || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
    [form.name],
  );

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    setError('');
    const payload = {
      name: form.name,
      phone: form.phone,
      location: form.location,
      linkedin: form.linkedin,
      github: form.github,
      portfolio: form.portfolio,
      college: form.college,
      degree: form.degree,
      year: form.year,
      semester: form.semester,
      cgpa: form.cgpa,
      branch: form.branch,
      roll_no: form.roll_no,
      career_goal: form.career_goal,
      skills: toList(form.skills),
      languages: toList(form.languages),
      interests: toList(form.interests),
      achievements: toList(form.achievements),
    };
    const result = await updateUser(payload);
    setSaving(false);
    if (!result.success) {
      setError(result.error || 'Save failed');
      return;
    }
    setForm(profileFromUser(result.user));
    setEditing(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {error && (
        <div className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-white/8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-3xl font-extrabold text-white flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 w-full">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                {editing ? (
                  <Field label="Full name" value={form.name} onChange={(v) => setField('name', v)} editing />
                ) : (
                  <>
                    <h2 className="text-2xl font-extrabold text-heading">{form.name}</h2>
                    {(form.degree || form.college) && (
                      <p className="text-subtext text-sm">{[form.degree, form.college].filter(Boolean).join(' • ')}</p>
                    )}
                    {(form.year || form.semester || form.cgpa) && (
                      <p className="text-subtext text-sm">
                        {[form.year, form.semester && `Semester ${form.semester}`, form.cgpa && `CGPA: ${form.cgpa}`].filter(Boolean).join(' • ')}
                      </p>
                    )}
                    {!form.degree && !form.college && (
                      <p className="text-subtext text-sm">Add your academic details with Edit Profile.</p>
                    )}
                  </>
                )}
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  if (editing) handleSave();
                  else setEditing(true);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-sm font-bold text-heading hover:bg-slate-100 dark:hover:bg-white/5 transition-all disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Edit3 className="w-3.5 h-3.5" />}
                {editing ? 'Save' : 'Edit Profile'}
              </button>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-subtext">Profile Completeness</span>
                <span className="font-bold text-heading">{form.profileCompleteness}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-full">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full" style={{ width: `${form.profileCompleteness}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-3">
          <h3 className="font-bold text-heading text-sm mb-2 flex items-center gap-2"><User className="w-4 h-4 text-blue-500" /> Contact</h3>
          {editing ? (
            <>
              <Field label="Email (login)" value={form.email} onChange={() => {}} editing={false} />
              <p className="text-[10px] text-subtext -mt-2">Email is tied to your account and cannot be changed here.</p>
              <Field label="Phone" value={form.phone} onChange={(v) => setField('phone', v)} editing />
              <Field label="Location" value={form.location} onChange={(v) => setField('location', v)} editing />
              <Field label="LinkedIn" value={form.linkedin} onChange={(v) => setField('linkedin', v)} editing />
              <Field label="GitHub" value={form.github} onChange={(v) => setField('github', v)} editing />
              <Field label="Portfolio" value={form.portfolio} onChange={(v) => setField('portfolio', v)} editing />
            </>
          ) : (
            <>
              <InfoRow icon={Mail} label="Email" value={form.email} />
              <InfoRow icon={Phone} label="Phone" value={form.phone} />
              <InfoRow icon={MapPin} label="Location" value={form.location} />
              <InfoRow icon={Linkedin} label="LinkedIn" value={form.linkedin} link />
              <InfoRow icon={Github} label="GitHub" value={form.github} link />
              <InfoRow icon={Globe} label="Portfolio" value={form.portfolio} link />
            </>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-3">
          <h3 className="font-bold text-heading text-sm mb-2 flex items-center gap-2"><GraduationCap className="w-4 h-4 text-purple-500" /> Academic</h3>
          {editing ? (
            <>
              <Field label="College" value={form.college} onChange={(v) => setField('college', v)} editing />
              <Field label="Degree" value={form.degree} onChange={(v) => setField('degree', v)} editing />
              <Field label="Year" value={form.year} onChange={(v) => setField('year', v)} editing />
              <Field label="Semester" value={form.semester} onChange={(v) => setField('semester', v)} editing />
              <Field label="CGPA" value={form.cgpa} onChange={(v) => setField('cgpa', v)} editing />
              <Field label="Branch" value={form.branch} onChange={(v) => setField('branch', v)} editing />
              <Field label="Roll number" value={form.roll_no} onChange={(v) => setField('roll_no', v)} editing />
            </>
          ) : (
            <>
              <InfoRow icon={GraduationCap} label="College" value={form.college} />
              <InfoRow icon={User} label="Degree" value={form.degree} />
              <InfoRow icon={User} label="Year / Semester" value={[form.year, form.semester && `Sem ${form.semester}`].filter(Boolean).join(' • ')} />
              <InfoRow icon={TrendingUp} label="CGPA" value={form.cgpa ? `${form.cgpa} / 10.0` : ''} />
              <InfoRow icon={User} label="Roll Number" value={form.roll_no} />
              <InfoRow icon={User} label="Branch" value={form.branch} />
            </>
          )}
        </div>

        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-3">
            <h3 className="font-bold text-heading text-sm flex items-center gap-2"><Target className="w-4 h-4 text-blue-500" /> Career Goal & Skills</h3>
            {editing ? (
              <>
                <Field label="Target role" value={form.career_goal} onChange={(v) => setField('career_goal', v)} editing />
                <ListField label="Skills" value={form.skills} onChange={(v) => setField('skills', v)} placeholder="e.g. Python, React, SQL" />
              </>
            ) : (
              <>
                <InfoRow icon={Target} label="Target role" value={form.career_goal} />
                <div>
                  <p className="text-[11px] text-subtext uppercase tracking-wider mb-1.5 flex items-center gap-1"><Code2 className="w-3 h-3" /> Skills</p>
                  {toList(form.skills).length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {toList(form.skills).map((sk) => (
                        <span key={sk} className="px-2.5 py-1 rounded-xl bg-blue-500/10 border border-blue-500/15 text-blue-600 dark:text-blue-300 text-xs font-semibold">{sk}</span>
                      ))}
                    </div>
                  ) : <EmptyNote>No skills added yet. They are used to match you with jobs.</EmptyNote>}
                </div>
              </>
            )}
          </div>
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
            <h3 className="font-bold text-heading text-sm mb-3 flex items-center gap-2"><Languages className="w-4 h-4 text-blue-500" /> Languages</h3>
            {editing ? (
              <ListField label="Languages" value={form.languages} onChange={(v) => setField('languages', v)} placeholder="e.g. English, Hindi" />
            ) : toList(form.languages).length ? (
              <div className="space-y-1.5">
                {toList(form.languages).map((l) => (
                  <div key={l} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-subtext">{l}</span>
                  </div>
                ))}
              </div>
            ) : <EmptyNote>No languages added yet.</EmptyNote>}
          </div>
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
            <h3 className="font-bold text-heading text-sm mb-3 flex items-center gap-2"><Heart className="w-4 h-4 text-pink-500" /> Interests</h3>
            {editing ? (
              <ListField label="Interests" value={form.interests} onChange={(v) => setField('interests', v)} placeholder="e.g. Open source, Cloud" />
            ) : toList(form.interests).length ? (
              <div className="flex flex-wrap gap-2">
                {toList(form.interests).map((i) => (
                  <span key={i} className="px-2.5 py-1 rounded-xl bg-pink-500/10 border border-pink-500/15 text-pink-500 text-xs font-semibold">{i}</span>
                ))}
              </div>
            ) : <EmptyNote>No interests added yet.</EmptyNote>}
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
        <h3 className="font-bold text-heading text-sm mb-4 flex items-center gap-2"><Award className="w-4 h-4 text-amber-500" /> Achievements</h3>
        {editing ? (
          <ListField label="Achievements" value={form.achievements} onChange={(v) => setField('achievements', v)} placeholder="e.g. Hackathon finalist 2025" />
        ) : toList(form.achievements).length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {toList(form.achievements).map((a) => (
              <div key={a} className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/8 border border-amber-500/15">
                <Award className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span className="text-sm text-heading font-medium">{a}</span>
              </div>
            ))}
          </div>
        ) : <EmptyNote>No achievements added yet.</EmptyNote>}
      </div>
    </div>
  );
}
