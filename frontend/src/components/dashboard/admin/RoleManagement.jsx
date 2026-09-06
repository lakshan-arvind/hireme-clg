import React from 'react';
import { Shield, Lock } from 'lucide-react';
import { getRoles } from '../../../services/adminService';
import { PageHeader, StatusBadge } from './AdminUI';

export default function RoleManagement() {
  const roles = getRoles();

  return (
    <div className="space-y-6">
      <PageHeader title="Roles & Permissions" subtitle="Supported platform roles and RBAC enforcement" icon={Shield} />

      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
        <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-amber-700 dark:text-amber-400">Role Escalation Protection</p>
          <p className="text-xs text-amber-600/80 mt-0.5">Only Platform Administrators can access admin routes. Non-admin roles are redirected to their own dashboard. Admin accounts cannot be deactivated via user management.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((role) => (
          <div key={role.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-black text-slate-900 dark:text-white">{role.label}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Role ID: <code className="text-rose-500">{role.id}</code></p>
              </div>
              {role.canEscalate ? (
                <StatusBadge status="Active" />
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">Standard</span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">{role.description}</p>
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400 mb-1.5">Permissions</p>
              <div className="flex flex-wrap gap-1">
                {role.permissions.map((p) => (
                  <span key={p} className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 font-semibold">{p.replace(/_/g, ' ')}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
