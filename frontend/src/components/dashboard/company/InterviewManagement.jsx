import React, { useState } from 'react';
import {
  Calendar, Clock, User, Video, Plus, CheckCircle2, MessageSquare,
  Award, Sparkles, Send, X, FileText
} from 'lucide-react';
import { CANDIDATES_PIPELINE } from '../../../data/companyMockData';

export default function InterviewManagement({ setSelectedCandidate }) {
  const [candidates, setCandidates] = useState(CANDIDATES_PIPELINE);
  const [scheduleModalCand, setScheduleModalCand] = useState(null);
  const [feedbackModalCand, setFeedbackModalCand] = useState(null);

  // Schedule modal form state
  const [scheduleForm, setScheduleForm] = useState({
    type: 'Technical Deep Dive & Coding',
    interviewer: 'Priya Sundaram (Head of Campus Talent)',
    date: '2026-09-18',
    time: '14:00',
    meetingLink: 'https://meet.google.com/hiring-session'
  });
  const [scheduleSuccess, setScheduleSuccess] = useState(false);

  // Feedback form state
  const [feedbackForm, setFeedbackForm] = useState({
    score: 90,
    notes: 'Strong analytical skills on data structures and system architecture.',
    decision: 'Proceeding to Next Round'
  });
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const interviewCandidates = candidates.filter(c => c.stage === 'Interview' || c.interviewDetails);

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    setCandidates(prev =>
      prev.map(c => {
        if (c.id === scheduleModalCand.id) {
          return {
            ...c,
            stage: 'Interview',
            interviewDetails: {
              type: scheduleForm.type,
              interviewer: scheduleForm.interviewer,
              scheduledTime: `${scheduleForm.date} at ${scheduleForm.time}`,
              meetingLink: scheduleForm.meetingLink,
              score: 0,
              notes: 'Pending feedback',
              decision: 'Scheduled'
            }
          };
        }
        return c;
      })
    );
    setScheduleSuccess(true);
    setTimeout(() => {
      setScheduleSuccess(false);
      setScheduleModalCand(null);
    }, 1800);
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    setCandidates(prev =>
      prev.map(c => {
        if (c.id === feedbackModalCand.id) {
          return {
            ...c,
            interviewDetails: {
              ...c.interviewDetails,
              score: parseInt(feedbackForm.score),
              notes: feedbackForm.notes,
              decision: feedbackForm.decision
            }
          };
        }
        return c;
      })
    );
    setFeedbackSuccess(true);
    setTimeout(() => {
      setFeedbackSuccess(false);
      setFeedbackModalCand(null);
    }, 1800);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-7 h-7 text-cyan-500" /> Interview Management & Evaluation
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Schedule technical rounds, video interviews, manage candidate scorecards & hiring decisions
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          Scheduled Interviews: <strong>{interviewCandidates.length}</strong>
        </div>
      </div>

      {/* Scheduled Interviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {interviewCandidates.map((cand) => (
          <div
            key={cand.id}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                    {cand.interviewDetails?.type || 'Technical Round'}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{cand.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Applied: {cand.appliedRole}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                  Score: {cand.interviewDetails?.score || 0}/100
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Interviewer: <strong>{cand.interviewDetails?.interviewer}</strong></span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Time: <strong>{cand.interviewDetails?.scheduledTime}</strong></span>
                </p>
                <p className="flex items-center gap-2">
                  <Video className="w-3.5 h-3.5 text-cyan-500" />
                  <a
                    href={cand.interviewDetails?.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline"
                  >
                    Google Meet Room →
                  </a>
                </p>
              </div>

              {cand.interviewDetails?.notes && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <strong className="font-bold block text-slate-900 dark:text-white">Interviewer Feedback & Notes:</strong>
                  <p className="italic">"{cand.interviewDetails.notes}"</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setSelectedCandidate(cand)}
                className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:underline"
              >
                View Resume
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setScheduleModalCand(cand)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
                >
                  Reschedule
                </button>
                <button
                  onClick={() => setFeedbackModalCand(cand)}
                  className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-600/20"
                >
                  Score & Decision
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Schedule Interview Modal */}
      {scheduleModalCand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative">
            <button onClick={() => setScheduleModalCand(null)} className="absolute right-5 top-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Schedule Interview</h2>
              <p className="text-xs text-slate-500 mt-1">Candidate: {scheduleModalCand.name} ({scheduleModalCand.appliedRole})</p>
            </div>

            {scheduleSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
                <p className="text-xs font-bold text-emerald-600">Interview Scheduled & Candidate Notified!</p>
              </div>
            ) : (
              <form onSubmit={handleScheduleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Interview Round Type</label>
                  <input
                    type="text"
                    value={scheduleForm.type}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Interviewer Name</label>
                  <input
                    type="text"
                    value={scheduleForm.interviewer}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, interviewer: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-medium"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Date</label>
                    <input
                      type="date"
                      value={scheduleForm.date}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-medium"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Time</label>
                    <input
                      type="time"
                      value={scheduleForm.time}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setScheduleModalCand(null)} className="px-4 py-2 text-xs font-semibold">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-600 text-white font-bold text-xs shadow-md">Confirm Schedule</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Score & Feedback Modal */}
      {feedbackModalCand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative">
            <button onClick={() => setFeedbackModalCand(null)} className="absolute right-5 top-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Interview Evaluation & Score</h2>
              <p className="text-xs text-slate-500 mt-1">Candidate: {feedbackModalCand.name}</p>
            </div>

            {feedbackSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
                <p className="text-xs font-bold text-emerald-600">Evaluation Saved & Candidate Record Updated!</p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Interview Score (0 - 100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={feedbackForm.score}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, score: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-bold text-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Interviewer Feedback Notes</label>
                  <textarea
                    rows={3}
                    value={feedbackForm.notes}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Hiring Decision</label>
                  <select
                    value={feedbackForm.decision}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, decision: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-semibold"
                  >
                    <option value="Proceeding to Next Round">Proceeding to Next Round</option>
                    <option value="Recommend Hire / Issue Offer">Recommend Hire / Issue Offer</option>
                    <option value="Reject">Reject</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setFeedbackModalCand(null)} className="px-4 py-2 text-xs font-semibold">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-md">Save Evaluation</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
