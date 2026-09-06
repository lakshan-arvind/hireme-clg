import React, { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { getVerifications, processVerification } from '../../../services/adminService';
import { PageHeader, FilterSelect, DataTable, StatusBadge, ActionButton } from './AdminUI';

export default function VerificationManagement() {
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [verifications, setVerifications] = useState(getVerifications);

  const filtered = statusFilter === 'All' ? verifications : verifications.filter((v) => v.status === statusFilter || (statusFilter === 'Pending' && (v.status === 'Pending' || v.status === 'Under Review')));

  const handleDecision = (id, decision) => {
    processVerification(id, decision);
    setVerifications(getVerifications());
  };

  const columns = [
    { key: 'type', label: 'Type' },
    { key: 'entity', label: 'Entity', render: (r) => <span className="font-semibold">{r.entity}</span> },
    { key: 'submittedBy', label: 'Submitted By' },
    { key: 'submittedDate', label: 'Date' },
    { key: 'documents', label: 'Documents', render: (r) => r.documents.join(', ') },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      (r.status === 'Pending' || r.status === 'Under Review') ? (
        <div className="flex flex-wrap gap-1">
          <ActionButton label="Approve" variant="success" onClick={() => handleDecision(r.id, 'approve')} />
          <ActionButton label="Reject" variant="danger" onClick={() => handleDecision(r.id, 'reject')} />
          <ActionButton label="Review" variant="secondary" onClick={() => handleDecision(r.id, 'review')} />
        </div>
      ) : <span className="text-xs text-slate-400">{r.status}</span>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Verification Management" subtitle={`${filtered.length} verification requests`} icon={BadgeCheck} />
      <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={['All', 'Pending', 'Under Review', 'Approved', 'Rejected']} />
      <DataTable columns={columns} rows={filtered} />
    </div>
  );
}
