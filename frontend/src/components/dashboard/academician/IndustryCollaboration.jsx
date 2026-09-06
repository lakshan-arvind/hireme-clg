import React, { useState } from 'react';
import {
  Handshake, Building2, Plus, CheckCircle2, Clock, Users, ArrowUpRight,
  Sparkles, Globe, FileText, Send, X, ShieldCheck
} from 'lucide-react';
import { COLLABORATIONS as INITIAL_COLLABORATIONS } from '../../../data/academicianMockData';

export default function IndustryCollaboration() {
  const [collaborations, setCollaborations] = useState(INITIAL_COLLABORATIONS);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'discover'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    partner: '',
    type: 'Joint Research Lab',
    scope: '',
    contactPerson: '',
    duration: '1 Year'
  });

  const availablePartners = [
    {
      id: 'av_1',
      name: 'Google Research India',
      logo: '🌐',
      domain: 'GenAI & Natural Language Processing',
      offering: 'GPU Infrastructure & PhD Research Grants',
      status: 'Open for Collaboration'
    },
    {
      id: 'av_2',
      name: 'Intel Labs India',
      logo: '💻',
      domain: 'Hardware Acceleration & High-Performance Computing',
      offering: 'Intel Xeon & Gaudi Accelerator Testbeds',
      status: 'Open for Collaboration'
    },
    {
      id: 'av_3',
      name: 'NVIDIA AI Technology Center',
      logo: '🟢',
      domain: 'Autonomous Systems & Deep Learning',
      offering: 'NVIDIA DLI Educator Teaching Kits & SDKs',
      status: 'Open for Collaboration'
    }
  ];

  const handleInitiateSubmit = (e) => {
    e.preventDefault();
    if (!formData.partner.trim()) return;

    const newCol = {
      id: `col_${Date.now()}`,
      partner: formData.partner,
      logo: '🏢',
      type: formData.type,
      activeProjects: 1,
      status: 'Request Pending',
      leadFaculty: 'Dr. Rajesh K. Sharma',
      contactPerson: formData.contactPerson || 'Industry Coordinator',
      summary: formData.scope || 'Proposed academia-industry joint collaborative initiative.'
    };

    setCollaborations([newCol, ...collaborations]);
    setRequestSubmitted(true);
    setTimeout(() => {
      setRequestSubmitted(false);
      setIsModalOpen(false);
      setFormData({ partner: '', type: 'Joint Research Lab', scope: '', contactPerson: '', duration: '1 Year' });
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Handshake className="w-7 h-7 text-emerald-500" /> Academia–Industry Collaboration
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Build joint research labs, industry training hubs & enterprise technology partnerships
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'active'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Active Partnerships ({collaborations.length})
            </button>
            <button
              onClick={() => setActiveTab('discover')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'discover'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Available Opportunities ({availablePartners.length})
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Initiate Request
          </button>
        </div>
      </div>

      {/* ACTIVE COLLABORATIONS VIEW */}
      {activeTab === 'active' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {collaborations.map((col) => (
            <div
              key={col.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">{col.logo}</span>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{col.partner}</h3>
                      <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{col.type}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    col.status.includes('Active')
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  }`}>
                    {col.status}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {col.summary}
                </p>

                <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p><strong>Faculty Lead:</strong> {col.leadFaculty}</p>
                  <p><strong>Industry Contact:</strong> {col.contactPerson}</p>
                  <p><strong>Active Joint Projects:</strong> {col.activeProjects}</p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end">
                <button className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
                  Manage Collaboration Workspace <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DISCOVER AVAILABLE PARTNERS VIEW */}
      {activeTab === 'discover' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {availablePartners.map((partner) => (
              <div
                key={partner.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">{partner.logo}</span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{partner.name}</h3>
                      <span className="text-[10px] font-bold text-emerald-500 uppercase">{partner.status}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold block">Focus Area:</span>
                      <p className="font-medium text-slate-800 dark:text-slate-200">{partner.domain}</p>
                    </div>

                    <div>
                      <span className="text-slate-400 font-semibold block">Partner Offering:</span>
                      <p className="font-medium text-emerald-600 dark:text-emerald-400">{partner.offering}</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setFormData({ ...formData, partner: partner.name });
                    setIsModalOpen(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Send Collaboration Request
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Initiate Collaboration Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-5 top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Handshake className="w-5 h-5 text-emerald-500" /> Initiate Collaboration Request
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Propose a new industry research lab, guest lecture series or training partnership
              </p>
            </div>

            {requestSubmitted ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Collaboration Proposal Submitted!</h3>
                <p className="text-xs text-slate-500">The industry coordinator has been notified.</p>
              </div>
            ) : (
              <form onSubmit={handleInitiateSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                    Industry Partner Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Google Research, TCS, Microsoft..."
                    value={formData.partner}
                    onChange={(e) => setFormData({ ...formData, partner: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                    Collaboration Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    <option value="Joint Research Lab">Joint AI / Engineering Research Lab</option>
                    <option value="Cloud & Certification Partner">Cloud & Certification Partnership</option>
                    <option value="Faculty Immersion & Training">Faculty Industrial Immersion</option>
                    <option value="Guest Lecture Series">Executive Guest Lecture Series</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                    Proposed Objectives & Scope
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Outline key objectives, student/faculty benefit, and technical scope..."
                    value={formData.scope}
                    onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                    Industry Contact Person (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Name / Email of partner contact..."
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30"
                  >
                    Submit Proposal
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
