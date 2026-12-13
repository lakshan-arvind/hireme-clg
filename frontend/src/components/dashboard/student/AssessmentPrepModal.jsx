import React, { useState } from 'react';
import {
  X, FileUp, Sparkles, Brain, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft,
  FileText, ShieldCheck, Edit3, Play
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { parseResumeDocument } from '../../../utils/aiResumeParser';
import {
  startApplication,
  uploadApplicationResume,
  analyzeApplication,
} from '../../../services/applicationService';
import { isMockMode } from '../../../services/apiClient';
import JobAssessmentWizard from './JobAssessmentWizard';
import JobMatchReview from './JobMatchReview';
import AnimatedModalShell from '../../ui/AnimatedModalShell';

export default function AssessmentPrepModal({ opportunity, onClose, onApplicationComplete, setCurrentPage }) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [showAssessment, setShowAssessment] = useState(false);
  const [applicationId, setApplicationId] = useState(null);
  const [apiError, setApiError] = useState(null);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    institutionName: user?.institution_name || user?.college || user?.institution || '',
    college: user?.college || user?.institution_name || user?.institution || '',
    degree: user?.degree || '',
    cgpa: user?.cgpa || '',
    careerGoal: user?.career_goal || '',
    technicalSkills: Array.isArray(user?.skills) ? user.skills : [],
    softSkills: (user?.skill_profile?.soft || []).map((sk) => sk?.name || sk).filter(Boolean),
    achievements: Array.isArray(user?.achievements) ? user.achievements : [],
    projects: [],
  });

  // Step 2 State: Resume File Upload
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Step 3 & 4 State: AI Parsed Results & Skill Mapping
  const [parsedData, setParsedData] = useState(null);
  const [parsingStepText, setParsingStepText] = useState('Extracting document layout and text...');
  const [newSkillInput, setNewSkillInput] = useState('');

  // Handle Drag & Drop / File Select
  const handleFileChange = (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'doc', 'docx'].includes(ext)) {
      setUploadError('Invalid file format. Please upload PDF, DOC, or DOCX files.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds 10MB limit.');
      return;
    }

    setUploadError(null);
    setSelectedFile(file);
    setIsUploading(true);
    setUploadProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsUploading(false);
      }
    }, 250);
  };

  const handleStartAIParsing = async () => {
    setStep(3);
    setApiError(null);
    setParsingStepText('Extracting layout & structural sections from document...');

    if (!isMockMode() && opportunity?.id) {
      try {
        // Reuse the draft from an earlier attempt so retries don't pile up applications.
        let appId = applicationId;
        if (!appId) {
          const start = await startApplication(opportunity.id, profile);
          appId = start.application_id;
          setApplicationId(appId);
        }
        await uploadApplicationResume(appId, selectedFile);
        setParsingStepText('Mapping candidate competencies against job requirements...');
        const analysis = await analyzeApplication(appId);
        setParsedData({
          match: analysis.groups ? analysis : null,
          extractedTechnicalSkills: analysis.resume_skills?.length ? analysis.resume_skills : profile.technicalSkills,
          skillMapping: {
            matchPercentage: analysis.match_percentage,
            matchVerdict: analysis.match_verdict,
            matchedSkills: analysis.matched_skills,
            missingSkills: analysis.missing_skills,
          },
        });
        setStep(4);
      } catch (err) {
        // A real application needs a server-verified resume, so send the student back to fix it.
        setUploadError(err.message || 'Resume analysis failed. Please upload your resume again.');
        setStep(2);
      }
      return;
    }

    setTimeout(() => setParsingStepText('Identifying technical stack & verified achievements...'), 900);
    setTimeout(() => {
      setParsingStepText(`Mapping candidate competencies against ${opportunity?.company || 'Job'} requirements...`);
    }, 1700);
    setTimeout(() => {
      const result = parseResumeDocument(
        selectedFile ? selectedFile.name : 'resume.pdf',
        selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : '1.4 MB',
        opportunity
      );
      setParsedData(result);
      setStep(4);
    }, 2500);
  };

  const handleAddMissingSkill = (skill) => {
    if (!skill) return;
    if (!parsedData.extractedTechnicalSkills.includes(skill)) {
      const updatedSkills = [...parsedData.extractedTechnicalSkills, skill];
      const userSkillSet = new Set(updatedSkills.map(s => s.toLowerCase()));
      const reqSkills = opportunity?.skills || [];
      if (!reqSkills.length) return;

      const matchedSkills = reqSkills.filter(req =>
        Array.from(userSkillSet).some(us => us.includes(req.toLowerCase()) || req.toLowerCase().includes(us))
      );
      const missingSkills = reqSkills.filter(req => !matchedSkills.includes(req));
      const matchPercentage = Math.round((matchedSkills.length / reqSkills.length) * 100);

      setParsedData({
        ...parsedData,
        extractedTechnicalSkills: updatedSkills,
        skillMapping: {
          ...parsedData.skillMapping,
          matchedSkills,
          missingSkills,
          matchPercentage
        }
      });
      setNewSkillInput('');
    }
  };

  const panelClass =
    'glass-card max-w-5xl w-full rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F19] shadow-2xl overflow-hidden my-auto';

  if (showAssessment && applicationId) {
    // The studio renders full screen on its own, exactly like the Skill Analysis Studio.
    return (
      <JobAssessmentWizard
        applicationId={applicationId}
        opportunity={opportunity}
        onComplete={onClose}
        onEligibleApply={() => onApplicationComplete?.(opportunity?.id)}
        onNavigatePage={setCurrentPage}
      />
    );
  }

  return (
    <AnimatedModalShell
      panelClassName={`${panelClass} text-heading`}
    >
        {/* Modal Top Header */}
        <div className="relative p-5 bg-gradient-to-r from-blue-600/10 via-cyan-500/10 to-purple-600/10 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-heading">
                Candidate Assessment Prep & AI Skill Analysis
              </h2>
              <p className="text-xs text-subtext">
                Target Role: <strong className="text-blue-500">{opportunity?.title || 'Engineering Role'}</strong> @ {opportunity?.company}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-slate-200/50 dark:bg-white/10 text-subtext hover:text-heading">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Step Bar */}
        <div className="px-6 py-3 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] flex items-center justify-between text-xs font-semibold">
          <span className={`flex items-center gap-1.5 ${step >= 1 ? 'text-blue-500 font-bold' : 'text-subtext'}`}>
            1. Review Profile
          </span>
          <span className="text-subtext">•</span>
          <span className={`flex items-center gap-1.5 ${step >= 2 ? 'text-blue-500 font-bold' : 'text-subtext'}`}>
            2. Upload Resume
          </span>
          <span className="text-subtext">•</span>
          <span className={`flex items-center gap-1.5 ${step >= 4 ? 'text-blue-500 font-bold' : 'text-subtext'}`}>
            3. AI Skill Mapping
          </span>
          <span className="text-subtext">•</span>
          <span className={`flex items-center gap-1.5 ${step === 5 ? 'text-blue-400 font-bold' : 'text-subtext'}`}>
            4. Ready
          </span>
        </div>

        {/* STEP 1: Review & Edit Profile */}
        {step === 1 && (
          <div className="p-6 max-h-[65vh] overflow-y-auto space-y-5 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-heading">Review Student Information</h3>
                <p className="text-xs text-subtext">Ensure your academic, contact, and technical credentials are up to date.</p>
              </div>
              <Edit3 className="w-5 h-5 text-blue-400" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-subtext font-medium block mb-1">Full Candidate Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-bold"
                />
              </div>

              <div>
                <label className="text-xs text-subtext font-medium block mb-1">College / University *</label>
                <input
                  type="text"
                  value={profile.institutionName}
                  onChange={(e) => setProfile({
                    ...profile,
                    institutionName: e.target.value,
                    college: e.target.value,
                  })}
                  placeholder="e.g. IIT Bombay"
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-bold"
                />
              </div>

              <div>
                <label className="text-xs text-subtext font-medium block mb-1">Degree / Program</label>
                <input
                  type="text"
                  value={profile.degree}
                  onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
                  placeholder="e.g. B.Tech Computer Science"
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-bold"
                />
              </div>

              <div>
                <label className="text-xs text-subtext font-medium block mb-1">CGPA / Score</label>
                <input
                  type="text"
                  value={profile.cgpa}
                  onChange={(e) => setProfile({ ...profile, cgpa: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-bold"
                />
              </div>

              <div>
                <label className="text-xs text-subtext font-medium block mb-1">Target Role</label>
                <input
                  type="text"
                  value={profile.careerGoal}
                  onChange={(e) => setProfile({ ...profile, careerGoal: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-bold"
                />
              </div>
            </div>

            {/* Technical Skills Edit */}
            <div>
              <label className="text-xs text-subtext font-medium block mb-1.5">Technical Stack & Core Skills</label>
              <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                {profile.technicalSkills.map((sk, idx) => (
                  <span key={idx} className="text-xs px-2.5 py-1 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold flex items-center gap-1">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                onClick={() => setStep(2)}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20"
              >
                Proceed to Resume Upload <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Resume File Upload */}
        {step === 2 && (
          <div className="p-6 max-h-[65vh] overflow-y-auto space-y-6 animate-fadeIn">
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-heading">Upload Latest Resume Document</h3>
              <p className="text-xs text-subtext">Upload your PDF, DOC, or DOCX resume to extract technical credentials with HireMe AI.</p>
            </div>

            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileChange(e.dataTransfer.files[0]);
                }
              }}
              className="border-2 border-dashed border-slate-300 dark:border-white/20 rounded-3xl p-8 text-center space-y-4 hover:border-blue-500/60 transition-all bg-slate-50/50 dark:bg-white/[0.02]"
            >
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 mx-auto">
                <FileUp className="w-7 h-7" />
              </div>

              <div>
                <p className="text-xs font-bold text-heading">Drag and drop your resume file here</p>
                <p className="text-[11px] text-subtext mt-1">Supports PDF, DOC, DOCX (Max size: 10MB)</p>
              </div>

              <input
                type="file"
                accept=".pdf,.doc,.docx"
                id="resume-modal-input"
                className="hidden"
                onChange={(e) => e.target.files && handleFileChange(e.target.files[0])}
              />
              <label
                htmlFor="resume-modal-input"
                className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer transition-all shadow-md shadow-blue-500/20"
              >
                Browse Document
              </label>
            </div>

            {/* Upload Error Alert */}
            {uploadError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Selected File & Progress Bar */}
            {selectedFile && (
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-blue-500" />
                    <div>
                      <p className="text-xs font-bold text-heading">{selectedFile.name}</p>
                      <p className="text-[10px] text-subtext">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  </div>
                  {uploadProgress === 100 && (
                    <span className="text-xs font-bold text-blue-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Ready for AI Analysis
                    </span>
                  )}
                </div>

                {isUploading && (
                  <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                  </div>
                )}
              </div>
            )}

            {/* Action Bar */}
            <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-white/10">
              <button onClick={() => setStep(1)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-subtext text-xs font-bold">
                Back
              </button>
              <button
                onClick={handleStartAIParsing}
                disabled={!selectedFile || uploadProgress < 100}
                className={`px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
                  selectedFile && uploadProgress === 100
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/25'
                    : 'bg-slate-300 dark:bg-white/10 text-subtext cursor-not-allowed'
                }`}
              >
                Analyze with HireMe AI <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: AI Processing Animation */}
        {step === 3 && (
          <div className="p-12 text-center space-y-6 my-4 animate-fadeIn">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 via-cyan-400 to-purple-600 p-1 mx-auto animate-spin">
              <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-blue-400">
                <Brain className="w-8 h-8 animate-pulse" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-extrabold text-heading">{parsingStepText}</h3>
              <p className="text-xs text-subtext mt-1">HireMe AI parser is extracting technical skills, education & experience credentials...</p>
            </div>
            <div className="w-64 bg-slate-200 dark:bg-white/10 h-2 rounded-full mx-auto overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-400 h-full rounded-full animate-pulse w-4/5" />
            </div>
          </div>
        )}

        {/* STEP 4: AI Skill Mapping & Extracted Data Verification */}
        {step === 4 && parsedData?.match && (
          <JobMatchReview
            applicationId={applicationId}
            match={parsedData.match}
            opportunity={opportunity}
            setCurrentPage={setCurrentPage ? (page) => { onClose?.(); setCurrentPage(page); } : undefined}
            onConfirm={() => setStep(5)}
            onReupload={() => setStep(2)}
          />
        )}

        {step === 4 && parsedData && !parsedData.match && (
          <div className="p-6 max-h-[65vh] overflow-y-auto space-y-5 animate-fadeIn">
            {/* Skill Match Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 border border-blue-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">
                  {parsedData.skillMapping.matchVerdict}
                </span>
                <h3 className="text-base font-black text-heading mt-1">
                  {parsedData.skillMapping.matchPercentage}% Skill Match vs {opportunity?.title || 'Job Requirements'}
                </h3>
              </div>
              <div className="text-2xl font-black text-blue-400">
                {parsedData.skillMapping.matchPercentage}%
              </div>
            </div>

            {/* Skill Mapping Matrix: Matched vs Gaps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Matched Skills */}
              <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 space-y-2">
                <h4 className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Verified Matched Skills ({parsedData.skillMapping.matchedSkills.length})
                </h4>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {parsedData.skillMapping.matchedSkills.map((sk, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-xl bg-blue-500/20 text-blue-300 font-bold flex items-center gap-1">
                      ✓ {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Skills / Gaps */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-2">
                <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> Skill Delta / Gaps ({parsedData.skillMapping.missingSkills.length})
                </h4>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {parsedData.skillMapping.missingSkills.length === 0 ? (
                    <span className="text-xs text-emerald-400">No skill gaps! You match all requirements.</span>
                  ) : (
                    parsedData.skillMapping.missingSkills.map((sk, i) => (
                      <button
                        key={i}
                        onClick={() => handleAddMissingSkill(sk)}
                        className="text-xs px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-bold hover:bg-amber-500/30 transition-all flex items-center gap-1"
                        title="Click to manually verify you possess this skill"
                      >
                        + Verify {sk}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Manually Add / Correct Extracted Skill */}
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2">
              <label className="text-xs font-bold text-heading block">Add / Correct Extracted Technical Skill</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="e.g. Docker, PyTorch, Kubernetes"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  className="flex-1 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs text-heading"
                />
                <button
                  onClick={() => handleAddMissingSkill(newSkillInput)}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                >
                  Add Skill
                </button>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-white/10">
              <button onClick={() => setStep(2)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-subtext text-xs font-bold">
                Re-upload Resume
              </button>
              <button
                onClick={() => setStep(5)}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20"
              >
                Confirm Profile & Skill Verification <CheckCircle2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: Assessment Ready State */}
        {step === 5 && (
          <div className="p-8 text-center space-y-5 animate-fadeIn my-4">
            <div className="w-16 h-16 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                100% Verification Complete
              </span>
              <h3 className="text-xl font-black text-heading mt-2">
                Candidate Profile & AI Skill Matrix Analyzed!
              </h3>
              <p className="text-xs text-subtext max-w-md mx-auto mt-1">
                Your resume and profile credentials for <strong className="text-heading">{opportunity?.title}</strong> @ {opportunity?.company} are verified and cached for your AI Assessment.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 max-w-md mx-auto text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-subtext">Verified Skill Coverage:</span>
                <span className="font-bold text-emerald-500">{parsedData?.skillMapping?.matchPercentage ?? 0}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-subtext">Resume File Parsed:</span>
                <span className="font-bold text-heading">{selectedFile?.name || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-subtext">Candidate Status:</span>
                <span className="font-bold text-blue-500">Assessment Ready</span>
              </div>
            </div>

            <div className="pt-4 flex justify-center gap-3">
              <button
                onClick={() => {
                  if (applicationId) {
                    setShowAssessment(true);
                  } else if (!isMockMode()) {
                    setApiError('Complete resume upload first');
                  } else {
                    setApplicationId('demo');
                    setShowAssessment(true);
                  }
                }}
                disabled={!applicationId && !isMockMode()}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-black text-xs transition-all shadow-xl shadow-blue-500/25 flex items-center gap-2 disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" /> Start AI Assessment (MCQ + Coding + Interview)
              </button>
            </div>
            {apiError && (
              <p className="text-xs text-amber-400 text-center">{apiError}</p>
            )}
          </div>
        )}
    </AnimatedModalShell>
  );
}
