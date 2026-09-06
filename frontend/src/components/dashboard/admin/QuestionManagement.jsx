import React, { useState } from 'react';
import { HelpCircle, Plus } from 'lucide-react';
import { getQuestions, createQuestion, deactivateQuestion, getAssessments } from '../../../services/adminService';
import { PageHeader, DataTable, StatusBadge, ActionButton, Modal } from './AdminUI';

export default function QuestionManagement() {
  const [questions, setQuestions] = useState(getQuestions);
  const [showCreate, setShowCreate] = useState(false);
  const [newQ, setNewQ] = useState({ text: '', assessmentId: 'asmt_001', category: 'Technical', difficulty: 'Medium', skills: [], options: ['', '', '', ''], correctAnswer: '', explanation: '' });
  const assessments = getAssessments();

  const handleCreate = () => {
    if (!newQ.text.trim()) return;
    createQuestion({ ...newQ, skills: newQ.skills.length ? newQ.skills : ['General'], options: newQ.options.filter(Boolean) });
    setQuestions(getQuestions());
    setShowCreate(false);
  };

  const handleDeactivate = (id) => {
    deactivateQuestion(id);
    setQuestions(getQuestions());
  };

  const columns = [
    { key: 'text', label: 'Question', render: (r) => <span className="font-semibold line-clamp-2">{r.text}</span> },
    { key: 'category', label: 'Category' },
    { key: 'difficulty', label: 'Difficulty' },
    { key: 'skills', label: 'Skills', render: (r) => r.skills.join(', ') },
    { key: 'correctAnswer', label: 'Answer', render: (r) => <span className="text-emerald-600 font-semibold text-xs">{r.correctAnswer}</span> },
    { key: 'active', label: 'Status', render: (r) => <StatusBadge status={r.active ? 'Active' : 'Inactive'} /> },
    { key: 'actions', label: 'Actions', render: (r) => r.active ? (
      <ActionButton label="Deactivate" variant="danger" onClick={() => handleDeactivate(r.id)} />
    ) : <span className="text-xs text-slate-400">Deactivated</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Question Management" subtitle={`${questions.length} questions`} icon={HelpCircle} actions={<ActionButton label="+ Create Question" variant="primary" onClick={() => setShowCreate(true)} />} />
      <DataTable columns={columns} rows={questions} />

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Question">
        <div className="space-y-3">
          <textarea value={newQ.text} onChange={(e) => setNewQ({ ...newQ, text: e.target.value })} placeholder="Question text" rows={2} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <select value={newQ.assessmentId} onChange={(e) => setNewQ({ ...newQ, assessmentId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
            {assessments.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <select value={newQ.difficulty} onChange={(e) => setNewQ({ ...newQ, difficulty: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
              {['Easy', 'Medium', 'Hard', 'Advanced'].map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input value={newQ.correctAnswer} onChange={(e) => setNewQ({ ...newQ, correctAnswer: e.target.value })} placeholder="Correct answer" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          {newQ.options.map((opt, i) => (
            <input key={i} value={opt} onChange={(e) => { const opts = [...newQ.options]; opts[i] = e.target.value; setNewQ({ ...newQ, options: opts }); }} placeholder={`Option ${i + 1}`} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          ))}
          <textarea value={newQ.explanation} onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })} placeholder="Explanation" rows={2} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <ActionButton label="Create Question" variant="primary" onClick={handleCreate} />
        </div>
      </Modal>
    </div>
  );
}
