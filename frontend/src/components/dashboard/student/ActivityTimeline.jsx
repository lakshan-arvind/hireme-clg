import React, { useMemo } from 'react';
import {
  Activity, FileText, Brain, MessageSquare, ClipboardList, BookOpen,
  Code2, Layers, Award, Shield, FolderOpen, User, Clock
} from 'lucide-react';
import { getActivities } from '../../../services/activityService';

const TYPE_CONFIG = {
  profile: { icon: User, color: 'text-indigo-500 bg-indigo-500/10' },
  resume: { icon: FileText, color: 'text-blue-500 bg-blue-500/10' },
  assessment: { icon: Brain, color: 'text-emerald-500 bg-emerald-500/10' },
  interview: { icon: MessageSquare, color: 'text-purple-500 bg-purple-500/10' },
  application: { icon: ClipboardList, color: 'text-cyan-500 bg-cyan-500/10' },
  learning: { icon: BookOpen, color: 'text-amber-500 bg-amber-500/10' },
  project: { icon: Code2, color: 'text-violet-500 bg-violet-500/10' },
  internship: { icon: Layers, color: 'text-teal-500 bg-teal-500/10' },
  certificate: { icon: Award, color: 'text-rose-500 bg-rose-500/10' },
  verification: { icon: Shield, color: 'text-green-500 bg-green-500/10' },
  portfolio: { icon: FolderOpen, color: 'text-pink-500 bg-pink-500/10' },
};

export default function ActivityTimeline() {
  const activities = useMemo(() => getActivities(), []);

  const grouped = useMemo(() => {
    const groups = { Today: [], 'This Week': [], Earlier: [] };
    activities.forEach((a, i) => {
      if (i < 3) groups.Today.push(a);
      else if (i < 8) groups['This Week'].push(a);
      else groups.Earlier.push(a);
    });
    return groups;
  }, [activities]);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
          <Activity className="w-6 h-6 text-blue-500" /> Activity Timeline
        </h2>
        <p className="text-subtext text-sm">Your unified activity feed across HireMe</p>
      </div>

      {Object.entries(grouped).map(([period, items]) => items.length > 0 && (
        <div key={period}>
          <p className="text-xs font-bold text-subtext uppercase tracking-wider mb-3">{period}</p>
          <div className="relative pl-6 space-y-0">
            {items.map((act, idx) => {
              const cfg = TYPE_CONFIG[act.type] || { icon: Activity, color: 'text-slate-500 bg-slate-500/10' };
              const Icon = cfg.icon;
              const isLast = idx === items.length - 1;

              return (
                <div key={act.id} className="relative pb-5 last:pb-0">
                  {!isLast && (
                    <div className="absolute left-[-17px] top-5 w-0.5 h-full bg-slate-200 dark:bg-white/10" />
                  )}
                  <div className="absolute left-[-22px] top-1">
                    <div className={`w-4 h-4 rounded-full ring-4 ring-white dark:ring-[#080C16] ${cfg.color.split(' ')[1]}`} />
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-xl glass-panel border border-slate-200 dark:border-white/8 hover:border-blue-500/20 transition-all">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cfg.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-heading">{act.title}</p>
                        <span className="text-[10px] text-subtext flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3" />{act.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-subtext mt-0.5 leading-relaxed">{act.description}</p>
                      {act.entityType && (
                        <span className="inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-subtext capitalize">
                          {act.entityType}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {activities.length === 0 && (
        <div className="text-center py-16 text-subtext">
          <Activity className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-semibold">No activity yet</p>
          <p className="text-xs mt-1">Your actions across HireMe will appear here</p>
        </div>
      )}
    </div>
  );
}
