import React from 'react';
import { AlertCircle, Inbox, Loader2, Search } from 'lucide-react';

export function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <div>
        <h1 className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          {Icon && <Icon className="w-6 h-6 lg:w-7 lg:h-7 text-rose-500" />}
          {title}
        </h1>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function KpiCard({ label, value, icon: Icon, color = 'from-rose-500 to-orange-600', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-rose-500/40 transition-all ${onClick ? 'cursor-pointer' : ''}`}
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
    Active: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    Inactive: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
    Suspended: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    Pending: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    Approved: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    Rejected: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    Verified: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    'Pending Review': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    'Under Review': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    Published: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    Draft: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
    Success: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    Failed: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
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
        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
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
        className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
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
      <p className="font-bold text-slate-700 dark:text-slate-300">{title}</p>
      <p className="text-xs text-slate-500 mt-1">{message}</p>
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2 className="w-8 h-8 text-rose-500 animate-spin mb-3" />
      <p className="text-sm text-slate-500">Loading…</p>
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <AlertCircle className="w-10 h-10 text-rose-500 mb-3" />
      <p className="font-bold text-slate-700 dark:text-slate-300">{message}</p>
    </div>
  );
}

export function BarChartPanel({ title, data, color = 'bg-rose-500' }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">{title}</h3>
      <div className="space-y-3">
        {data.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-400 font-medium">{item.label}</span>
              <span className="font-bold text-slate-900 dark:text-white">{item.value}{typeof item.value === 'number' && item.value <= 100 ? '%' : ''}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${(item.value / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DataTable({ columns, rows, onRowClick }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50">
              {columns.map((col) => (
                <th key={col.key} className="text-left px-4 py-3 text-[10px] font-bold uppercase text-slate-500 tracking-wider">{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.id || i}
                onClick={() => onRowClick?.(row)}
                className={`border-t border-slate-100 dark:border-slate-800 ${onRowClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50' : ''}`}
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {rows.map((row, i) => (
          <div
            key={row.id || i}
            onClick={() => onRowClick?.(row)}
            className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${onRowClick ? 'cursor-pointer' : ''}`}
          >
            {columns.map((col) => (
              <div key={col.key} className="flex justify-between items-start py-1 text-xs">
                <span className="text-slate-500 font-medium">{col.label}</span>
                <span className="text-slate-900 dark:text-white font-semibold text-right ml-4">
                  {col.render ? col.render(row) : row[col.key]}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

export function ActionButton({ label, onClick, variant = 'primary', disabled }) {
  const styles = {
    primary: 'bg-rose-600 text-white hover:bg-rose-700',
    secondary: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700',
    danger: 'bg-rose-500/10 text-rose-600 border border-rose-500/20 hover:bg-rose-500/20',
    success: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500/20',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50 ${styles[variant]}`}
    >
      {label}
    </button>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-black text-slate-900 dark:text-white">{title}</h2>
        {children}
      </div>
    </div>
  );
}
