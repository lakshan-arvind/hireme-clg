import React, { useState, useEffect, useCallback } from 'react';
import { BarChart3, ShieldCheck, Plus, Sparkles } from 'lucide-react';
import { SKILLS } from '../../../data/studentMockData';
import { useAuth } from '../../../context/AuthContext';
import { fetchSkillDashboard, getMergedSkills, mergeSkillLists } from '../../../services/skillProfileService';

export default function SkillProfile({ setCurrentPage }) {
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState('technical');
  const [skillsList, setSkillsList] = useState(SKILLS);
  const [lastAssessment, setLastAssessment] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: '', level: 70, category: 'technical' });

  const loadProfile = useCallback(async () => {
    const data = await fetchSkillDashboard(user?.id);
    setSkillsList(getMergedSkills(data));
    if (data.last_assessment_score != null) {
      setLastAssessment({
        score: data.last_assessment_score,
        at: data.last_assessment_at,
      });
    }
  }, [user?.id]);

  useEffect(() => {
    loadProfile();
    const onUpdate = () => loadProfile();
    window.addEventListener('hireme:skill-profile-updated', onUpdate);
    return () => window.removeEventListener('hireme:skill-profile-updated', onUpdate);
  }, [loadProfile]);

  const categories = [
    { id: 'technical', label: 'Technical Skills', count: skillsList.technical.length },
    { id: 'soft', label: 'Soft Skills', count: skillsList.soft.length },
    { id: 'domain', label: 'Domain Knowledge', count: skillsList.domain.length },
  ];

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.name) return;
    const updated = mergeSkillLists(skillsList, {
      [newSkill.category]: [
        {
          name: newSkill.name,
          level: Number(newSkill.level),
          verified: false,
          lastAssessed: 'Self-added',
          color: 'blue',
        },
      ],
    });
    setSkillsList(updated);
    setShowAddModal(false);
    setNewSkill({ name: '', level: 70, category: 'technical' });
  };

  const currentSkills = skillsList[activeCategory] || [];
  const assessedCount = [...skillsList.technical, ...skillsList.soft, ...skillsList.domain].filter(
    (s) => s.verified || s.source === 'skill_assessment'
  ).length;

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-500" />
            Skill Matrix & Proficiency Profile
          </h2>
          <p className="text-sm text-subtext mt-1">
            Auto-updated from your latest skill assessment. {assessedCount} verified skills on record.
          </p>
          {lastAssessment && (
            <p className="text-xs text-purple-400 mt-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Last assessment: {lastAssessment.score}% · {lastAssessment.at ? new Date(lastAssessment.at).toLocaleDateString() : 'recent'}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCurrentPage && setCurrentPage('skill-gaps')}
            className="px-4 py-2.5 rounded-xl bg-amber-600/20 border border-amber-500/30 text-amber-300 font-bold text-xs"
          >
            Close skill gaps
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
          >
            <Plus className="w-4 h-4" /> Add Skill
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 pb-3">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeCategory === cat.id
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                : 'text-subtext hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <span>{cat.label}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeCategory === cat.id ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-white/10 text-subtext'}`}>
              {cat.count}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {currentSkills.map((sk, idx) => (
          <div key={`${sk.name}-${idx}`} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 hover:border-cyan-500/40 transition-all">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-heading text-sm flex items-center gap-1.5">
                  {sk.name}
                  {(sk.verified || sk.source === 'skill_assessment') && (
                    <ShieldCheck className="w-4 h-4 text-cyan-400" title="Assessment verified" />
                  )}
                </h3>
                <p className="text-[11px] text-subtext mt-0.5">Assessed: {sk.lastAssessed}</p>
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                sk.level >= 80 ? 'bg-emerald-500/10 text-emerald-400' :
                sk.level >= 65 ? 'bg-blue-500/10 text-blue-400' :
                'bg-amber-500/10 text-amber-400'
              }`}>
                {sk.level}%
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${sk.level}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddSkill} className="glass-card max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 bg-white dark:bg-[#0E1322]">
            <h3 className="text-sm font-bold text-heading">Add New Skill</h3>
            <input
              type="text"
              required
              placeholder="Skill name"
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border text-xs"
            />
            <select
              value={newSkill.category}
              onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border text-xs"
            >
              <option value="technical">Technical</option>
              <option value="soft">Soft</option>
              <option value="domain">Domain</option>
            </select>
            <input type="range" min="10" max="100" value={newSkill.level} onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })} className="w-full" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2 rounded-xl bg-slate-200 dark:bg-white/5 text-xs font-bold">Cancel</button>
              <button type="submit" className="flex-1 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
