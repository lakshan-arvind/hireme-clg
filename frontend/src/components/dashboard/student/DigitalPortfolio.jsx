import React, { useState, useEffect, useMemo } from 'react';
import {
  FolderOpen, Eye, Share2, Download, Settings, Lock, Globe, Edit3,
  ShieldCheck, Brain, Briefcase, Award, GraduationCap, Target, FileText,
  MessageSquare, Star, Github, Plus, X, CheckCircle2, Layers, BookOpen,
  Trophy, Building2, ChevronRight
} from 'lucide-react';
import {
  getPortfolioData, getPortfolioPrivacy, savePortfolioPrivacy, exportPortfolio, demoDownloadFile,
  getPortfolioProfileOverrides, savePortfolioProfileOverrides,
} from '../../../services/portfolioService';
import { useAuth } from '../../../context/AuthContext';
import {
  SectionCard, VerifiedSkillBadge, ProficiencyBar, StatusPill, EmptySection,
  LoadingSection, PORTFOLIO_SECTIONS
} from './portfolio/PortfolioUI';
import PortfolioPreview from './portfolio/PortfolioPreview';

export default function DigitalPortfolio({ setCurrentPage }) {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('view'); // view | edit | preview
  const [activeSection, setActiveSection] = useState('profile');
  const [privacy, setPrivacy] = useState(getPortfolioPrivacy());
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [projects, setProjects] = useState([]);
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', skills: '', company: 'Personal' });
  const [profileDraft, setProfileDraft] = useState({});

  const portfolio = useMemo(() => {
    const base = getPortfolioData(user);
    const draft = profileDraft;
    return {
      ...base,
      profile: {
        ...base.profile,
        careerGoal: draft.careerGoal ?? base.profile.careerGoal,
        targetRole: draft.careerGoal ?? base.profile.targetRole,
        location: draft.location ?? base.profile.location,
        linkedin: draft.linkedin ?? base.profile.linkedin,
        github: draft.github ?? base.profile.github,
        portfolioUrl: draft.portfolioUrl ?? base.profile.portfolioUrl,
        bio: draft.bio ?? base.profile.bio,
        graduationYear: draft.graduationYear ?? base.profile.graduationYear,
      },
    };
  }, [user, profileDraft]);
  const { profile, skills, verifiedSkills, internships, apprenticeships, certifications, training, workshops, achievements, industryExperience, mentorFeedback, assessments, interviewPerformance, resume } = portfolio;

  useEffect(() => {
    setProfileDraft(getPortfolioProfileOverrides(user?.id));
  }, [user?.id]);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      setProjects(portfolio.projects);
      setLoading(false);
    }, 350);
    return () => clearTimeout(t);
  }, [portfolio.projects]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleSavePortfolioProfile = async () => {
    if (user?.id) {
      savePortfolioProfileOverrides(user.id, profileDraft);
    }
    await updateUser({
      location: profileDraft.location,
      linkedin: profileDraft.linkedin,
      github: profileDraft.github,
      portfolio: profileDraft.portfolioUrl,
      career_goal: profileDraft.careerGoal,
    });
    showToast('Portfolio profile saved');
    setMode('view');
  };

  const toggleEditMode = () => {
    if (mode === 'edit') {
      handleSavePortfolioProfile();
    } else {
      setProfileDraft({
        ...getPortfolioProfileOverrides(user?.id),
        careerGoal: portfolio.profile.careerGoal,
        location: portfolio.profile.location,
        linkedin: portfolio.profile.linkedin,
        github: portfolio.profile.github,
        portfolioUrl: portfolio.profile.portfolioUrl,
        bio: portfolio.profile.bio || '',
        graduationYear: portfolio.profile.graduationYear,
      });
      setMode('edit');
      setActiveSection('profile');
    }
  };

  const handleExport = () => {
    const result = exportPortfolio('txt');
    demoDownloadFile(result.filename, result.content);
    showToast('Portfolio exported successfully');
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(`https://${privacy.shareLink}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showToast('Portfolio link copied to clipboard');
  };

  const handlePrivacySave = (updates) => {
    const saved = savePortfolioPrivacy(updates);
    setPrivacy(saved);
    setShowPrivacy(false);
    showToast('Privacy settings updated');
  };

  const handleAddProject = (e) => {
    e.preventDefault();
    if (!newProject.name) return;
    setProjects([
      ...projects,
      {
        id: `p_${Date.now()}`,
        name: newProject.name,
        description: newProject.description,
        skills: newProject.skills.split(',').map((s) => s.trim()).filter(Boolean),
        company: newProject.company,
        role: 'Developer',
        duration: 'Ongoing',
        deliverables: ['In progress'],
        evaluation: 'Self-added',
        status: 'In Progress',
        techStack: newProject.skills.split(',').map((s) => s.trim()),
        github: '#',
        featured: false,
        stars: 0,
      },
    ]);
    setShowAddProject(false);
    setNewProject({ name: '', description: '', skills: '', company: 'Personal' });
    showToast('Project added to portfolio');
  };

  if (loading) return <LoadingSection />;

  if (mode === 'preview') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button onClick={() => setMode('view')} className="text-xs font-semibold text-blue-500 hover:underline flex items-center gap-1">
            ← Back to Portfolio Editor
          </button>
          <StatusPill status={privacy.visibility === 'public' ? 'Public' : 'Private'} />
        </div>
        <PortfolioPreview data={{ ...portfolio, projects }} privacy={privacy} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {toast && (
        <div className="fixed top-20 right-4 z-50 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* Portfolio Header */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-xl sm:text-2xl font-black shadow-xl shrink-0">
              {profile.initials}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black">{profile.name}</h1>
              <p className="text-slate-300 text-sm mt-0.5">{profile.degree}</p>
              <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> {profile.institution}</span>
                <span>{profile.department}</span>
                <span>Class of {profile.graduationYear}</span>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[11px] font-semibold flex items-center gap-1">
                  <Target className="w-3 h-3" /> {profile.careerGoal}
                </span>
                {profile.targetCompanies.slice(0, 2).map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded-full bg-white/10 text-[10px]">{c}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 lg:ml-auto lg:self-start">
            <button type="button" onClick={toggleEditMode} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 border border-white/10">
              <Edit3 className="w-3.5 h-3.5" /> {mode === 'edit' ? 'Save Portfolio' : 'Edit Portfolio'}
            </button>
            <button type="button" onClick={() => setCurrentPage?.('profile')} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 border border-white/10">
              <Settings className="w-3.5 h-3.5" /> Account Profile
            </button>
            <button onClick={() => setMode('preview')} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 border border-white/10">
              <Eye className="w-3.5 h-3.5" /> Preview
            </button>
            <button onClick={() => setShowShare(true)} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 border border-white/10">
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
            <button onClick={handleExport} className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold flex items-center gap-1.5 shadow-lg">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button onClick={() => setShowPrivacy(true)} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 border border-white/10">
              {privacy.visibility === 'public' ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              Privacy
            </button>
          </div>
        </div>
      </div>

      {/* Section Nav */}
      <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
        {PORTFOLIO_SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === s.id ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 dark:bg-white/5 text-subtext hover:text-heading'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* ── Profile ── */}
      {activeSection === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SectionCard title="Profile" icon={FolderOpen}>
            {mode === 'edit' ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-subtext block mb-1">Target role</label>
                  <input
                    value={profileDraft.careerGoal ?? profile.targetRole}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, careerGoal: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-slate-900/50"
                  />
                </div>
                <div>
                  <label className="text-subtext block mb-1">Location</label>
                  <input
                    value={profileDraft.location ?? profile.location}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, location: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="text-subtext block mb-1">LinkedIn</label>
                  <input
                    value={profileDraft.linkedin ?? profile.linkedin}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, linkedin: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="text-subtext block mb-1">GitHub</label>
                  <input
                    value={profileDraft.github ?? profile.github}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, github: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="text-subtext block mb-1">Portfolio URL</label>
                  <input
                    value={profileDraft.portfolioUrl ?? profile.portfolioUrl}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, portfolioUrl: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="text-subtext block mb-1">Bio</label>
                  <textarea
                    rows={3}
                    value={profileDraft.bio ?? profile.bio ?? ''}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, bio: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div><p className="text-subtext">Email</p><p className="font-semibold text-heading">{profile.email}</p></div>
                <div><p className="text-subtext">Location</p><p className="font-semibold text-heading">{profile.location}</p></div>
                <div><p className="text-subtext">Target Role</p><p className="font-semibold text-heading">{profile.targetRole}</p></div>
                <div><p className="text-subtext">Employability</p><p className="font-black text-blue-500 text-lg">{profile.employabilityScore}%</p></div>
                {profile.bio && (
                  <div className="col-span-2"><p className="text-subtext">Bio</p><p className="font-medium text-heading">{profile.bio}</p></div>
                )}
              </div>
            )}
          </SectionCard>
          <SectionCard title="Resume" icon={FileText}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-heading">Resume Status: {resume.status}</p>
                <p className="text-xs text-subtext">Last updated: {resume.lastUpdated} • {resume.completeness}% complete</p>
              </div>
              <button onClick={() => setCurrentPage?.('resume')} className="text-xs font-bold text-blue-500 hover:underline flex items-center gap-1">
                Edit Resume <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </SectionCard>
        </div>
      )}

      {/* ── Skills ── */}
      {activeSection === 'skills' && (
        <SectionCard title="Skills & Proficiency" icon={Brain}>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-left">
                  {['Skill', 'Category', 'Proficiency', 'Verification', 'Evidence', 'Updated'].map((h) => (
                    <th key={h} className="py-2 px-2 font-bold text-subtext uppercase text-[10px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {skills.map((s) => (
                  <tr key={s.skill} className="border-b border-slate-100 dark:border-white/5">
                    <td className="py-2.5 px-2 font-semibold text-heading">{s.skill}</td>
                    <td className="py-2.5 px-2 text-subtext">{s.category}</td>
                    <td className="py-2.5 px-2 w-28"><ProficiencyBar value={s.proficiency} /> <span className="text-[10px] text-blue-500 font-bold">{s.proficiency}%</span></td>
                    <td className="py-2.5 px-2"><VerifiedSkillBadge verificationType={s.verificationType} compact skill={s.skill} /></td>
                    <td className="py-2.5 px-2 text-subtext max-w-[150px] truncate">{s.evidence}</td>
                    <td className="py-2.5 px-2 text-subtext">{s.lastUpdated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* ── Verified Skills ── */}
      {activeSection === 'verified' && (
        <SectionCard title="Verified Skill Badges" icon={ShieldCheck}>
          {verifiedSkills.length === 0 ? (
            <EmptySection message="No verified skills yet. Complete assessments or earn certifications to verify skills." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {verifiedSkills.map((s) => (
                <VerifiedSkillBadge
                  key={s.skill}
                  skill={s.skill}
                  verificationType={s.verificationType}
                  source={s.evidenceRecords?.[0]?.source}
                  date={s.evidenceRecords?.[0]?.date}
                  evidence={s.evidence}
                />
              ))}
            </div>
          )}
          <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-600 dark:text-amber-400">
            Only skills with documented evidence display verification badges. Self-declared skills are clearly marked.
          </div>
        </SectionCard>
      )}

      {/* ── Projects ── */}
      {activeSection === 'projects' && (
        <div className="space-y-4">
          {mode === 'edit' && (
            <button onClick={() => setShowAddProject(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
              <Plus className="w-4 h-4" /> Add Project Evidence
            </button>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p) => (
              <div key={p.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-heading text-sm">{p.name}</h4>
                  <div className="flex items-center gap-2">
                    {p.featured && <Star className="w-4 h-4 text-amber-400 fill-current" />}
                    <StatusPill status={p.status} />
                  </div>
                </div>
                <p className="text-xs text-subtext line-clamp-2">{p.description}</p>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div><span className="text-subtext">Company:</span> <span className="font-semibold text-heading">{p.company}</span></div>
                  <div><span className="text-subtext">Role:</span> <span className="font-semibold text-heading">{p.role}</span></div>
                  <div><span className="text-subtext">Duration:</span> <span className="font-semibold">{p.duration}</span></div>
                  <div><span className="text-subtext">Evaluation:</span> <span className="font-semibold text-emerald-500">{p.evaluation?.slice(0, 30)}</span></div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(p.skills || p.techStack || []).slice(0, 5).map((sk) => (
                    <span key={sk} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-[10px] font-mono">{sk}</span>
                  ))}
                </div>
                {p.github && p.github !== '#' && (
                  <a href={`https://${p.github}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] text-blue-500 hover:underline">
                    <Github className="w-3 h-3" /> View Code
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Experience ── */}
      {activeSection === 'experience' && (
        <div className="space-y-4">
          <SectionCard title="Internships" icon={Briefcase}>
            {internships.map((i) => (
              <div key={i.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 mb-2 last:mb-0">
                <div className="flex justify-between"><p className="font-bold text-sm text-heading">{i.title}</p><StatusPill status={i.status} /></div>
                <p className="text-xs text-subtext">{i.company} • {i.startDate} – {i.endDate}</p>
                <p className="text-[10px] text-subtext mt-1">Mentor: {i.mentor} • {i.outcome}</p>
              </div>
            ))}
          </SectionCard>
          <SectionCard title="Apprenticeships" icon={Layers}>
            {apprenticeships.length === 0 ? <EmptySection message="No apprenticeships recorded." /> : apprenticeships.map((a, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 text-xs">
                <p className="font-bold text-heading">{a.title}</p>
                <p className="text-subtext">{a.company} • {a.duration} • {a.status}</p>
              </div>
            ))}
          </SectionCard>
          <SectionCard title="Industry Experience" icon={Building2}>
            {industryExperience.map((exp, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/5 mb-2 last:mb-0 text-xs">
                <StatusPill status={exp.type.split(' ')[0]} />
                <div><p className="font-bold text-heading">{exp.title}</p><p className="text-subtext">{exp.organization} • {exp.outcome}</p></div>
              </div>
            ))}
          </SectionCard>
        </div>
      )}

      {/* ── Certifications ── */}
      {activeSection === 'certifications' && (
        <SectionCard title="Certifications" icon={Award}>
          <div className="space-y-3">
            {certifications.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <div className="flex justify-between items-start">
                  <p className="font-bold text-sm text-heading">{c.name}</p>
                  {c.verified ? <StatusPill status="Verified" /> : <StatusPill status="In Progress" />}
                </div>
                <p className="text-xs text-subtext mt-1">{c.provider} • Issued: {c.issueDate}{c.expiryDate ? ` • Expires: ${c.expiryDate}` : ''}</p>
                <p className="text-[10px] text-subtext mt-1">Credential: {c.credentialId}</p>
                <div className="flex flex-wrap gap-1 mt-2">{c.skills.map((sk) => <span key={sk} className="px-1.5 py-0.5 rounded bg-blue-500/10 text-[10px] text-blue-500">{sk}</span>)}</div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* ── Training & Workshops ── */}
      {activeSection === 'training' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SectionCard title="Training Programs" icon={GraduationCap}>
            {training.map((t, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 mb-2 last:mb-0 text-xs">
                <p className="font-bold text-heading">{t.name}</p>
                <p className="text-subtext">{t.provider} • {t.duration}</p>
                <StatusPill status={t.status} />
              </div>
            ))}
          </SectionCard>
          <SectionCard title="Workshops" icon={BookOpen}>
            {workshops.length === 0 ? <EmptySection message="No workshops registered." /> : workshops.map((w, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 mb-2 text-xs">
                <p className="font-bold text-heading">{w.title}</p>
                <p className="text-subtext">{w.date} • {w.mode}</p>
              </div>
            ))}
          </SectionCard>
        </div>
      )}

      {/* ── Achievements ── */}
      {activeSection === 'achievements' && (
        <SectionCard title="Achievements" icon={Trophy}>
          <ul className="space-y-2">
            {achievements.map((a, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-heading">
                <Award className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /> {a}
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {/* ── Mentor Feedback ── */}
      {activeSection === 'mentor' && (
        <SectionCard title="Verified Mentor Feedback" icon={MessageSquare}>
          {mentorFeedback.length === 0 ? (
            <EmptySection message="No public mentor feedback. Private feedback is not shown." />
          ) : mentorFeedback.map((f) => (
            <blockquote key={f.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border-l-4 border-amber-500 mb-3 last:mb-0">
              <p className="text-xs italic text-subtext">"{f.feedback}"</p>
              <footer className="mt-2 text-[11px] font-semibold text-heading">— {f.mentor}, {f.role} @ {f.company}</footer>
              <p className="text-[10px] text-subtext mt-0.5">{f.area} • {f.date}</p>
            </blockquote>
          ))}
        </SectionCard>
      )}

      {/* ── Assessments ── */}
      {activeSection === 'assessments' && (
        <SectionCard title="Assessment Results" icon={Brain}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {assessments.map((a) => (
              <div key={a.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center">
                <p className="text-3xl font-black text-blue-500">{a.score}<span className="text-sm text-subtext">/{a.maxScore}</span></p>
                <p className="text-xs font-bold text-heading mt-1">{a.title}</p>
                <p className="text-[10px] text-subtext">{a.domain} • {a.date}</p>
                {a.badge && <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold">Badge Earned</span>}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* ── Interview Performance ── */}
      {activeSection === 'interviews' && (
        <SectionCard title="Interview Performance" icon={MessageSquare}>
          {interviewPerformance.mockInterviews.map((mi) => (
            <div key={mi.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 mb-3 last:mb-0 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-sm text-heading">{mi.type}</p>
                  <p className="text-[10px] text-subtext">{mi.role} @ {mi.company} • {mi.date}</p>
                </div>
                <span className="text-2xl font-black text-purple-500">{mi.overallScore}%</span>
              </div>
              <p className="text-xs text-subtext">{mi.summary}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div><span className="text-emerald-500 font-semibold">Strengths:</span> {mi.strengths.join(', ')}</div>
                <div><span className="text-rose-500 font-semibold">Improve:</span> {mi.improvements.join(', ')}</div>
              </div>
            </div>
          ))}
          <p className="text-[10px] text-subtext italic mt-2">Summary scores only — internal AI reasoning is not exposed.</p>
        </SectionCard>
      )}

      {/* Skill Evidence Panel */}
      <SectionCard title="Skill Evidence Registry" icon={ShieldCheck}>
        <p className="text-xs text-subtext mb-3">Evidence linking skills to assessments, projects, internships, certifications, and mentor verifications.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {portfolio.skills.flatMap((s) => s.evidenceRecords || []).slice(0, 8).map((ev) => (
            <div key={ev.id} className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
              <div className="flex justify-between"><span className="font-bold text-heading">{ev.skill}</span><StatusPill status={ev.type} /></div>
              <p className="text-subtext mt-0.5">{ev.verificationType} — {ev.source}</p>
              <p className="text-[10px] text-subtext mt-0.5">{ev.evidence}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Privacy Modal */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowPrivacy(false)}>
          <div className="glass-card max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1322] space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-heading flex items-center gap-2"><Settings className="w-4 h-4" /> Privacy Settings</h3>
              <button onClick={() => setShowPrivacy(false)}><X className="w-5 h-5 text-subtext" /></button>
            </div>
            <div className="space-y-3">
              <p className="text-xs text-subtext">Portfolio visibility:</p>
              <div className="flex gap-2">
                {['private', 'public'].map((v) => (
                  <button
                    key={v}
                    onClick={() => setPrivacy({ ...privacy, visibility: v })}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize ${privacy.visibility === v ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-white/5 text-subtext'}`}
                  >
                    {v === 'public' ? <Globe className="w-3 h-3 inline mr-1" /> : <Lock className="w-3 h-3 inline mr-1" />}
                    {v}
                  </button>
                ))}
              </div>
              <p className="text-xs text-subtext font-semibold mt-3">Section visibility:</p>
              {Object.entries(privacy.sectionVisibility).map(([key, val]) => (
                <label key={key} className="flex items-center justify-between text-xs text-heading capitalize">
                  {key.replace(/([A-Z])/g, ' $1')}
                  <input type="checkbox" checked={val} onChange={(e) => setPrivacy({ ...privacy, sectionVisibility: { ...privacy.sectionVisibility, [key]: e.target.checked } })} className="rounded" />
                </label>
              ))}
            </div>
            <button onClick={() => handlePrivacySave(privacy)} className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">Save Privacy Settings</button>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShare && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowShare(false)}>
          <div className="glass-card max-w-sm w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1322] space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-heading flex items-center gap-2"><Share2 className="w-4 h-4" /> Share Portfolio</h3>
            <p className="text-xs text-subtext">Share your portfolio link with recruiters (respects privacy settings).</p>
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-mono break-all">{privacy.shareLink}</div>
            <button onClick={handleShare} className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
        </div>
      )}

      {/* Add Project Modal */}
      {showAddProject && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddProject} className="glass-card max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1322] space-y-3">
            <h3 className="font-bold text-heading">Add Project Evidence</h3>
            <input required placeholder="Project name" value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border text-xs text-heading" />
            <textarea placeholder="Description" value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border text-xs text-heading" rows={2} />
            <input placeholder="Skills (comma separated)" value={newProject.skills} onChange={(e) => setNewProject({ ...newProject, skills: e.target.value })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border text-xs text-heading" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowAddProject(false)} className="flex-1 py-2 rounded-xl bg-slate-200 dark:bg-white/5 text-xs font-bold">Cancel</button>
              <button type="submit" className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
