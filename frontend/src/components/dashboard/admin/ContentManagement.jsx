import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { getContent, updateContentStatus } from '../../../services/adminService';
import { PageHeader, DataTable, StatusBadge, ActionButton } from './AdminUI';

export default function ContentManagement() {
  const [content, setContent] = useState(getContent);

  const handleStatus = (id, status) => {
    updateContentStatus(id, status);
    setContent(getContent());
  };

  const columns = [
    { key: 'title', label: 'Title', render: (r) => <span className="font-semibold">{r.title}</span> },
    { key: 'type', label: 'Type' },
    { key: 'category', label: 'Category' },
    { key: 'author', label: 'Author' },
    { key: 'updated', label: 'Updated' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex gap-1">
        {r.status === 'Draft' && <ActionButton label="Publish" variant="success" onClick={() => handleStatus(r.id, 'Published')} />}
        {r.status === 'Published' && <ActionButton label="Unpublish" variant="danger" onClick={() => handleStatus(r.id, 'Draft')} />}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Content Management" subtitle="Learning resources, career content, training, workshops, and announcements" icon={FileText} />
      <DataTable columns={columns} rows={content} />
    </div>
  );
}
