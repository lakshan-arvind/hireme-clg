import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Save, Loader2, Globe, MapPin, Users, Phone, Mail, Linkedin } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { PageHeader } from './HiringUI';

const FIELDS = [
  { key: 'organization', label: 'Company name', icon: Building2, required: true },
  { key: 'industry', label: 'Industry', icon: Building2, placeholder: 'e.g. Software, FinTech' },
  { key: 'company_size', label: 'Company size', icon: Users, placeholder: 'e.g. 51-200 employees' },
  { key: 'headquarters', label: 'Headquarters', icon: MapPin, placeholder: 'City, Country' },
  { key: 'website', label: 'Website', icon: Globe, placeholder: 'https://…' },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, placeholder: 'https://linkedin.com/company/…' },
  { key: 'phone', label: 'Contact phone', icon: Phone },
];

function fromUser(user) {
  const u = user || {};
  return {
    organization: u.organization || '',
    industry: u.industry || '',
    company_size: u.company_size || '',
    headquarters: u.headquarters || '',
    website: u.website || '',
    linkedin: u.linkedin || '',
    phone: u.phone || '',
    company_description: u.company_description || '',
  };
}

/** The company's public profile. Students see it on every posting. */
export default function OrganizationProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(() => fromUser(user));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { setForm(fromUser(user)); }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const result = await updateUser(form);
    setSaving(false);
    if (!result.success) {
      setError(result.error || 'Could not save the profile');
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl mx-auto">
      <PageHeader icon={Building2} title="Company Profile" subtitle="Shown to employees on each of your postings.">
        {error && <span className="text-xs text-rose-600">{error}</span>}
        {saved && (
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Saved
          </span>
        )}
        <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-bold">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save changes
        </button>
      </PageHeader>

      <section className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map(({ key, label, icon: Icon, placeholder, required }) => (
            <label key={key} className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1"><Icon className="w-3.5 h-3.5" /> {label}</span>
              <input
                type="text"
                required={required}
                value={form[key]}
                placeholder={placeholder}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              />
            </label>
          ))}
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Account email</span>
            <p className="px-3 py-2.5 text-sm text-slate-600 dark:text-slate-300">{user?.email}</p>
          </div>
        </div>
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">About the company</span>
          <textarea
            rows={5}
            value={form.company_description}
            onChange={(e) => setForm({ ...form, company_description: e.target.value })}
            placeholder="What you do, your culture, and what new hires work on."
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
          />
        </label>
      </section>
    </form>
  );
}
