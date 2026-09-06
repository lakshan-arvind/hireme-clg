import React, { useState } from 'react';
import {
  Sparkles, Target, Brain, Building2, MapPin, Briefcase, ChevronRight, CheckCircle2,
  ArrowRight, ArrowLeft, Search, Layers, ShieldCheck, X
} from 'lucide-react';
import { MOCK_COMPANIES } from '../../../utils/aiMatchingEngine';

const CAREER_ROLES = [
  'AI/ML Engineer', 'Full Stack Engineer', 'Data Scientist',
  'Backend Engineer', 'Frontend Engineer', 'Cloud Architect',
  'DevOps Engineer', 'Product Manager'
];

const INDUSTRIES = [
  'Product Technology', 'E-Commerce', 'FinTech / Logistics',
  'Enterprise SaaS', 'IT Services & Consulting', 'Healthcare Tech', 'Cybersecurity'
];

const TECH_SKILLS = [
  'Python', 'React.js', 'Machine Learning', 'PyTorch', 'FastAPI',
  'Node.js', 'SQL / PostgreSQL', 'Docker', 'AWS', 'C# / .NET',
  'Git & GitHub', 'System Design', 'Data Structures & Algorithms'
];

const WORK_MODES = ['Hybrid', 'Remote', 'On-site'];

const LOCATIONS = [
  'Bangalore, KA', 'Mumbai, MH', 'Hyderabad, TS',
  'Pune, MH', 'Chennai, TN', 'Noida / Gurgaon', 'Pan India (Remote)'
];

export default function OpportunityOnboarding({ initialPreferences, onComplete }) {
  const [step, setStep] = useState(1);
  const [prefs, setPrefs] = useState(initialPreferences || {
    targetRoles: ['AI/ML Engineer', 'Full Stack Engineer'],
    preferredIndustries: ['Product Technology', 'E-Commerce'],
    technicalSkills: ['Python', 'React.js', 'Machine Learning', 'PyTorch'],
    workModes: ['Hybrid', 'Remote'],
    locations: ['Bangalore, KA', 'Hyderabad, TS'],
    dreamCompanies: ['Google', 'Microsoft', 'Amazon', 'Zepto']
  });

  const toggleItem = (category, value) => {
    setPrefs(prev => {
      const current = prev[category] || [];
      const updated = current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value];
      return { ...prev, [category]: updated };
    });
  };

  const isSelected = (category, value) => (prefs[category] || []).includes(value);

  const handleNext = () => {
    if (step < 4) setStep(s => s + 1);
    else onComplete(prefs);
  };

  const handleBack = () => {
    if (step > 1) setStep(s => s - 1);
  };

  return (
    <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10 space-y-6 max-w-4xl mx-auto shadow-2xl bg-white/90 dark:bg-[#0B0F19]/90 backdrop-blur-2xl">
      {/* Wizard Header & Progress Indicator */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 font-bold text-xs">
              Step {step} of 4
            </span>
            <h2 className="text-xl font-extrabold text-heading">
              AI Opportunity Preference Setup
            </h2>
          </div>
          <p className="text-xs text-subtext mt-1">
            Configure your career preferences to allow HireMe AI to calculate precision match scores.
          </p>
        </div>

        {/* Step dots */}
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map(s => (
            <div
              key={s}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                s === step ? 'w-8 bg-blue-500' : s < step ? 'w-2.5 bg-emerald-500' : 'w-2.5 bg-slate-300 dark:bg-white/10'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: Target Roles & Industry */}
      {step === 1 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h3 className="text-sm font-bold text-heading flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-blue-500" /> Select Target Job Roles
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {CAREER_ROLES.map(role => {
                const active = isSelected('targetRoles', role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleItem('targetRoles', role)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-[1.02]'
                        : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-subtext hover:text-heading hover:border-blue-500/40'
                    }`}
                  >
                    {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{role}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-white/10 pt-5">
            <h3 className="text-sm font-bold text-heading flex items-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-purple-500" /> Preferred Industry Domains
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {INDUSTRIES.map(ind => {
                const active = isSelected('preferredIndustries', ind);
                return (
                  <button
                    key={ind}
                    type="button"
                    onClick={() => toggleItem('preferredIndustries', ind)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25 scale-[1.02]'
                        : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-subtext hover:text-heading hover:border-purple-500/40'
                    }`}
                  >
                    {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{ind}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Technical Skills */}
      {step === 2 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h3 className="text-sm font-bold text-heading flex items-center gap-2 mb-1">
              <Brain className="w-4 h-4 text-cyan-500" /> Select Technical Skills & Tech Stack
            </h3>
            <p className="text-xs text-subtext mb-3">Select your strongest technical tools to match role requirements.</p>

            <div className="flex flex-wrap gap-2.5">
              {TECH_SKILLS.map(skill => {
                const active = isSelected('technicalSkills', skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleItem('technicalSkills', skill)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/25 scale-[1.02]'
                        : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-subtext hover:text-heading hover:border-cyan-500/40'
                    }`}
                  >
                    {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{skill}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Work Mode & Locations */}
      {step === 3 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h3 className="text-sm font-bold text-heading flex items-center gap-2 mb-3">
              <Briefcase className="w-4 h-4 text-emerald-500" /> Work Mode Preferences
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {WORK_MODES.map(mode => {
                const active = isSelected('workModes', mode);
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => toggleItem('workModes', mode)}
                    className={`p-4 rounded-2xl text-xs font-bold transition-all text-center border ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-500/25'
                        : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-subtext hover:text-heading'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-white/10 pt-5">
            <h3 className="text-sm font-bold text-heading flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-rose-500" /> Preferred Job Locations
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {LOCATIONS.map(loc => {
                const active = isSelected('locations', loc);
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => toggleItem('locations', loc)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/25 scale-[1.02]'
                        : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-subtext hover:text-heading'
                    }`}
                  >
                    {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{loc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Dream Companies */}
      {step === 4 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h3 className="text-sm font-bold text-heading flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" /> Select Target Dream Companies
            </h3>
            <p className="text-xs text-subtext mb-4">Choose priority companies you want AI to rank highest.</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-3">
              {Object.keys(MOCK_COMPANIES).map(key => {
                const comp = MOCK_COMPANIES[key];
                const active = isSelected('dreamCompanies', key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleItem('dreamCompanies', key)}
                    className={`p-3.5 rounded-2xl text-left border transition-all space-y-1.5 flex items-center gap-3 ${
                      active
                        ? 'bg-blue-600/10 border-blue-500 text-heading shadow-md'
                        : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-subtext hover:border-blue-500/30'
                    }`}
                  >
                    <span className="text-2xl">{comp.logo}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-xs truncate text-heading">{comp.name}</p>
                      <p className="text-[10px] text-subtext truncate">{comp.headquarters.split('(')[0]}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Footer Navigation Buttons */}
      <div className="flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-5">
        <button
          type="button"
          onClick={handleBack}
          disabled={step === 1}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
            step === 1 ? 'opacity-30 cursor-not-allowed text-subtext' : 'bg-slate-200 dark:bg-white/10 text-heading hover:bg-slate-300'
          }`}
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs transition-all shadow-lg shadow-blue-500/25"
        >
          {step === 4 ? (
            <>Generate AI Recommendations <Sparkles className="w-4 h-4" /></>
          ) : (
            <>Next Step <ArrowRight className="w-4 h-4" /></>
          )}
        </button>
      </div>
    </div>
  );
}
