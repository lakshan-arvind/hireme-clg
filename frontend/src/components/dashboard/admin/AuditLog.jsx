import React, { useState } from 'react';
import { ScrollText } from 'lucide-react';
import { getAuditLog } from '../../../services/adminService';
import { AuditActions } from '../../../services/auditService';
import { PageHeader, SearchInput, FilterSelect, DataTable, StatusBadge } from './AdminUI';

const ACTION_TYPES = ['All', ...Object.values(AuditActions)];

export default function AuditLog() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const logs = getAuditLog();

  const filtered = logs.filter((l) => {
    const matchQuery = !query || l.user.toLowerCase().includes(query.toLowerCase()) || l.action.toLowerCase().includes(query.toLowerCase()) || l.entity.toLowerCase().includes(query.toLowerCase());
    const matchStatus = statusFilter === 'All' || l.status === statusFilter;
    const matchAction = actionFilter === 'All' || l.action === actionFilter;
    return matchQuery && matchStatus && matchAction;
  });

  const columns = [
    { key: 'user', label: 'User', render: (r) => <span className="font-semibold">{r.user}</span> },
    { key: 'role', label: 'Role', render: (r) => r.role || '—' },
    { key: 'action', label: 'Action' },
    { key: 'entity', label: 'Entity' },
    { key: 'timestamp', label: 'Timestamp' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Audit Log" subtitle={`${filtered.length} audit entries`} icon={ScrollText} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search by user, action, entity…" />
        <FilterSelect label="Action" value={actionFilter} onChange={setActionFilter} options={ACTION_TYPES} />
        <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={['All', 'Success', 'Failed']} />
      </div>
      <DataTable columns={columns} rows={filtered} />
    </div>
  );
}
