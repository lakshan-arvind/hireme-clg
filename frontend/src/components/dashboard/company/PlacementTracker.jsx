import React, { useState } from 'react';
import { Award, Trophy, Loader2 } from 'lucide-react';
import { PageHeader, LoadingState, EmptyState, ErrorNote, StageBadge, ScorePill, Avatar } from './HiringUI';

/** Selected candidates and confirmed placements. Confirming a placement notifies the student. */
export default function PlacementTracker({ hiring, setSelectedCandidate }) {
  const { candidates, loading, error, refresh, moveStage } = hiring;
  const [busy, setBusy] = useState('');
  const [actionError, setActionError] = useState('');

  const selected = candidates.filter((c) => c.stage === 'Selected');
  const placed = candidates.filter((c) => c.stage === 'Placed');
  const decided = candidates.filter((c) => ['Selected', 'Placed', 'Rejected', 'Not Shortlisted'].includes(c.stage)).length;
  const offerRate = decided ? Math.round(((selected.length + placed.length) / decided) * 100) : null;

  const confirm = async (c) => {
    setBusy(c.id);
    setActionError('');
    try {
      await moveStage(c.id, 'Placed', 'Offer accepted · placement confirmed');
    } catch (err) {
      setActionError(err.message || 'Could not confirm the placement');
    } finally {
      setBusy('');
    }
  };

  if (loading) return <LoadingState label="Loading placements…" />;

  const Row = ({ c, action }) => (
    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Avatar name={c.name} />
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{c.name}</p>
          <p className="text-[11px] text-slate-500 truncate">{[c.appliedRole, c.college].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <ScorePill candidate={c} />
        <StageBadge stage={c.stage} />
        {action}
        <button type="button" onClick={() => setSelectedCandidate(c)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
          Details
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader icon={Award} title="Placements & Offers" subtitle="Candidates you selected and placements you confirmed." onRefresh={refresh} />
      <ErrorNote error={error || actionError} onRetry={error ? refresh : undefined} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          ['Offers made', selected.length + placed.length],
          ['Placements confirmed', placed.length],
          ['Offer rate', offerRate == null ? '—' : `${offerRate}%`],
        ].map(([label, value]) => (
          <div key={label} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Selected · awaiting confirmation ({selected.length})</h2>
        {selected.length === 0 ? (
          <EmptyState icon={Award} title="No pending offers">Candidates you mark as Selected after an interview appear here.</EmptyState>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {selected.map((c) => (
              <Row
                key={c.id}
                c={c}
                action={(
                  <button type="button" disabled={busy === c.id} onClick={() => confirm(c)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-[11px] font-bold flex items-center gap-1">
                    {busy === c.id && <Loader2 className="w-3 h-3 animate-spin" />} Confirm placement
                  </button>
                )}
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Placed ({placed.length})</h2>
        {placed.length === 0 ? (
          <EmptyState icon={Trophy} title="No placements yet" />
        ) : (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {placed.map((c) => <Row key={c.id} c={c} />)}
          </div>
        )}
      </section>
    </div>
  );
}
