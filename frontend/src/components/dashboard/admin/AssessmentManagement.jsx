import React, { useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { getAssessments, toggleAssessmentActive } from '../../../services/adminService';
import { ASSESSMENT_CATEGORIES } from '../../../data/adminMockData';
import { PageHeader, DataTable, StatusBadge, ActionButton } from './AdminUI';

export default function AssessmentManagement() {
  const [assessments, setAssessments] = useState(getAssessments);

  const handleToggle = (id) => {
    toggleAssessmentActive(id);
    setAssessments(getAssessments());
  };

  const columns = [
    { key: 'title', label: 'Assessment', render: (r) => <span className="font-semibold">{r.title}</span> },
    { key: 'category', label: 'Category' },
    { key: 'difficulty', label: 'Difficulty' },
    { key: 'skills', label: 'Skills Mapped', render: (r) => r.skills.join(', ') },
    { key: 'questions', label: 'Questions' },
    { key: 'duration', label: 'Duration' },
    { key: 'completions', label: 'Completions', render: (r) => r.completions.toLocaleString() },
    { key: 'active', label: 'Status', render: (r) => <StatusBadge status={r.active ? 'Active' : 'Inactive'} /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      <ActionButton label={r.active ? 'Deactivate' : 'Activate'} variant={r.active ? 'danger' : 'success'} onClick={() => handleToggle(r.id)} />
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Assessment Management" subtitle={`${assessments.length} assessments — Categories: ${ASSESSMENT_CATEGORIES.join(', ')}`} icon={ClipboardCheck} />
      <DataTable columns={columns} rows={assessments} />
    </div>
  );
}
