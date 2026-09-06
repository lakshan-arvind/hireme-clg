import React, { useState, useMemo } from 'react';
import { Users } from 'lucide-react';
import { searchUsers, updateUserStatus } from '../../../services/adminService';
import { PageHeader, SearchInput, FilterSelect, DataTable, StatusBadge, ActionButton, Modal } from './AdminUI';

const ROLE_LABELS = { student: 'Student', company: 'Industry', academician: 'Academician', institution: 'Institution', admin: 'Platform Admin' };

export default function UserManagement() {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const users = useMemo(() => searchUsers(query, { role: roleFilter, status: statusFilter }), [query, roleFilter, statusFilter, refresh]);

  const handleStatusChange = (userId, status) => {
    const result = updateUserStatus(userId, status);
    if (result.success) {
      setRefresh((r) => r + 1);
      if (selected?.id === userId) setSelected({ ...selected, status });
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (r) => ROLE_LABELS[r.role] || r.role },
    { key: 'association', label: 'Association' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex gap-1">
        <ActionButton label="View" variant="secondary" onClick={(e) => { e.stopPropagation(); setSelected(r); }} />
        {r.role !== 'admin' && r.status === 'Active' && <ActionButton label="Deactivate" variant="danger" onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'Inactive'); }} />}
        {r.role !== 'admin' && r.status !== 'Active' && <ActionButton label="Activate" variant="success" onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'Active'); }} />}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" subtitle={`${users.length} users`} icon={Users} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search by name, email, association…" />
        <FilterSelect label="Role" value={roleFilter} onChange={setRoleFilter} options={['All', 'student', 'company', 'academician', 'institution', 'admin']} />
        <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={['All', 'Active', 'Inactive', 'Suspended', 'Pending']} />
      </div>

      {users.length === 0 ? (
        <p className="text-center py-12 text-slate-500 text-sm">No users match your filters.</p>
      ) : (
        <DataTable columns={columns} rows={users} onRowClick={setSelected} />
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="User Details">
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><p className="text-xs text-slate-500">Name</p><p className="font-semibold">{selected.name}</p></div>
              <div><p className="text-xs text-slate-500">Email</p><p className="font-semibold">{selected.email}</p></div>
              <div><p className="text-xs text-slate-500">Role</p><p className="font-semibold">{ROLE_LABELS[selected.role]}</p></div>
              <div><p className="text-xs text-slate-500">Status</p><StatusBadge status={selected.status} /></div>
              <div><p className="text-xs text-slate-500">Association</p><p className="font-semibold">{selected.association}</p></div>
              <div><p className="text-xs text-slate-500">Last Active</p><p className="font-semibold">{selected.lastActive}</p></div>
              <div><p className="text-xs text-slate-500">Joined</p><p className="font-semibold">{selected.joined}</p></div>
            </div>
            {selected.role !== 'admin' && (
              <div className="flex gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                {selected.status !== 'Active' && <ActionButton label="Activate" variant="success" onClick={() => handleStatusChange(selected.id, 'Active')} />}
                {selected.status === 'Active' && <ActionButton label="Deactivate" variant="danger" onClick={() => handleStatusChange(selected.id, 'Inactive')} />}
                {selected.status !== 'Suspended' && <ActionButton label="Suspend" variant="danger" onClick={() => handleStatusChange(selected.id, 'Suspended')} />}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
