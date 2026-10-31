import React, { useState, useEffect } from 'react';
import {
  Briefcase, Plus, Search, Filter, Calendar, MapPin, Award, CheckCircle2,
  X, Layers, Sparkles, Send, Trash2, Code2, Tag, BookOpen, Loader2
} from 'lucide-react';
import { POSTED_OPPORTUNITIES as INITIAL_OPPORTUNITIES } from '../../../data/companyMockData';
import { createJob, getMyPostings, deleteJob, normalizePostedJob } from '../../../services/opportunityService';
import { isMockMode } from '../../../services/apiClient';

const CLASSIFICATIONS = [
  'All Classifications',
  'Entry-level job',
  'Experienced job',
  'Internship',
  'Apprenticeship',
  'Live project',
  'Training opportunity'
];

export default function OpportunityManagement() {
  const [opportunities, setOpportunities] = useState(isMockMode() ? INITIAL_OPPORTUNITIES : []);
  const [loading, setLoading] = useState(!isMockMode());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassification, setSelectedClassification] = useState('All Classifications');
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  useEffect(() => {
    if (isMockMode()) return;
    (async () => {
      try {
        const data = await getMyPostings();
        setOpportunities((data.opportunities || []).map(normalizePostedJob));
      } catch {
        setOpportunities([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Form State for Structured Posting Form
  const [formData, setFormData] = useState({
    title: '',
    classification: 'Entry-level job',
    category: 'Full-time Software Engineering',
    workMode: 'Hybrid',
    location: 'Bangalore, KA',
    salaryOrStipend: '₹15 - 20 LPA',
    duration: 'Full Time',
    deadline: 'Dec 31, 2026',
    description: '',
    responsibilities: '',
    // Skill Requirement Builder fields
    mandatorySkills: 'Python, Data Structures',
    preferredSkills: 'Docker, AWS',
    proficiencyLevel: 'Intermediate',
    qualification: 'B.Tech / M.Tech in CS or related',
    certifications: 'Google Cloud Certified',
    experience: '0 - 2 Years',
    softSkills: 'Communication, Teamwork'
  });

  const [postSuccess, setPostSuccess] = useState(false);
  const [postError, setPostError] = useState('');

  const filteredOpportunities = opportunities.filter((opp) => {
    const matchesSearch =
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (opp.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass =
      selectedClassification === 'All Classifications' || opp.classification === selectedClassification;
    return matchesSearch && matchesClass;
  });

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (!isMockMode()) {
      setPostError('');
      try {
        const result = await createJob(formData);
        const newOpp = normalizePostedJob(result.job || {
          id: result.job_id,
          title: formData.title,
          classification: formData.classification,
          category: formData.category,
          workMode: formData.workMode,
          location: formData.location,
          salary: formData.salaryOrStipend,
          deadline: formData.deadline,
          description: formData.description,
          status: 'Active',
          applicantsCount: 0,
          skill_requirements: {
            mandatory_skills: formData.mandatorySkills.split(',').map((s) => s.trim()).filter(Boolean),
            preferred_skills: formData.preferredSkills.split(',').map((s) => s.trim()).filter(Boolean),
            proficiency_level: formData.proficiencyLevel,
            qualification: formData.qualification,
            experience: formData.experience,
            soft_skills: formData.softSkills.split(',').map((s) => s.trim()).filter(Boolean),
          },
        });
        setOpportunities([newOpp, ...opportunities]);
        setPostSuccess(true);
        setTimeout(() => {
          setPostSuccess(false);
          setIsPostModalOpen(false);
          setFormData({
            title: '', classification: 'Entry-level job', category: 'Full-time Software Engineering',
            workMode: 'Hybrid', location: 'Bangalore, KA', salaryOrStipend: '', duration: 'Full Time',
            deadline: '', description: '', responsibilities: '', mandatorySkills: 'Python',
            preferredSkills: 'Docker', proficiencyLevel: 'Intermediate',
            qualification: 'B.Tech / M.Tech in CS or related', certifications: '',
            experience: '0 - 2 Years', softSkills: 'Communication, Teamwork',
          });
        }, 1800);
        return;
      } catch (err) {
        setPostError(err.message || 'Failed to post job. Ensure you are logged in as Company.');
        return;
      }
    }

    const newOpp = {
      id: `opp_${Date.now()}`,
      title: formData.title,
      classification: formData.classification,
      category: formData.category,
      workMode: formData.workMode,
      location: formData.location,
      salary: formData.salaryOrStipend,
      duration: formData.duration,
      deadline: formData.deadline,
      status: 'Active',
      applicantsCount: 0,
      description: formData.description || 'Newly posted industry opportunity on HireMe platform.',
      responsibilities: formData.responsibilities ? formData.responsibilities.split('\n') : ['Execute core engineering deliverables'],
      skillRequirements: {
        mandatorySkills: formData.mandatorySkills.split(',').map(s => s.trim()),
        preferredSkills: formData.preferredSkills.split(',').map(s => s.trim()),
        proficiencyLevel: formData.proficiencyLevel,
        qualification: formData.qualification,
        certifications: [formData.certifications],
        experience: formData.experience,
        softSkills: formData.softSkills.split(',').map(s => s.trim())
      }
    };

    setOpportunities([newOpp, ...opportunities]);
    setPostSuccess(true);
    setTimeout(() => {
      setPostSuccess(false);
      setIsPostModalOpen(false);
    }, 1800);
  };

  const deletePosting = async (id) => {
    if (!isMockMode()) {
      try {
        await deleteJob(id);
      } catch {
        return;
      }
    }
    setOpportunities((prev) => prev.filter((o) => o.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-indigo-500" /> Opportunity Management & Posting
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create & manage jobs, internships, apprenticeships, live industry projects & training programs
          </p>
        </div>

        <button
          onClick={() => setIsPostModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> Create New Posting
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search active postings by role title or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="w-full md:w-64">
          <select
            value={selectedClassification}
            onChange={(e) => setSelectedClassification(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            {CLASSIFICATIONS.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredOpportunities.length === 0 && (
        <div className="p-10 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-500">No postings yet. Click &quot;Create New Posting&quot; to add your first job.</p>
        </div>
      )}

      {/* Opportunities Catalog Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredOpportunities.map((opp) => (
          <div
            key={opp.id}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-500/40 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  {opp.classification}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full">
                    {opp.status}
                  </span>
                  <button
                    onClick={() => deletePosting(opp.id)}
                    className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    title="Delete Posting"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{opp.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{opp.category} • {opp.location} ({opp.workMode})</p>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                {opp.description}
              </p>

              {/* Skills Tags */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Mandatory Skills:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(opp.skillRequirements?.mandatorySkills || opp.required_skills || []).map((sk, i) => (
                    <span key={i} className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Applicants: <strong>{opp.applicantsCount}</strong></span>
              <span className="text-slate-400">Deadline: {opp.deadline}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Structured Opportunity Posting Wizard Modal */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsPostModalOpen(false)}
              className="absolute right-5 top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-500" /> Create Opportunity Posting
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Post jobs, internships, apprenticeships, or live projects with standardized skill criteria
              </p>
            </div>

            {postSuccess ? (
              <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Opportunity Published Successfully!</h3>
                <p className="text-xs text-slate-500">Live on candidate search & AI matching engine.</p>
              </div>
            ) : (
              <form onSubmit={handlePostSubmit} className="space-y-6">
                {postError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs">
                    {postError}
                  </div>
                )}
                {/* Opportunity type: the two primary flows */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-2">Opportunity Type</label>
                  <div role="radiogroup" aria-label="Opportunity type" className="grid grid-cols-2 gap-2 sm:max-w-md">
                    {[
                      { id: 'job', label: 'Full-time Job', classification: 'Entry-level job', duration: 'Full Time' },
                      { id: 'internship', label: 'Internship', classification: 'Internship', duration: '6 Months' },
                    ].map((t) => {
                      const active = t.id === 'internship'
                        ? formData.classification === 'Internship'
                        : ['Entry-level job', 'Experienced job'].includes(formData.classification);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setFormData({
                            ...formData,
                            classification: t.classification,
                            duration: t.duration,
                            category: t.id === 'internship' ? 'Software Engineering Internship' : 'Full-time Software Engineering',
                          })}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            active
                              ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                          }`}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Opportunity Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Software Engineer — AI Systems"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Classification</label>
                    <select
                      value={formData.classification}
                      onChange={(e) => setFormData({ ...formData, classification: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <option value="Entry-level job">Entry-level job</option>
                      <option value="Experienced job">Experienced job</option>
                      <option value="Internship">Internship</option>
                      <option value="Apprenticeship">Apprenticeship</option>
                      <option value="Live project">Live project</option>
                      <option value="Training opportunity">Training opportunity</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Work Mode & Location</label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={formData.workMode}
                        onChange={(e) => setFormData({ ...formData, workMode: e.target.value })}
                        className="px-2 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                      >
                        <option value="Hybrid">Hybrid</option>
                        <option value="On-site">On-site</option>
                        <option value="Remote">Remote</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Location"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Salary / Stipend</label>
                    <input
                      type="text"
                      placeholder="e.g. ₹18 LPA or ₹50,000/mo"
                      value={formData.salaryOrStipend}
                      onChange={(e) => setFormData({ ...formData, salaryOrStipend: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Deadline</label>
                    <input
                      type="text"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Description & Overview</label>
                    <textarea
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Provide job role overview..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                    />
                  </div>
                </div>

                {/* Structured Skill Requirement Builder */}
                <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/60 space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Standardized Skill Requirement Builder
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Mandatory Skills (Comma separated)</label>
                      <input
                        type="text"
                        value={formData.mandatorySkills}
                        onChange={(e) => setFormData({ ...formData, mandatorySkills: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Preferred Skills (Comma separated)</label>
                      <input
                        type="text"
                        value={formData.preferredSkills}
                        onChange={(e) => setFormData({ ...formData, preferredSkills: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Proficiency Level</label>
                      <select
                        value={formData.proficiencyLevel}
                        onChange={(e) => setFormData({ ...formData, proficiencyLevel: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Required Qualification</label>
                      <input
                        type="text"
                        value={formData.qualification}
                        onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Target Experience</label>
                      <input
                        type="text"
                        value={formData.experience}
                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Soft Skills</label>
                      <input
                        type="text"
                        value={formData.softSkills}
                        onChange={(e) => setFormData({ ...formData, softSkills: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPostModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30"
                  >
                    Publish Posting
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
