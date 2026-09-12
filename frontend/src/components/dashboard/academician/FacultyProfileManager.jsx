import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  User, GraduationCap, Building2, Award, BookOpen, Briefcase,
  CheckCircle2, Plus, Trash2, Edit3, Save, Sparkles, FileText, Code2, Tag
} from 'lucide-react';
import { FACULTY as INITIAL_FACULTY } from '../../../data/academicianMockData';

export default function FacultyProfileManager() {
  const { user, updateUser } = useAuth();
  const [faculty, setFaculty] = useState(INITIAL_FACULTY);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    if (!user) return;
    setFaculty((prev) => ({
      ...prev,
      name: user.name || prev.name,
      email: user.email || prev.email,
      title: user.designation || prev.title,
      institution: user.institution || prev.institution,
      department: user.department || prev.department,
      phone: user.phone || prev.phone,
    }));
  }, [user]);

  // Input states for dynamically adding array items
  const [newSkill, setNewSkill] = useState('');
  const [newResearchInterest, setNewResearchInterest] = useState('');
  const [newPublication, setNewPublication] = useState('');
  const [newCertification, setNewCertification] = useState('');
  const [newAchievement, setNewAchievement] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError('');
    const result = await updateUser({
      name: faculty.name,
      designation: faculty.title,
      institution: faculty.institution,
      department: faculty.department,
      phone: faculty.phone,
    });
    if (!result.success) {
      setSaveError(result.error || 'Could not save profile');
      return;
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const addArrayItem = (key, item, setItem) => {
    if (!item.trim()) return;
    setFaculty(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), item.trim()]
    }));
    setItem('');
  };

  const removeArrayItem = (key, index) => {
    setFaculty(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-7 h-7 text-indigo-500" /> Faculty Profile Manager
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage your academic credentials, research interests, publications & institutional details
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap justify-end">
          {saveError && (
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">{saveError}</span>
          )}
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

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2 pb-2">
        {[
          { id: 'personal', label: 'Personal & Institutional', icon: User },
          { id: 'expertise', label: 'Expertise & Skills', icon: Code2 },
          { id: 'research', label: 'Research & Publications', icon: BookOpen },
          { id: 'achievements', label: 'Certifications & Awards', icon: Award },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Form Content */}
      <form onSubmit={handleSave} className="space-y-8">
        {/* Tab 1: Personal & Institutional */}
        {activeTab === 'personal' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500" /> Institutional & Personal Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name & Title
                </label>
                <input
                  type="text"
                  value={faculty.name}
                  onChange={(e) => setFaculty({ ...faculty, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Academic Designation / Role
                </label>
                <input
                  type="text"
                  value={faculty.title}
                  onChange={(e) => setFaculty({ ...faculty, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Institution Name
                </label>
                <input
                  type="text"
                  value={faculty.institution}
                  onChange={(e) => setFaculty({ ...faculty, institution: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Department / School
                </label>
                <input
                  type="text"
                  value={faculty.department}
                  onChange={(e) => setFaculty({ ...faculty, department: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Official Email Address
                </label>
                <input
                  type="email"
                  value={faculty.email}
                  readOnly
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={faculty.phone}
                  onChange={(e) => setFaculty({ ...faculty, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Educational Qualifications
                </label>
                <input
                  type="text"
                  value={faculty.qualifications}
                  onChange={(e) => setFaculty({ ...faculty, qualifications: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Industry & Academic Experience
                </label>
                <input
                  type="text"
                  value={faculty.experience}
                  onChange={(e) => setFaculty({ ...faculty, experience: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Expertise & Skills */}
        {activeTab === 'expertise' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-indigo-500" /> Core Expertise & Domain Skills
            </h2>

            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Technical & Domain Expertise Tags
              </label>

              <div className="flex flex-wrap gap-2">
                {faculty.expertise.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeArrayItem('expertise', index)}
                      className="hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="text"
                  placeholder="Add new expertise domain (e.g., MLOps, Distributed Systems)..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addArrayItem('expertise', newSkill, setNewSkill);
                    }
                  }}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => addArrayItem('expertise', newSkill, setNewSkill)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Tag
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Research & Publications */}
        {activeTab === 'research' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-500" /> Research Interests & Publications
            </h2>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Publications Count
                </label>
                <input
                  type="number"
                  value={faculty.publicationsCount}
                  onChange={(e) => setFaculty({ ...faculty, publicationsCount: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-indigo-600 dark:text-indigo-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Total Citations
                </label>
                <input
                  type="number"
                  value={faculty.citationsCount}
                  onChange={(e) => setFaculty({ ...faculty, citationsCount: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-indigo-600 dark:text-indigo-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  h-Index Score
                </label>
                <input
                  type="number"
                  value={faculty.hIndex}
                  onChange={(e) => setFaculty({ ...faculty, hIndex: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-indigo-600 dark:text-indigo-400"
                />
              </div>
            </div>

            {/* Research Interests List */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Research Areas & Focus
              </label>

              <div className="space-y-2">
                {faculty.researchInterests.map((interest, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200">
                    <span>• {interest}</span>
                    <button
                      type="button"
                      onClick={() => removeArrayItem('researchInterests', index)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  type="text"
                  placeholder="Add research focus statement..."
                  value={newResearchInterest}
                  onChange={(e) => setNewResearchInterest(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => addArrayItem('researchInterests', newResearchInterest, setNewResearchInterest)}
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-500 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Focus
                </button>
              </div>
            </div>

            {/* Publications List */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Selected Publications & Papers
              </label>

              <div className="space-y-2">
                {faculty.publications.map((pub, index) => (
                  <div key={index} className="flex items-start justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 gap-4">
                    <div className="flex items-start gap-2">
                      <FileText className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                      <span>{pub}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeArrayItem('publications', index)}
                      className="text-slate-400 hover:text-red-500 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  type="text"
                  placeholder="Paper Title — Journal / Conference (Year)..."
                  value={newPublication}
                  onChange={(e) => setNewPublication(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => addArrayItem('publications', newPublication, setNewPublication)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Paper
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Certifications & Awards */}
        {activeTab === 'achievements' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" /> Certifications & National Honors
            </h2>

            {/* Certifications */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Certifications & Accreditations
              </label>

              <div className="space-y-2">
                {faculty.certifications.map((cert, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200">
                    <span className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-emerald-500" /> {cert}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeArrayItem('certifications', index)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  type="text"
                  placeholder="Add certification (e.g. AWS Certified Machine Learning)..."
                  value={newCertification}
                  onChange={(e) => setNewCertification(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => addArrayItem('certifications', newCertification, setNewCertification)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>

            {/* Achievements */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Honors & Key Achievements
              </label>

              <div className="space-y-2">
                {faculty.achievements.map((ach, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200">
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" /> {ach}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeArrayItem('achievements', index)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  type="text"
                  placeholder="Add award / achievement..."
                  value={newAchievement}
                  onChange={(e) => setNewAchievement(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => addArrayItem('achievements', newAchievement, setNewAchievement)}
                  className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-500 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Honor
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
