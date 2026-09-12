import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  Building2, Globe, MapPin, Users, Phone, Mail, CheckCircle2, Save,
  Sparkles, Code2, ShieldCheck, Tag, Plus, Trash2
} from 'lucide-react';
import { COMPANY_PROFILE as INITIAL_PROFILE } from '../../../data/companyMockData';

export default function OrganizationProfile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!user) return;
    setProfile((prev) => ({
      ...prev,
      name: user.organization || user.name || prev.name,
      industry: user.industry || prev.industry,
      phone: user.phone || prev.contactInfo?.phone,
      contactInfo: {
        ...prev.contactInfo,
        email: user.email || prev.contactInfo?.email,
        phone: user.phone || prev.contactInfo?.phone,
      },
    }));
  }, [user]);
  const [newDomain, setNewDomain] = useState('');
  const [newTech, setNewTech] = useState('');
  const [newBenefit, setNewBenefit] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError('');
    const result = await updateUser({
      organization: profile.name,
      industry: profile.industry,
      phone: profile.contactInfo?.phone || profile.phone,
      location: profile.headquarters,
    });
    if (!result.success) {
      setSaveError(result.error || 'Could not save profile');
      return;
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const addItem = (key, val, setVal) => {
    if (!val.trim()) return;
    setProfile(prev => ({ ...prev, [key]: [...(prev[key] || []), val.trim()] }));
    setVal('');
  };

  const removeItem = (key, index) => {
    setProfile(prev => ({ ...prev, [key]: prev[key].filter((_, i) => i !== index) }));
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-7 h-7 text-indigo-500" /> Organization Profile Manager
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage your company branding, tech stack, hiring benefits, locations & contact details
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap justify-end">
          {saveError && <span className="text-xs text-rose-600">{saveError}</span>}
          {savedSuccess && (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" /> Profile Updated!
            </span>
          )}
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Core Information */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-500" /> Corporate Details & Identity
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">Company Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">Industry Domain</label>
              <input
                type="text"
                value={profile.industry}
                onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">Careers Website URL</label>
              <input
                type="text"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">Company Headcount / Size</label>
              <input
                type="text"
                value={profile.companySize}
                onChange={(e) => setProfile({ ...profile, companySize: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">Headquarters</label>
              <input
                type="text"
                value={profile.headquarters}
                onChange={(e) => setProfile({ ...profile, headquarters: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">Recruitment Lead</label>
              <input
                type="text"
                value={profile.contactInfo.recruitmentLead}
                onChange={(e) => setProfile({
                  ...profile,
                  contactInfo: { ...profile.contactInfo, recruitmentLead: e.target.value }
                })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">About Organization</label>
              <textarea
                rows={3}
                value={profile.about}
                onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Domains & Technologies */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-500" /> Technical Stack & Core Domains
          </h2>

          {/* Technologies */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Primary Engineering Technologies</label>
            <div className="flex flex-wrap gap-2">
              {profile.technologies.map((tech, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {tech}
                  <button type="button" onClick={() => removeItem('technologies', i)} className="hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <input
                type="text"
                placeholder="Add technology (e.g. PyTorch, Rust, Kubernetes)..."
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => addItem('technologies', newTech, setNewTech)}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Tech
              </button>
            </div>
          </div>

          {/* Benefits */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Employee Benefits & Perks</label>
            <div className="space-y-2">
              {profile.benefits.map((ben, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200">
                  <span className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-500" /> {ben}</span>
                  <button type="button" onClick={() => removeItem('benefits', i)} className="text-slate-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <input
                type="text"
                placeholder="Add employee benefit..."
                value={newBenefit}
                onChange={(e) => setNewBenefit(e.target.value)}
                className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => addItem('benefits', newBenefit, setNewBenefit)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Perk
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
