import React, { useState, useMemo } from 'react';
import { Brain } from 'lucide-react';
import { searchSkills, createSkill, toggleSkillActive, updateSkill, SKILL_CATEGORIES } from '../../../services/adminService';
import { PageHeader, SearchInput, FilterSelect, DataTable, StatusBadge, ActionButton, Modal } from './AdminUI';

export default function SkillManagement() {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [activeFilter, setActiveFilter] = useState('All');
  const [refresh, setRefresh] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: '', category: 'Technical', description: '' });

  const skills = useMemo(() => searchSkills(query, { category: categoryFilter, active: activeFilter }), [query, categoryFilter, activeFilter, refresh]);

  const handleCreate = () => {
    if (!newSkill.name.trim()) return;
    createSkill(newSkill);
    setShowCreate(false);
    setNewSkill({ name: '', category: 'Technical', description: '' });
    setRefresh((r) => r + 1);
  };

  const handleToggle = (id) => {
    toggleSkillActive(id);
    setRefresh((r) => r + 1);
  };

  const columns = [
    { key: 'name', label: 'Skill', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'category', label: 'Category' },
    { key: 'usageCount', label: 'Usage', render: (r) => r.usageCount.toLocaleString() },
    { key: 'active', label: 'Status', render: (r) => <StatusBadge status={r.active ? 'Active' : 'Inactive'} /> },
    { key: 'relatedSkills', label: 'Related', render: (r) => r.relatedSkills?.slice(0, 3).join(', ') || '—' },
    { key: 'actions', label: 'Actions', render: (r) => (
      <ActionButton label={r.active ? 'Deactivate' : 'Activate'} variant={r.active ? 'danger' : 'success'} onClick={() => handleToggle(r.id)} />
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Management"
        subtitle={`${skills.length} skills in taxonomy`}
        icon={Brain}
        actions={<ActionButton label="+ Create Skill" variant="primary" onClick={() => setShowCreate(true)} />}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search skills…" />
        <FilterSelect label="Category" value={categoryFilter} onChange={setCategoryFilter} options={['All', ...SKILL_CATEGORIES]} />
        <FilterSelect label="Status" value={activeFilter} onChange={setActiveFilter} options={['All', 'Active', 'Inactive']} />
      </div>

      <DataTable columns={columns} rows={skills} />

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Skill">
        <div className="space-y-3">
          <input value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} placeholder="Skill name" className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <select value={newSkill.category} onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
            {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <textarea value={newSkill.description} onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })} placeholder="Description" rows={3} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <ActionButton label="Create" variant="primary" onClick={handleCreate} />
        </div>
      </Modal>
    </div>
  );
}
