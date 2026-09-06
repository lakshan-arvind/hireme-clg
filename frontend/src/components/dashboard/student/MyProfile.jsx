import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Linkedin, Github, Globe, Edit3, CheckCircle, GraduationCap, Award, Languages, Heart, TrendingUp } from 'lucide-react';
import { STUDENT, SKILLS } from '../../../data/studentMockData';

function InfoRow({ icon: Icon, label, value, link }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 dark:border-white/5 last:border-0">
      <Icon className="w-4 h-4 text-subtext mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-subtext uppercase tracking-wider">{label}</p>
        {link ? (
          <a href={`https://${value}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-500 hover:text-blue-400 truncate block">{value}</a>
        ) : (
          <p className="text-sm font-semibold text-heading truncate">{value}</p>
        )}
      </div>
    </div>
  );
}

export default function MyProfile() {
  const [editing, setEditing] = useState(false);
  const allSkills = [...SKILLS.technical, ...SKILLS.soft, ...SKILLS.domain];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header card */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-white/8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-3xl font-extrabold text-white flex-shrink-0">
            RS
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-heading">{STUDENT.name}</h2>
                <p className="text-subtext text-sm">{STUDENT.degree} • {STUDENT.college}</p>
                <p className="text-subtext text-sm">{STUDENT.year} • Semester {STUDENT.semester} • CGPA: <strong className="text-heading">{STUDENT.cgpa}</strong></p>
              </div>
              <button onClick={() => setEditing(e => !e)} className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-sm font-bold text-heading hover:bg-slate-100 dark:hover:bg-white/5 transition-all">
                <Edit3 className="w-3.5 h-3.5" /> {editing ? 'Save' : 'Edit Profile'}
              </button>
            </div>
            {/* Profile completeness */}
            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-subtext">Profile Completeness</span>
                <span className="font-bold text-heading">{STUDENT.profileCompleteness}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-full">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full" style={{ width: `${STUDENT.profileCompleteness}%` }} />
              </div>
              <p className="text-[11px] text-subtext mt-1">Add a profile photo and work experience to reach 90%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact & Links */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
          <h3 className="font-bold text-heading text-sm mb-4 flex items-center gap-2"><User className="w-4 h-4 text-blue-500" /> Contact Information</h3>
          <InfoRow icon={Mail} label="Email" value={STUDENT.email} />
          <InfoRow icon={Phone} label="Phone" value={STUDENT.phone} />
          <InfoRow icon={MapPin} label="Location" value={STUDENT.location} />
          <InfoRow icon={Linkedin} label="LinkedIn" value={STUDENT.linkedin} link />
          <InfoRow icon={Github} label="GitHub" value={STUDENT.github} link />
          <InfoRow icon={Globe} label="Portfolio" value={STUDENT.portfolio} link />
        </div>

        {/* Academic Info */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
          <h3 className="font-bold text-heading text-sm mb-4 flex items-center gap-2"><GraduationCap className="w-4 h-4 text-purple-500" /> Academic Information</h3>
          <InfoRow icon={GraduationCap} label="College" value={STUDENT.college} />
          <InfoRow icon={User} label="Degree" value={STUDENT.degree} />
          <InfoRow icon={User} label="Year / Semester" value={`${STUDENT.year} • Sem ${STUDENT.semester}`} />
          <InfoRow icon={TrendingUp} label="CGPA" value={`${STUDENT.cgpa} / 10.0`} />
          <InfoRow icon={User} label="Roll Number" value={STUDENT.rollNo} />
          <InfoRow icon={User} label="Branch" value={STUDENT.branch} />
        </div>

        {/* Languages & Interests */}
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
            <h3 className="font-bold text-heading text-sm mb-3 flex items-center gap-2"><Languages className="w-4 h-4 text-emerald-500" /> Languages</h3>
            <div className="space-y-1.5">
              {STUDENT.languages.map(l => (
                <div key={l} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-subtext">{l}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
            <h3 className="font-bold text-heading text-sm mb-3 flex items-center gap-2"><Heart className="w-4 h-4 text-pink-500" /> Interests</h3>
            <div className="flex flex-wrap gap-2">
              {STUDENT.interests.map(i => (
                <span key={i} className="px-2.5 py-1 rounded-xl bg-pink-500/10 border border-pink-500/15 text-pink-500 text-xs font-semibold">{i}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
        <h3 className="font-bold text-heading text-sm mb-4 flex items-center gap-2"><Award className="w-4 h-4 text-amber-500" /> Achievements & Certifications</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {STUDENT.achievements.map(a => (
            <div key={a} className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/8 border border-amber-500/15">
              <Award className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <span className="text-sm text-heading font-medium">{a}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Skills summary */}
      <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8">
        <h3 className="font-bold text-heading text-sm mb-4">Skills Overview</h3>
        <div className="flex flex-wrap gap-2">
          {allSkills.map(s => (
            <span key={s.name} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
              s.verified
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-subtext'
            }`}>
              {s.verified && <CheckCircle className="w-3 h-3" />}
              {s.name} • {s.level}%
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
