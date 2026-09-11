import React from 'react';

const CHART_COLORS = ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#3B82F6'];

/** Circular overall score */
export function ScoreRing({ score, size = 140, label = 'Overall' }) {
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, score)) / 100) * c;
  return (
    <div className="relative inline-flex flex-col items-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="10" className="text-slate-200 dark:text-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#scoreGradSa)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
        <defs>
          <linearGradient id="scoreGradSa" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black text-heading">{score}</span>
        <span className="text-[10px] text-subtext uppercase tracking-wider">{label}</span>
      </div>
    </div>
  );
}

/** Triangle radar for mcq / coding / interview */
export function PerformanceRadar({ scores, labels = ['Knowledge', 'Coding', 'Interview'] }) {
  const keys = ['mcq', 'coding', 'interview'];
  const values = keys.map((k, i) => scores[k] ?? scores[labels[i]?.toLowerCase()] ?? 0);
  const cx = 120;
  const cy = 110;
  const maxR = 72;
  const angles = [-Math.PI / 2, -Math.PI / 2 + (2 * Math.PI) / 3, -Math.PI / 2 + (4 * Math.PI) / 3];

  const point = (i, pct) => {
    const r = (pct / 100) * maxR;
    return [cx + r * Math.cos(angles[i]), cy + r * Math.sin(angles[i])];
  };

  const gridLevels = [25, 50, 75, 100];
  const dataPoints = values.map((v, i) => point(i, v));
  const poly = dataPoints.map((p) => p.join(',')).join(' ');

  return (
    <svg viewBox="0 0 240 200" className="w-full max-w-xs mx-auto">
      {gridLevels.map((lvl) => {
        const pts = angles.map((_, i) => point(i, lvl).join(',')).join(' ');
        return (
          <polygon key={lvl} points={pts} fill="none" stroke="currentColor" className="text-slate-300 dark:text-white/10" strokeWidth="1" />
        );
      })}
      {angles.map((a, i) => (
        <line key={i} x1={cx} y1={cy} x2={cx + maxR * Math.cos(a)} y2={cy + maxR * Math.sin(a)} stroke="currentColor" className="text-slate-300 dark:text-white/10" />
      ))}
      <polygon points={poly} fill="rgba(139,92,246,0.35)" stroke="#8B5CF6" strokeWidth="2" />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="4" fill={CHART_COLORS[i]} />
      ))}
      {labels.map((lbl, i) => {
        const [lx, ly] = point(i, 118);
        return (
          <text key={lbl} x={lx} y={ly} textAnchor="middle" className="fill-current text-[10px] font-bold text-subtext">
            {lbl} {values[i]}%
          </text>
        );
      })}
    </svg>
  );
}

export function HorizontalBarChart({ items, maxValue = 100, threshold = 65 }) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={item.label} className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-heading truncate pr-2">{item.label}</span>
            <span className="text-subtext flex-shrink-0">{item.value}%</span>
          </div>
          <div className="relative h-3 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            {threshold > 0 && (
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-10"
                style={{ left: `${threshold}%` }}
                title={`Target ${threshold}%`}
              />
            )}
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min(100, (item.value / maxValue) * 100)}%`,
                background: `linear-gradient(90deg, ${CHART_COLORS[i % CHART_COLORS.length]}, ${CHART_COLORS[(i + 1) % CHART_COLORS.length]})`,
              }}
            />
          </div>
          {item.sub && <p className="text-[10px] text-subtext">{item.sub}</p>}
        </div>
      ))}
      {threshold > 0 && (
        <p className="text-[10px] text-amber-500/90 flex items-center gap-1">
          <span className="inline-block w-2 h-2 bg-amber-400 rounded-sm" /> Screening bar ~{threshold}%
        </p>
      )}
    </div>
  );
}

/** Gap chart: current vs target for improvement areas */
export function ImprovementGapChart({ areas }) {
  const parsed = areas.map((a) => {
    const cur = parseInt(String(a.current_level).replace(/[^\d]/g, ''), 10) || 40;
    const tgt = parseInt(String(a.target_level).replace(/[^\d]/g, ''), 10) || 70;
    return { name: a.area, current: Math.min(100, cur), target: Math.min(100, tgt) };
  });

  return (
    <div className="space-y-4">
      {parsed.map((row) => (
        <div key={row.name} className="space-y-1.5">
          <p className="text-xs font-bold text-heading truncate">{row.name}</p>
          <div className="relative h-8 rounded-lg bg-slate-100 dark:bg-white/5 overflow-hidden">
            <div
              className="absolute inset-y-1 left-1 rounded-md bg-emerald-500/25 border border-emerald-500/40"
              style={{ width: `calc(${row.target}% - 8px)`, maxWidth: 'calc(100% - 8px)' }}
            />
            <div
              className="absolute inset-y-1.5 left-1 rounded bg-gradient-to-r from-purple-600 to-cyan-500 z-[1]"
              style={{ width: `calc(${row.current}% - 8px)`, maxWidth: 'calc(100% - 8px)' }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-bold z-[2]">
              <span className="text-white drop-shadow">Now {row.current}%</span>
              <span className="text-emerald-300">Goal {row.target}%</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Dual metric bars per company: assessment vs readiness */
export function CompanyMatchChart({ companies, assessmentOverall }) {
  if (!companies?.length) {
    return (
      <p className="text-sm text-subtext text-center py-8 rounded-2xl bg-slate-100/50 dark:bg-white/5">
        Improve your scores below to unlock company matches on the chart.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {companies.slice(0, 6).map((job) => {
        const readiness = job.readiness_score ?? job.match_score ?? 0;
        const assessment = job.assessment_overall ?? assessmentOverall ?? 0;
        return (
          <div key={job.job_id} className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/50 dark:border-white/10">
            <p className="text-xs font-bold text-heading mb-2 truncate">
              {job.company} — {job.title}
            </p>
            <div className="space-y-2">
              <BarRow label="Your assessment" value={assessment} color="#8B5CF6" />
              <BarRow label="Role readiness" value={readiness} color="#06B6D4" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function BarRow({ label, value, color }) {
  return (
    <div className="flex items-center gap-2 text-[10px]">
      <span className="w-24 text-subtext flex-shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="w-8 text-right font-bold text-heading">{value}%</span>
    </div>
  );
}
