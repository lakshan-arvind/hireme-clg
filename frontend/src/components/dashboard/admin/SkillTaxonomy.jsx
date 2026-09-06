import React, { useState } from 'react';
import { GitBranch } from 'lucide-react';
import { getSkills, PROFICIENCY_LEVELS, SKILL_CATEGORIES } from '../../../services/adminService';
import { PageHeader, StatusBadge } from './AdminUI';

const CATEGORY_COLORS = {
  Technical: 'from-blue-500 to-cyan-600',
  'Soft Skills': 'from-pink-500 to-rose-600',
  Domain: 'from-purple-500 to-violet-600',
  Programming: 'from-emerald-500 to-green-600',
  'Tools/Technologies': 'from-amber-500 to-orange-600',
  'Emerging Skills': 'from-rose-500 to-red-600',
};

export default function SkillTaxonomy() {
  const skills = getSkills();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered = selectedCategory === 'All' ? skills : skills.filter((s) => s.category === selectedCategory);
  const grouped = SKILL_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = skills.filter((s) => s.category === cat);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader title="Skill Taxonomy" subtitle="Hierarchical skill categories with proficiency levels" icon={GitBranch} />

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <p className="text-xs font-bold uppercase text-slate-400 mb-2">Standardized Proficiency Levels</p>
        <div className="flex flex-wrap gap-2">
          {PROFICIENCY_LEVELS.map((level, i) => (
            <span key={level} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-600 flex items-center justify-center text-[10px]">{i + 1}</span>
              {level}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button onClick={() => setSelectedCategory('All')} className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${selectedCategory === 'All' ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'}`}>All ({skills.length})</button>
        {SKILL_CATEGORIES.map((cat) => (
          <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${selectedCategory === cat ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'}`}>{cat} ({grouped[cat]?.length || 0})</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((skill) => (
          <div key={skill.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">{skill.name}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${CATEGORY_COLORS[skill.category] || 'from-slate-500 to-slate-600'} text-white`}>{skill.category}</span>
              </div>
              <StatusBadge status={skill.active ? 'Active' : 'Inactive'} size="xs" />
            </div>
            <p className="text-xs text-slate-500 mb-2">{skill.description}</p>
            <div className="flex flex-wrap gap-1 mb-2">
              {skill.proficiencyLevels.map((l) => (
                <span key={l} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600">{l}</span>
              ))}
            </div>
            {skill.relatedSkills?.length > 0 && (
              <p className="text-[10px] text-slate-400">Related: {skill.relatedSkills.join(', ')}</p>
            )}
            <p className="text-[10px] text-slate-400 mt-1">Usage: {skill.usageCount.toLocaleString()} references</p>
          </div>
        ))}
      </div>
    </div>
  );
}
