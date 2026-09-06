import React, { useState } from 'react';
import { Building2 } from 'lucide-react';
import { getIndustries, updateIndustryStatus } from '../../../services/adminService';
import { POSTED_OPPORTUNITIES } from '../../../data/companyMockData';
import { PageHeader, DataTable, StatusBadge, ActionButton } from './AdminUI';

export default function IndustryManagement() {
  const [industries, setIndustries] = useState(getIndustries);
  const [selectedOrg, setSelectedOrg] = useState(null);

  const handleUpdate = (id, field, value) => {
    const result = updateIndustryStatus(id, field, value);
    if (result.success) setIndustries(getIndustries());
  };

  const columns = [
    { key: 'organization', label: 'Organization', render: (r) => <span className="font-semibold">{r.organization}</span> },
    { key: 'industry', label: 'Industry' },
    { key: 'location', label: 'Location' },
    { key: 'opportunities', label: 'Opportunities' },
    { key: 'participation', label: 'Participation' },
    { key: 'verificationStatus', label: 'Verification', render: (r) => <StatusBadge status={r.verificationStatus} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex flex-wrap gap-1">
        <ActionButton label="Skills" variant="secondary" onClick={() => setSelectedOrg(r)} />
        {r.verificationStatus !== 'Verified' && <ActionButton label="Verify" variant="success" onClick={() => handleUpdate(r.id, 'verificationStatus', 'Verified')} />}
        {r.status === 'Pending' && <ActionButton label="Approve" variant="success" onClick={() => handleUpdate(r.id, 'status', 'Active')} />}
        {r.status === 'Active' && <ActionButton label="Suspend" variant="danger" onClick={() => handleUpdate(r.id, 'status', 'Inactive')} />}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Industry Management" subtitle={`${industries.length} organizations — view structured skill requirements`} icon={Building2} />
      <DataTable columns={columns} rows={industries} />

      {selectedOrg && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white">Skill Requirements — {selectedOrg.organization}</h3>
            <button onClick={() => setSelectedOrg(null)} className="text-xs text-slate-500 hover:underline">Close</button>
          </div>
          {POSTED_OPPORTUNITIES.slice(0, 2).map((opp) => (
            <div key={opp.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs space-y-1">
              <p className="font-bold">{opp.title} — {opp.classification}</p>
              <p className="text-slate-500">Experience: {opp.experience} • Eligibility: {opp.eligibility}</p>
              {opp.skillRequirements && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {opp.skillRequirements.mandatorySkills?.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 font-semibold">{s} (required)</span>
                  ))}
                  {opp.skillRequirements.preferredSkills?.slice(0, 3).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600">{s}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
          <p className="text-[10px] text-slate-400">Structured requirements consumed by student AI matching engine.</p>
        </div>
      )}
    </div>
  );
}
