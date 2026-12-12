import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3, ShieldCheck, Plus, Sparkles, X, Loader2, AlertTriangle, Brain, ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { fetchSkillDashboard, getAssessedSkills } from '../../../services/skillProfileService';

const CATEGORIES = [
  { id: 'technical', label: 'Technical Skills' },
  { id: 'soft', label: 'Soft Skills' },
  { id: 'domain', label: 'Domain Knowledge' },
];

const SEVERITY_TONE = {
  critical: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
  high: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
  medium: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25',
  low: 'bg-slate-500/10 text-subtext border-slate-500/20',
};

/**
 * The student's skills: assessment-verified skills (with proficiency) from the Skill
 * Analyser, self-declared skills saved on the profile, and the gaps the last
 * assessment found. Everything shown comes from the student's own records.
 */
export default function SkillProfile({ setCurrentPage }) {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('technical');
  const [assessed, setAssessed] = useState({ technical: [], soft: [], domain: [] });
  const [gaps, setGaps] = useState([]);
  const [lastAssessment, setLastAssessment] = useState(null);
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const declared = Array.isArray(user?.skills) ? user.skills : [];

  const loadProfile = useCallback(async () => {
    const data = await fetchSkillDashboard(user?.id);
    setAssessed(getAssessedSkills(data));
    setGaps(data.skill_gaps || []);
    setLastAssessment(
      data.last_assessment_score != null
        ? { score: data.last_assessment_score, at: data.last_assessment_at }
        : null,
    );
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    loadProfile();
    const onUpdate = () => loadProfile();
    window.addEventListener('hireme:skill-profile-updated', onUpdate);
    return () => window.removeEventListener('hireme:skill-profile-updated', onUpdate);
  }, [loadProfile]);

  const saveDeclared = async (skills) => {
    setSaving(true);
    setError('');
    const result = await updateUser({ skills });
    setSaving(false);
    if (!result.success) setError(result.error || 'Could not save your skills');
    return result.success;
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    const name = newSkill.trim();
    if (!name) return;
    if (declared.some((s) => s.toLowerCase() === name.toLowerCase())) {
      setNewSkill('');
      return;
    }
    if (await saveDeclared([...declared, name])) setNewSkill('');
  };

  const removeDeclared = (name) => saveDeclared(declared.filter((s) => s !== name));

  const totalAssessed = assessed.technical.length + assessed.soft.length + assessed.domain.length;
  const currentSkills = assessed[activeCategory] || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-subtext gap-2">
        <Loader2 className="w-5 h-5 animate-spin" /> Loading your skill profile…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-500" />
            Skill Profile
          </h2>
          <p className="text-sm text-subtext mt-1">
            {totalAssessed
              ? `${totalAssessed} skill${totalAssessed === 1 ? '' : 's'} verified by your latest skill assessment.`
              : 'Take the Skill Analyser to get your skills verified and scored.'}
          </p>
          {lastAssessment && (
            <p className="text-xs text-blue-600 dark:text-blue-300 mt-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Last assessment: {lastAssessment.score}%
              {lastAssessment.at ? ` · ${new Date(lastAssessment.at).toLocaleDateString()}` : ''}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setCurrentPage?.('skill-assessment')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
        >
          <Brain className="w-4 h-4" /> {totalAssessed ? 'Re-take Skill Analyser' : 'Open Skill Analyser'}
        </button>
      </div>

      {/* Assessment-verified skills */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeCategory === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'text-subtext hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <span>{cat.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeCategory === cat.id ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-white/10 text-subtext'}`}>
                {assessed[cat.id].length}
              </span>
            </button>
          ))}
        </div>

        {currentSkills.length === 0 ? (
          <div className="glass-card p-8 rounded-2xl border border-slate-200 dark:border-white/10 text-center text-xs text-subtext">
            No assessed {CATEGORIES.find((c) => c.id === activeCategory).label.toLowerCase()} yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {currentSkills.map((sk, idx) => (
              <div key={`${sk.name}-${idx}`} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <h3 className="font-bold text-heading text-sm flex items-center gap-1.5">
                      {sk.name}
                      <ShieldCheck className="w-4 h-4 text-cyan-500 shrink-0" aria-label="Verified by assessment" />
                    </h3>
                    {sk.lastAssessed && <p className="text-[11px] text-subtext mt-0.5">Assessed {sk.lastAssessed}</p>}
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${sk.level >= 65 ? 'bg-blue-500/10 text-blue-600 dark:text-blue-300' : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'}`}>
                    {sk.level}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${sk.level}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Self-declared skills (saved on the profile, used for job matching) */}
        <section className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-heading">Self-declared skills</h3>
            <p className="text-xs text-subtext mt-0.5">Saved to your profile and used to match you with jobs.</p>
          </div>
          {declared.length ? (
            <div className="flex flex-wrap gap-2">
              {declared.map((sk) => (
                <span key={sk} className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-xl bg-blue-500/10 border border-blue-500/15 text-blue-600 dark:text-blue-300 text-xs font-semibold">
                  {sk}
                  <button type="button" onClick={() => removeDeclared(sk)} disabled={saving} aria-label={`Remove ${sk}`} className="p-0.5 rounded hover:bg-blue-500/20">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-subtext">No skills added yet.</p>
          )}
          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a skill, e.g. SQL"
              className="input-hireme flex-1 px-3 py-2"
            />
            <button type="submit" disabled={saving || !newSkill.trim()} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />} Add
            </button>
          </form>
          {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
        </section>

        {/* Gaps from the last assessment */}
        <section className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
          <h3 className="text-sm font-bold text-heading flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" /> Skill gaps
          </h3>
          {gaps.length === 0 ? (
            <p className="text-xs text-subtext">
              {lastAssessment ? 'No gaps found in your last assessment.' : 'Gaps appear here after your first skill assessment.'}
            </p>
          ) : (
            <ul className="space-y-3">
              {gaps.map((g, i) => (
                <li key={`${g.skill}-${i}`} className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-heading">{g.skill}</span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold capitalize ${SEVERITY_TONE[g.severity] || SEVERITY_TONE.low}`}>
                      {g.severity} · −{g.gap}%
                    </span>
                  </div>
                  {g.impact && <p className="text-subtext">{g.impact}</p>}
                  {g.recommendation && (
                    g.course_url ? (
                      <a href={g.course_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-300 font-semibold hover:underline">
                        {g.recommendation} <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : <p className="text-blue-600 dark:text-blue-300 font-semibold">{g.recommendation}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
