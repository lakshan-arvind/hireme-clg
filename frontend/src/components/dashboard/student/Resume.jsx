import React, { useState, useEffect, useCallback } from 'react';
import {
  FileText, Download, Sparkles, CheckCircle2,
  AlertCircle, RefreshCw, FileUp, Award, Eye, Loader2
} from 'lucide-react';
import { mergeStudentDisplay } from '../../../utils/studentProfile';
import { validateFile } from '../../../utils/validation';
import { logAuditEvent, AuditActions } from '../../../services/auditService';
import { uploadResume, getResume, reanalyzeResume } from '../../../services/resumeService';
import { useAuth } from '../../../context/AuthContext';

export default function Resume() {
  const { user } = useAuth();
  const student = mergeStudentDisplay(user);
  const studentId = student.id;
  const targetRole = student.careerGoal?.role || 'Software Engineer';

  const [activeTab, setActiveTab] = useState('preview');
  const [atsScore, setAtsScore] = useState(84);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [fileDownloadUrl, setFileDownloadUrl] = useState(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [highlights, setHighlights] = useState([
    'Action verbs density: 92%',
    'Quantifiable achievements included',
  ]);
  const [improvements, setImprovements] = useState([
    'Missing keyword: "Docker Containerization"',
    'Add 1 more system design project',
  ]);
  const [suggestedKeywords, setSuggestedKeywords] = useState([
    'Kubernetes', 'CI/CD Pipelines', 'REST APIs', 'PyTorch', 'System Architecture', 'Agile',
  ]);
  const [parsedSkills, setParsedSkills] = useState([]);
  const [sections, setSections] = useState({
    summary: 'Driven B.Tech Computer Science student specializing in AI/ML with hands-on experience in PyTorch, React, and FastAPI. Proven track record in hackathons and open-source contributions.',
    education: [
      { degree: 'B.Tech Computer Science & Engineering', institute: 'IIT Bombay', duration: '2022 - 2026', cgpa: '8.7/10.0' }
    ],
    experience: [
      { role: 'AI Engineering Intern', company: 'TechCorp Labs', duration: 'May 2025 - Jul 2025', desc: 'Built real-time document extraction pipelines using PyTorch and FastAPI. Improved OCR accuracy by 14%.' }
    ],
    projects: [
      { title: 'HireMe AI Career Agent', tech: 'React, Python, Tailwind', desc: 'Architected automated skill-matching engine for 10k+ candidates.' },
      { title: 'MediScan AI', tech: 'PyTorch, OpenCV', desc: 'Deep learning model for x-ray anomaly detection with 96% accuracy.' }
    ]
  });

  const applyAnalysis = useCallback((result) => {
    if (result.sections) setSections(result.sections);
    if (result.atsScore) setAtsScore(result.atsScore);
    if (result.highlights?.length) setHighlights(result.highlights);
    if (result.improvements?.length) setImprovements(result.improvements);
    if (result.suggestedKeywords?.length) setSuggestedKeywords(result.suggestedKeywords);
    if (result.skills?.length) setParsedSkills(result.skills);
    if (result.fileMeta?.url) {
      setFilePreviewUrl(result.fileMeta.url);
      setShowPdfPreview(false);
    }
    if (result.fileMeta?.downloadUrl) setFileDownloadUrl(result.fileMeta.downloadUrl);
    else if (result.fileMeta?.url) setFileDownloadUrl(result.fileMeta.url);
    if (result.fileMeta?.name) setUploadedFileName(result.fileMeta.name);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const existing = await getResume(studentId);
        if (!cancelled && existing?.fileMeta) {
          applyAnalysis(existing);
        }
      } catch {
        // keep default demo content
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [studentId, applyAnalysis]);

  const handleReAnalyze = async () => {
    setIsAnalyzing(true);
    setUploadError('');
    try {
      const result = await reanalyzeResume(studentId, targetRole);
      applyAnalysis(result);
      setUploadSuccess('ATS score updated from latest resume analysis.');
    } catch (err) {
      setUploadError(err.message || 'Re-analysis failed. Ensure backend is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    setUploadError('');
    setUploadSuccess('');
    const err = validateFile(file, { allowedTypes: ['pdf', 'doc', 'docx'] });
    if (err) {
      setUploadError(err);
      e.target.value = '';
      return;
    }

    setIsUploading(true);
    try {
      const result = await uploadResume(file, studentId, targetRole);
      applyAnalysis(result);
      logAuditEvent({
        user: student.name,
        role: 'student',
        action: AuditActions.RESUME_UPLOAD,
        entity: file.name,
        status: 'Success',
      });
      setUploadSuccess(
        result.offline
          ? `${file.name} uploaded locally (backend offline — using mock parser).`
          : `${file.name} uploaded and analyzed by AI. ATS score: ${result.atsScore}%`
      );
      setActiveTab('preview');
    } catch (uploadErr) {
      setUploadError(uploadErr.message || 'Upload failed. Start the backend and try again.');
      logAuditEvent({
        user: student.name,
        role: 'student',
        action: AuditActions.RESUME_UPLOAD,
        entity: file.name,
        status: 'Failed',
      });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-subtext gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading resume data…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-500" />
            Resume & ATS Optimization
          </h2>
          <p className="text-sm text-subtext mt-1">
            Upload your PDF resume — the backend AI parser extracts sections, skills, and ATS score.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReAnalyze}
            disabled={isAnalyzing || !filePreviewUrl}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 font-semibold text-sm transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            {isAnalyzing ? 'Analyzing ATS...' : 'Re-check ATS Score'}
          </button>
          {filePreviewUrl && (
            <>
              <button
                type="button"
                onClick={() => setShowPdfPreview(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-heading font-semibold text-sm transition-all border border-slate-200 dark:border-white/10"
              >
                <Eye className="w-4 h-4" />
                Preview PDF
              </button>
              <a
                href={fileDownloadUrl || filePreviewUrl}
                download={uploadedFileName || 'resume'}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all shadow-lg shadow-blue-500/20"
              >
                <Download className="w-4 h-4" />
                Download
              </a>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 p-1.5 glass-panel border border-slate-200 dark:border-white/10 rounded-xl w-fit">
            {['preview', 'edit', 'upload'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === tab ? 'bg-blue-600 text-white shadow-md' : 'text-subtext hover:text-heading'
                }`}
              >
                {tab === 'preview' ? 'Resume Preview' : tab === 'edit' ? 'Edit Content' : 'Upload PDF'}
              </button>
            ))}
          </div>

          {activeTab === 'preview' && (
            <div className="space-y-4">
              {filePreviewUrl && showPdfPreview && (
                <div className="glass-card rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
                  <div className="px-4 py-2 bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-heading flex items-center gap-2">
                      <Eye className="w-3.5 h-3.5 text-blue-500" />
                      Preview: {uploadedFileName}
                    </span>
                    <button type="button" onClick={() => setShowPdfPreview(false)} className="text-xs text-subtext hover:text-heading">
                      Close preview
                    </button>
                  </div>
                  <iframe
                    title="Resume PDF Preview"
                    src={filePreviewUrl}
                    className="w-full h-[420px] bg-white"
                  />
                </div>
              )}

              <div className="glass-card p-8 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F19] text-slate-800 dark:text-slate-100 shadow-xl space-y-6">
                <div className="text-center border-b border-slate-200 dark:border-white/10 pb-6">
                  <h1 className="text-2xl font-black text-heading tracking-tight">{student.name}</h1>
                  <p className="text-sm font-medium text-blue-500 mt-1">{targetRole}</p>
                  <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-subtext mt-3">
                    <span>{student.email}</span> •
                    <span>{student.phone}</span> •
                    <span>{student.location}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-subtext uppercase tracking-widest border-b border-slate-200 dark:border-white/10 pb-1 mb-2">
                    Professional Summary
                  </h3>
                  <p className="text-xs leading-relaxed text-subtext">{sections.summary}</p>
                </div>

                {parsedSkills.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold text-subtext uppercase tracking-widest border-b border-slate-200 dark:border-white/10 pb-1 mb-2">
                      AI-Extracted Skills
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {parsedSkills.map((skill) => (
                        <span key={skill} className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-semibold">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-bold text-subtext uppercase tracking-widest border-b border-slate-200 dark:border-white/10 pb-1 mb-3">Education</h3>
                  {sections.education.map((edu, idx) => (
                    <div key={idx} className="flex justify-between items-start text-xs mb-2">
                      <div>
                        <p className="font-bold text-heading">{edu.degree}</p>
                        <p className="text-subtext">{edu.institute}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-subtext">{edu.duration}</p>
                        <p className="font-medium text-blue-500">CGPA: {edu.cgpa}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="text-xs font-bold text-subtext uppercase tracking-widest border-b border-slate-200 dark:border-white/10 pb-1 mb-3">Experience</h3>
                  {sections.experience.map((exp, idx) => (
                    <div key={idx} className="space-y-1 mb-3 text-xs">
                      <div className="flex justify-between items-center font-bold text-heading">
                        <span>{exp.role} — <span className="text-blue-500 font-normal">{exp.company}</span></span>
                        <span className="text-subtext text-[11px] font-normal">{exp.duration}</span>
                      </div>
                      <p className="text-subtext leading-relaxed">{exp.desc}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="text-xs font-bold text-subtext uppercase tracking-widest border-b border-slate-200 dark:border-white/10 pb-1 mb-3">Projects</h3>
                  {sections.projects.map((proj, idx) => (
                    <div key={idx} className="space-y-1 mb-3 text-xs">
                      <div className="flex justify-between items-center font-bold text-heading">
                        <span>{proj.title}</span>
                        <span className="text-subtext text-[10px] font-mono bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded">{proj.tech}</span>
                      </div>
                      <p className="text-subtext leading-relaxed">{proj.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'edit' && (
            <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-heading">Edit Summary</h3>
              <textarea
                value={sections.summary}
                onChange={(e) => setSections({ ...sections, summary: e.target.value })}
                rows={4}
                className="w-full text-xs p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-heading focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="glass-card p-10 rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/20 text-center space-y-4">
              <FileUp className="w-12 h-12 text-blue-500 mx-auto" />
              <div>
                <h3 className="text-base font-bold text-heading">Upload Latest Resume (PDF/DOCX)</h3>
                <p className="text-xs text-subtext mt-1">File is sent to the FastAPI backend for AI parsing and ATS scoring.</p>
              </div>
              {uploadError && (
                <p className="text-xs text-rose-500 flex items-center justify-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> {uploadError}</p>
              )}
              {uploadSuccess && (
                <p className="text-xs text-emerald-500 flex items-center justify-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> {uploadSuccess}</p>
              )}
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" id="resume-file-input" onChange={handleFileUpload} disabled={isUploading} />
              <label htmlFor="resume-file-input" className={`inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer hover:bg-blue-500 transition-all ${isUploading ? 'opacity-60 pointer-events-none' : ''}`}>
                {isUploading ? 'Uploading & Analyzing…' : 'Select File'}
              </label>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-heading flex items-center justify-between">
              <span>ATS Compatibility</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </h3>

            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 flex items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 p-1 text-white">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                  <span className="text-2xl font-black">{atsScore}</span>
                  <span className="text-xs font-normal opacity-70">%</span>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-500 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> AI analysis for {targetRole}
                </p>
                <p className="text-xs text-subtext mt-1">
                  {filePreviewUrl ? 'Based on your uploaded resume.' : 'Upload a resume to run AI analysis.'}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 dark:border-white/10 pt-4 space-y-3">
              <p className="text-xs font-bold text-heading uppercase tracking-wider">Analysis Highlights</p>
              <div className="space-y-2">
                {highlights.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-xs text-emerald-500">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
                {improvements.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-xs text-amber-400">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
            <h3 className="text-xs font-bold text-subtext uppercase tracking-widest flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> Suggested Keywords
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {suggestedKeywords.map((kw) => (
                <span key={kw} className="text-xs px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 font-medium">
                  + {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
