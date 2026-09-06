import React, { useState } from 'react';
import { BarChart3, CheckCircle2, ShieldCheck, Plus, Sparkles, AlertCircle } from 'lucide-react';
import { SKILLS } from '../../../data/studentMockData';

export default function SkillProfile() {
  const [activeCategory, setActiveCategory] = useState('technical');
  const [skillsList, setSkillsList] = useState(SKILLS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: '', level: 70, category: 'technical' });

  const categories = [
    { id: 'technical', label: 'Technical Skills', count: skillsList.technical.length },
    { id: 'soft', label: 'Soft Skills', count: skillsList.soft.length },
    { id: 'domain', label: 'Domain Knowledge', count: skillsList.domain.length },
  ];

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.name) return;
    const updated = {
      ...skillsList,
      [newSkill.category]: [
        ...skillsList[newSkill.category],
        { name: newSkill.name, level: Number(newSkill.level), verified: false, lastAssessed: 'Just added', color: 'blue' }
      ]
    };
    setSkillsList(updated);
    setShowAddModal(false);
    setNewSkill({ name: '', level: 70, category: 'technical' });
  };

  const currentSkills = skillsList[activeCategory] || [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-500" />
            Skill Matrix & Proficiency Profile
          </h2>
          <p className="text-sm text-subtext mt-1">
            Comprehensive mapping of your technical stack, soft skills, and domain competencies.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Skill
        </button>
      </div>

      {/* Category Selection Tabs */}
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

      {/* Skill Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {currentSkills.map((sk, idx) => (
          <div key={idx} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 hover:border-cyan-500/40 transition-all">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-heading text-sm flex items-center gap-1.5">
                  {sk.name}
                  {sk.verified && (
                    <ShieldCheck className="w-4 h-4 text-cyan-400" title="Verified Skill" />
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

            {/* Proficiency Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${sk.level}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-subtext">
                <span>Beginner</span>
                <span>Intermediate</span>
                <span>Expert</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Skill Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddSkill} className="glass-card max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 bg-white dark:bg-[#0E1322]">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-sm font-bold text-heading">Add New Skill</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-subtext hover:text-heading">✕</button>
            </div>

            <div>
              <label className="text-xs text-subtext font-medium block mb-1">Skill Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Docker, GraphQL, System Architecture"
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs text-subtext font-medium block mb-1">Category</label>
              <select
                value={newSkill.category}
                onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading focus:outline-none focus:border-cyan-500"
              >
                <option value="technical">Technical Skills</option>
                <option value="soft">Soft Skills</option>
                <option value="domain">Domain Knowledge</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-subtext font-medium block mb-1">Self Rating ({newSkill.level}%)</label>
              <input
                type="range"
                min="10"
                max="100"
                value={newSkill.level}
                onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                className="w-full accent-cyan-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2 rounded-xl bg-slate-200 dark:bg-white/5 text-subtext text-xs font-bold">
                Cancel
              </button>
              <button type="submit" className="flex-1 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold">
                Save Skill
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
