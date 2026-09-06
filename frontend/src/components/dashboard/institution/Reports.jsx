import React, { useState } from 'react';
import { FileText, Download, CheckCircle2 } from 'lucide-react';
import { REPORT_TYPES, generateReportExport } from '../../../data/institutionMockData';
import { PageHeader, ExportButton, demoDownload, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function Reports() {
  const { loading } = useSimulatedLoad();
  const [exported, setExported] = useState(null);

  const handleExport = (reportId) => {
    const result = generateReportExport(reportId);
    if (result) {
      demoDownload(result.filename, result.content);
      setExported(reportId);
      setTimeout(() => setExported(null), 3000);
    }
  };

  if (loading) return <LoadingState message="Loading report catalog…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Institutional Reports"
        subtitle="Generate and download placement, skill, and analytics reports"
        icon={FileText}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REPORT_TYPES.map((report) => (
          <div key={report.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-cyan-500" />
                <h3 className="font-bold text-slate-900 dark:text-white">{report.name}</h3>
              </div>
              <p className="text-xs text-slate-500">{report.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <ExportButton onExport={() => handleExport(report.id)} label="Download" />
              {exported === report.id && (
                <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4" /> Downloaded
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400">
        <Download className="w-4 h-4 inline mr-1" />
        Demo export generates a text file summary. Connect to backend API for full PDF/Excel report generation.
      </div>
    </div>
  );
}
