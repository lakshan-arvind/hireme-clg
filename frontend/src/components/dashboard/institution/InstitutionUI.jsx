import React from 'react';
import { AlertCircle, Inbox, Loader2, Search } from 'lucide-react';

export function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <div>
        <h1 className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          {Icon && <Icon className="w-6 h-6 lg:w-7 lg:h-7 text-cyan-500" />}
          {title}
        </h1>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function KpiCard({ label, value, icon: Icon, color = 'from-cyan-500 to-teal-600', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-cyan-500/40 transition-all ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${color} text-white shadow-md`}>
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>
      <p className="text-2xl font-black text-slate-900 dark:text-white">{value}</p>
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
    </div>
  );
}

export function StatusBadge({ status, size = 'sm' }) {
  const colors = {
    Ready: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    'Nearly Ready': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    'Needs Improvement': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    'Not Ready': 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    Active: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    Completed: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    Applied: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    Selected: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    Placed: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30',
    'In Pipeline': 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
    'Not Applied': 'bg-slate-500/10 text-slate-500 border-slate-500/20',
    Critical: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    High: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
    Medium: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    Low: 'bg-slate-500/10 text-slate-600 border-slate-500/20',
    Upcoming: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20',
    'In Progress': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  };
  const sizeClass = size === 'xs' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center rounded-full font-bold border ${sizeClass} ${colors[status] || 'bg-slate-500/10 text-slate-600 border-slate-500/20'}`}>
      {status}
    </span>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
      />
    </div>
  );
}

export function FilterSelect({ label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-[10px] font-bold uppercase text-slate-400">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}

export function EmptyState({ title = 'No data found', message = 'Try adjusting your filters or search query.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
        <Inbox className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">{message}</p>
    </div>
  );
}

export function LoadingState({ message = 'Loading data…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2 className="w-8 h-8 text-cyan-500 animate-spin mb-3" />
      <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <AlertCircle className="w-10 h-10 text-rose-500 mb-3" />
      <p className="text-sm text-slate-600 dark:text-slate-400">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-4 px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold hover:bg-cyan-500 transition-colors">
          Retry
        </button>
      )}
    </div>
  );
}

export function BarChartPanel({ title, subtitle, data, valueKey = 'count', labelKey = 'label', maxValue }) {
  const max = maxValue || Math.max(...data.map((d) => d[valueKey]), 1);
  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      <div className="space-y-3">
        {data.map((item, idx) => {
          const pct = Math.round((item[valueKey] / max) * 100);
          return (
            <div key={idx} className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-800 dark:text-slate-200">{item[labelKey]}</span>
                <span className="text-cyan-600 dark:text-cyan-400">{item[valueKey]}{item.suffix || ''}</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-600 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProgressBar({ value, label }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-semibold">
        <span className="text-slate-600 dark:text-slate-400">{label}</span>
        <span className="text-cyan-600">{value}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-500" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function ExportButton({ onExport, label = 'Export Report' }) {
  return (
    <button
      onClick={onExport}
      className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-600/20"
    >
      {label}
    </button>
  );
}

export function demoDownload(filename, content) {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function useSimulatedLoad(delay = 400) {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  React.useEffect(() => {
    setLoading(true);
    setError(false);
    const t = setTimeout(() => setLoading(false), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return { loading, error, setError };
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-4">
      <button
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 disabled:opacity-40"
      >
        Prev
      </button>
      <span className="text-xs text-slate-500">Page {page} of {totalPages}</span>
      <button
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}
