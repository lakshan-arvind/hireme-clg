import React, { useState } from 'react';
import { Landmark } from 'lucide-react';
import { getInstitutions, updateInstitutionStatus } from '../../../services/adminService';
import { PageHeader, DataTable, StatusBadge, ActionButton } from './AdminUI';

export default function InstitutionManagement() {
  const [institutions, setInstitutions] = useState(getInstitutions);

  const handleUpdate = (id, field, value) => {
    const result = updateInstitutionStatus(id, field, value);
    if (result.success) setInstitutions(getInstitutions());
  };

  const columns = [
    { key: 'name', label: 'Institution', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'type', label: 'Type' },
    { key: 'location', label: 'Location' },
    { key: 'studentCount', label: 'Students' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'verificationStatus', label: 'Verification', render: (r) => <StatusBadge status={r.verificationStatus} /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex flex-wrap gap-1">
        {r.verificationStatus !== 'Verified' && <ActionButton label="Verify" variant="success" onClick={() => handleUpdate(r.id, 'verificationStatus', 'Verified')} />}
        {r.status !== 'Active' && <ActionButton label="Activate" variant="success" onClick={() => handleUpdate(r.id, 'status', 'Active')} />}
        {r.status === 'Active' && <ActionButton label="Deactivate" variant="danger" onClick={() => handleUpdate(r.id, 'status', 'Inactive')} />}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Institution Management" subtitle={`${institutions.length} institutions registered`} icon={Landmark} />
      <DataTable columns={columns} rows={institutions} />
    </div>
  );
}
