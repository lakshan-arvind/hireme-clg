import React, { useState } from 'react';
import {
  Users, Search, Plus, Calendar, Clock, MessageSquare, CheckCircle2,
  Star, UserCheck, Sparkles, Send, X, Shield
} from 'lucide-react';

export default function FacultyMentorship() {
  const [activeTab, setActiveTab] = useState('sessions'); // 'sessions' | 'offer' | 'discover'

  const [sessions, setSessions] = useState([
    {
      id: 'ms_1',
      mentee: 'Prof. Ankit Verma (Assistant Professor, VNIT Nagpur)',
      topic: 'Research Methodology & Grant Writing for DST Proposals',
      date: 'Sep 18, 2026',
      time: '4:00 PM IST',
      status: 'Scheduled',
      mode: 'Zoom Video Call'
    },
    {
      id: 'ms_2',
      mentee: 'Dr. Neha Kapoor (Postdoc Fellow, IISc Bangalore)',
      topic: 'Scaling Distributed Transformer Training on GPU Clusters',
      date: 'Sep 10, 2026',
      time: '2:30 PM IST',
      status: 'Completed',
      mode: 'Google Meet',
      feedbackGiven: true,
      rating: 5
    }
  ]);

  const [discoverMentors, setDiscoverMentors] = useState([
    {
      id: 'dm_1',
      name: 'Dr. Arvind Swaminathan',
      title: 'Chief Scientist, Microsoft Research India',
      expertise: ['AI Systems', 'Patenting Research', 'Industrial R&D'],
      availability: '2 slots / month'
    },
    {
      id: 'dm_2',
      name: 'Prof. Sunita Sarawagi',
      title: 'Chair Professor, IIT Bombay',
      expertise: ['Information Extraction', 'ML for Graphs'],
      availability: '1 slot / month'
    }
  ]);

  // Modals state
  const [feedbackModalSession, setFeedbackModalSession] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Offer mentorship profile state
  const [offerProfile, setOfferProfile] = useState({
    slotsPerWeek: '2 Hours / Week',
    topics: 'Academic Research, PhD Guidance, High-Throughput AI, DST Grants',
    preferredMode: 'Virtual (Zoom / Meet)',
    status: 'Active'
  });
  const [offerSavedSuccess, setOfferSavedSuccess] = useState(false);

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    setSessions(prev =>
      prev.map(s => s.id === feedbackModalSession.id ? { ...s, feedbackGiven: true, rating: feedbackRating } : s)
    );
    setFeedbackSubmitted(true);
    setTimeout(() => {
      setFeedbackSubmitted(false);
      setFeedbackModalSession(null);
      setFeedbackText('');
    }, 2000);
  };

  const handleSaveOfferProfile = (e) => {
    e.preventDefault();
    setOfferSavedSuccess(true);
    setTimeout(() => setOfferSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-cyan-500" /> Faculty Mentorship Hub
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Offer research mentorship to junior faculty, discover senior academic advisors & manage 1:1 sessions
          </p>
        </div>

        <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2">
          {[
            { id: 'sessions', label: `Mentorship Sessions (${sessions.length})` },
            { id: 'offer', label: 'Offer Mentorship' },
            { id: 'discover', label: 'Discover Senior Mentors' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
                activeTab === tab.id
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SESSIONS TAB */}
      {activeTab === 'sessions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sessions.map((sess) => (
              <div
                key={sess.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                      {sess.mentee}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      sess.status === 'Scheduled'
                        ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {sess.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{sess.topic}</h3>

                  <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{sess.date} at {sess.time}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                      <span>{sess.mode}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  {sess.status === 'Completed' ? (
                    sess.feedbackGiven ? (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Feedback Submitted ({sess.rating}/5 ★)
                      </span>
                    ) : (
                      <button
                        onClick={() => setFeedbackModalSession(sess)}
                        className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-600/20"
                      >
                        Provide Session Feedback
                      </button>
                    )
                  ) : (
                    <button className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                      Join Virtual Room
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OFFER MENTORSHIP TAB */}
      {activeTab === 'offer' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm max-w-3xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-cyan-500" /> Configure Mentorship Availability
            </h2>
            {offerSavedSuccess && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-3 py-1 rounded-xl">
                <CheckCircle2 className="w-4 h-4" /> Mentorship Profile Saved!
              </span>
            )}
          </div>

          <form onSubmit={handleSaveOfferProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Weekly Time Slots & Commitment
              </label>
              <input
                type="text"
                value={offerProfile.slotsPerWeek}
                onChange={(e) => setOfferProfile({ ...offerProfile, slotsPerWeek: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Mentorship Topics & Domain Guidance
              </label>
              <textarea
                rows={3}
                value={offerProfile.topics}
                onChange={(e) => setOfferProfile({ ...offerProfile, topics: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Preferred Communication Mode
              </label>
              <input
                type="text"
                value={offerProfile.preferredMode}
                onChange={(e) => setOfferProfile({ ...offerProfile, preferredMode: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/30"
              >
                Update Mentorship Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DISCOVER SENIOR MENTORS TAB */}
      {activeTab === 'discover' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {discoverMentors.map((mentor) => (
            <div
              key={mentor.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{mentor.name}</h3>
                <p className="text-xs text-cyan-600 dark:text-cyan-400 font-semibold">{mentor.title}</p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {mentor.expertise.map((exp, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {exp}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">{mentor.availability}</span>
                <button
                  onClick={() => alert(`Mentorship request sent to ${mentor.name}`)}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md shadow-cyan-600/20"
                >
                  Request Mentorship
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 relative">
            <button
              onClick={() => setFeedbackModalSession(null)}
              className="absolute right-5 top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Provide Session Feedback</h2>

            {feedbackSubmitted ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
                <p className="text-xs font-bold text-emerald-600">Feedback Saved!</p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFeedbackRating(star)}
                        className={`text-xl ${star <= feedbackRating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Feedback Comments</label>
                  <textarea
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Share feedback on discussion outcomes..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md shadow-cyan-600/20"
                >
                  Submit Feedback
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
