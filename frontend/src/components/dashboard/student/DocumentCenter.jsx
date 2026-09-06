import React, { useState, useMemo } from 'react';
import {
  FileLock, Search, Eye, Download, Share2, Trash2, Filter,
  FileText, Award, Briefcase, GraduationCap, ShieldCheck, X, AlertTriangle, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import {
  getAllStudentDocuments, getDocuments, canAccessDocument,
  deleteDocument, shareDocument, demoDownloadFile, logDocumentAccess
} from '../../../services/portfolioService';
import { STUDENT } from '../../../data/studentMockData';

const DOC_ICONS = {
  Resume: FileText,
  Certificate: Award,
  'Internship Document': Briefcase,
  'Academic Document': GraduationCap,
  'Project Report': FileText,
  'Training Certificate': Award,
  'Verification Document': ShieldCheck,
  'Apprenticeship Document': Briefcase,
};

export default function DocumentCenter() {
  const { user } = useAuth();
  const viewerRole = user?.role || 'student';
  const viewerId = user?.id || STUDENT.id;

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [visibilityFilter, setVisibilityFilter] = useState('All');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [shareDoc, setShareDoc] = useState(null);
  const [toast, setToast] = useState('');
  const [docs, setDocs] = useState(() => getAllStudentDocuments(STUDENT.id));

  const accessibleDocs = useMemo(() => {
    return docs.filter((doc) => canAccessDocument(doc, viewerRole, viewerId));
  }, [docs, viewerRole, viewerId]);

  const filtered = useMemo(() => {
    return accessibleDocs.filter((doc) => {
      const q = search.toLowerCase();
      const matchSearch = !q || doc.name.toLowerCase().includes(q) || doc.type.toLowerCase().includes(q);
      const matchType = typeFilter === 'All' || doc.type === typeFilter;
      const matchVis = visibilityFilter === 'All' || doc.visibility === visibilityFilter;
      return matchSearch && matchType && matchVis;
    });
  }, [accessibleDocs, search, typeFilter, visibilityFilter]);

  const docTypes = ['All', ...new Set(docs.map((d) => d.type))];

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleDownload = (doc) => {
    const access = logDocumentAccess(doc, viewerRole, viewerId, user?.name || user?.email);
    if (!access.success) {
      showToast('Access denied');
      return;
    }
    const content = [
      `HireMe Secure Document`,
      `Name: ${doc.name}`,
      `Type: ${doc.type}`,
      `Date: ${doc.date}`,
      `Verification: ${doc.verificationStatus}`,
      `Visibility: ${doc.visibility}`,
      '',
      'This is a demo download. Connect backend for actual file retrieval.',
    ].join('\n');
    demoDownloadFile(doc.fileName.replace('.pdf', '.txt'), content);
    showToast(`Downloaded ${doc.name}`);
  };

  const handleDelete = (doc) => {
    const result = deleteDocument(doc.id);
    if (result.success) {
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      showToast(result.message);
    }
    setDeleteConfirm(null);
  };

  const handleShare = (doc, roles) => {
    const result = shareDocument(doc.id, roles);
    if (result.success) {
      setDocs((prev) => prev.map((d) => d.id === doc.id ? { ...d, visibility: 'shared', sharedWith: roles } : d));
      showToast(result.message);
    }
    setShareDoc(null);
  };

  const isOwner = viewerRole === 'student';

  return (
    <div className="space-y-6 animate-fadeIn">
      {toast && (
        <div className="fixed top-20 right-4 z-50 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
            <FileLock className="w-6 h-6 text-indigo-500" />
            Secure Document Center
          </h2>
          <p className="text-sm text-subtext mt-1">
            Manage resumes, certificates, academic records, and verification documents with role-aware access control.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-bold text-indigo-500">
          <ShieldCheck className="w-3.5 h-3.5" />
          {isOwner ? 'Full Access (Owner)' : `${viewerRole} — Restricted View`}
        </div>
      </div>

      {/* Access Info */}
      {!isOwner && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-4 h-4 inline mr-1" />
          You are viewing documents shared with your role ({viewerRole}). Private documents are not visible.
        </div>
      )}

      {/* Filters */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-subtext" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-heading focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border text-xs font-semibold text-heading">
            {docTypes.map((t) => <option key={t} value={t}>{t === 'All' ? 'All Types' : t}</option>)}
          </select>
          <select value={visibilityFilter} onChange={(e) => setVisibilityFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border text-xs font-semibold text-heading">
            {['All', 'private', 'shared', 'institution'].map((v) => (
              <option key={v} value={v}>{v === 'All' ? 'All Visibility' : v.charAt(0).toUpperCase() + v.slice(1)}</option>
            ))}
          </select>
        </div>
        <p className="text-xs text-subtext">{filtered.length} document{filtered.length !== 1 ? 's' : ''} accessible</p>
      </div>

      {/* Document List — Desktop Table */}
      <div className="hidden lg:block glass-card rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-left">
              {['Document', 'Type', 'Date', 'Verification', 'Visibility', 'Actions'].map((h) => (
                <th key={h} className="py-3 px-4 font-bold text-subtext uppercase text-[10px]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="py-12 text-center text-subtext">No documents match your filters or access level.</td></tr>
            ) : filtered.map((doc) => {
              const Icon = DOC_ICONS[doc.type] || FileText;
              return (
                <tr key={doc.id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div>
                        <p className="font-bold text-heading">{doc.name}</p>
                        <p className="text-[10px] text-subtext">{doc.size}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-subtext">{doc.type}</td>
                  <td className="py-3 px-4 text-subtext">{doc.date}</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold">{doc.verificationStatus}</span></td>
                  <td className="py-3 px-4 capitalize text-subtext">{doc.visibility}{doc.sharedWith?.length > 0 && ` (${doc.sharedWith.join(', ')})`}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <button onClick={() => { logDocumentAccess(doc, viewerRole, viewerId, user?.name || user?.email); setPreviewDoc(doc); }} title="Preview" className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-subtext hover:text-heading"><Eye className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDownload(doc)} title="Download" className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-subtext hover:text-heading"><Download className="w-3.5 h-3.5" /></button>
                      {isOwner && (
                        <>
                          <button onClick={() => setShareDoc(doc)} title="Share" className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-subtext hover:text-heading"><Share2 className="w-3.5 h-3.5" /></button>
                          <button onClick={() => setDeleteConfirm(doc)} title="Delete" className="p-1.5 rounded-lg hover:bg-rose-500/10 text-subtext hover:text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        {filtered.map((doc) => {
          const Icon = DOC_ICONS[doc.type] || FileText;
          return (
            <div key={doc.id} className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-white/10">
              <div className="flex items-start gap-3">
                <Icon className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-heading truncate">{doc.name}</p>
                  <p className="text-[10px] text-subtext">{doc.type} • {doc.date} • {doc.size}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold">{doc.verificationStatus}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-500/10 text-subtext text-[10px] font-bold capitalize">{doc.visibility}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-slate-200 dark:border-white/10">
                <button onClick={() => { logDocumentAccess(doc, viewerRole, viewerId, user?.name || user?.email); setPreviewDoc(doc); }} className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-bold text-heading flex items-center justify-center gap-1"><Eye className="w-3.5 h-3.5" /> View</button>
                <button onClick={() => handleDownload(doc)} className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1"><Download className="w-3.5 h-3.5" /> Download</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPreviewDoc(null)}>
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1322] space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-heading">{previewDoc.name}</h3>
                <p className="text-xs text-subtext mt-0.5">{previewDoc.type} • {previewDoc.date}</p>
              </div>
              <button onClick={() => setPreviewDoc(null)}><X className="w-5 h-5 text-subtext" /></button>
            </div>
            <div className="p-8 rounded-xl bg-slate-100 dark:bg-white/5 border-2 border-dashed border-slate-300 dark:border-white/10 text-center">
              <FileText className="w-12 h-12 text-subtext/40 mx-auto mb-2" />
              <p className="text-xs text-subtext">Document preview (demo)</p>
              <p className="text-[10px] text-subtext mt-1">{previewDoc.fileName} • {previewDoc.size}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-subtext">Verification:</span> <span className="font-semibold text-emerald-500">{previewDoc.verificationStatus}</span></div>
              <div><span className="text-subtext">Visibility:</span> <span className="font-semibold capitalize">{previewDoc.visibility}</span></div>
            </div>
            <button onClick={() => { handleDownload(previewDoc); setPreviewDoc(null); }} className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /> Download
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-sm w-full p-6 rounded-2xl border border-rose-500/30 bg-white dark:bg-[#0E1322] space-y-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-rose-500" />
              <div>
                <h3 className="font-bold text-heading">Delete Document?</h3>
                <p className="text-xs text-subtext mt-0.5">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-heading font-medium">{deleteConfirm.name}</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl bg-slate-200 dark:bg-white/5 text-xs font-bold">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {shareDoc && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShareDoc(null)}>
          <div className="glass-card max-w-sm w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1322] space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-heading flex items-center gap-2"><Share2 className="w-4 h-4" /> Share Document</h3>
            <p className="text-xs text-subtext">{shareDoc.name}</p>
            <p className="text-xs font-semibold text-heading">Share with:</p>
            <div className="flex flex-wrap gap-2">
              {['company', 'institution', 'academician'].map((role) => (
                <button
                  key={role}
                  onClick={() => handleShare(shareDoc, [role])}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold capitalize"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
