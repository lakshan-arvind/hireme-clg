import React, { useState } from 'react';
import { Briefcase } from 'lucide-react';
import { getOpportunities, moderateOpportunity } from '../../../services/adminService';
import { PageHeader, FilterSelect, DataTable, StatusBadge, ActionButton } from './AdminUI';

export default function OpportunityModeration() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [opportunities, setOpportunities] = useState(getOpportunities);

  const filtered = statusFilter === 'All' ? opportunities : opportunities.filter((o) => o.status === statusFilter);

  const handleModerate = (id, status) => {
    moderateOpportunity(id, status);
    setOpportunities(getOpportunities());
  };

  const columns = [
    { key: 'title', label: 'Opportunity', render: (r) => <span className="font-semibold">{r.title}</span> },
    { key: 'organization', label: 'Organization' },
    { key: 'type', label: 'Type' },
    { key: 'classification', label: 'Classification', render: (r) => r.classification || '—' },
    { key: 'location', label: 'Location' },
    { key: 'submittedBy', label: 'Submitted By' },
    { key: 'submittedDate', label: 'Date' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex flex-wrap gap-1">
        {r.status === 'Pending' && (
          <>
            <ActionButton label="Approve" variant="success" onClick={() => handleModerate(r.id, 'Approved')} />
            <ActionButton label="Reject" variant="danger" onClick={() => handleModerate(r.id, 'Rejected')} />
          </>
        )}
        {r.status === 'Approved' && <ActionButton label="Suspend" variant="danger" onClick={() => handleModerate(r.id, 'Suspended')} />}
        {(r.status === 'Rejected' || r.status === 'Suspended') && <ActionButton label="Approve" variant="success" onClick={() => handleModerate(r.id, 'Approved')} />}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Opportunity Moderation" subtitle={`${filtered.length} opportunities`} icon={Briefcase} />
      <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={['All', 'Pending', 'Approved', 'Rejected', 'Suspended']} />
      <DataTable columns={columns} rows={filtered} />
    </div>
  );
}
