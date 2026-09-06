import React, { useState } from 'react';
import {
  Users, Star, Calendar, MessageSquare, CheckCircle2, ShieldCheck, Sparkles,
  Clock, Plus, UserCheck, Check, Send, Award, Video
} from 'lucide-react';
import { ENHANCED_MENTORS, STUDENT } from '../../../data/studentMockData';

export default function Mentorship() {
  const [activeTab, setActiveTab] = useState('discovery'); // 'discovery', 'active', 'sessions'
  const [mentors] = useState(ENHANCED_MENTORS);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [mentorshipType, setMentorshipType] = useState('Technical Mentorship');
  const [requestMessage, setRequestMessage] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const [upcomingSessions, setUpcomingSessions] = useState([
    { id: 's1', mentor: 'Dr. Sarah Vance', company: 'Google India', topic: 'System Design Architecture & Skill-Gap Bridge', date: 'Tomorrow at 4:00 PM IST', mode: 'Google Meet', status: 'Confirmed' },
    { id: 's2', mentor: 'Ravi Shankar', company: 'AWS', topic: 'Cloud Microservices & PyTorch Deployment', date: 'Thursday at 6:00 PM IST', mode: 'Zoom', status: 'Scheduled' }
  ]);

  const handleBookSession = (e) => {
    e.preventDefault();
    if (!selectedMentor) return;
    setBookingSuccess(true);
    setUpcomingSessions([
      ...upcomingSessions,
      {
        id: `s_${Date.now()}`,
        mentor: selectedMentor.name,
        company: selectedMentor.company,
        topic: `${mentorshipType} - ${requestMessage || 'General Interview & Portfolio Guidance'}`,
        date: selectedMentor.availability[0] || 'Tomorrow 4:00 PM IST',
        mode: 'Google Meet',
        status: 'Confirmed'
      }
    ]);

    setTimeout(() => {
      setBookingSuccess(false);
      setSelectedMentor(null);
      setRequestMessage('');
      setActiveTab('sessions');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-pink-600/10 via-purple-500/10 to-indigo-600/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-pink-500/10 text-pink-400 border border-pink-500/20">
              AI Skill-Matched Mentorship Engine
            </span>
            <span className="text-xs text-subtext font-mono">• 100% Industry Vetted</span>
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1 flex items-center gap-2">
            <Users className="w-6 h-6 text-pink-500" />
            1:1 Industry Mentorship & Session Scheduling
          </h2>
          <p className="text-xs text-subtext mt-1">
            Connect directly with verified tech leads & hiring managers from Google, AWS, and top AI product firms.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3 overflow-x-auto">
        {[
          { id: 'discovery', label: 'Mentor Discovery & AI Matches' },
          { id: 'sessions', label: `Upcoming Sessions (${upcomingSessions.length})` },
          { id: 'active', label: 'Active Mentorship Dashboard' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-pink-600 text-white shadow-lg shadow-pink-500/20'
                : 'text-subtext hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: MENTOR DISCOVERY & AI MATCHES */}
      {activeTab === 'discovery' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fadeIn">
          {mentors.map((m) => (
            <div key={m.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 hover:border-pink-500/40 transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-black text-base flex-shrink-0 shadow-md">
                    {m.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-heading text-sm truncate">{m.name}</h3>
                    <p className="text-xs text-blue-400 font-semibold truncate">{m.role} @ {m.company}</p>
                    <p className="text-[11px] text-subtext truncate">{m.experience} Experience • {m.mentees} Mentees</p>
                  </div>
                </div>

                {/* AI Match Explanation Badge */}
                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300 space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Why this mentor?
                  </p>
                  <p className="text-[11px] leading-relaxed">{m.aiMatchReason}</p>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="flex items-center gap-1 font-bold text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-current" /> {m.rating} ({m.reviewsCount} Reviews)
                  </span>
                  <span className="text-emerald-400 font-bold">{m.price}</span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {m.skills.map((sk, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-subtext">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setSelectedMentor(m)}
                className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-pink-500/20"
              >
                <Calendar className="w-3.5 h-3.5" /> Request 1:1 Mentorship Session
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB: UPCOMING SESSIONS */}
      {activeTab === 'sessions' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingSessions.map((s) => (
              <div key={s.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {s.status}
                    </span>
                    <h4 className="font-bold text-heading text-sm mt-1">{s.mentor} ({s.company})</h4>
                  </div>
                  <span className="text-xs font-mono font-bold text-blue-400">{s.mode}</span>
                </div>

                <p className="text-xs text-subtext leading-relaxed font-medium">Topic: {s.topic}</p>

                <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-200 dark:border-white/10">
                  <span className="text-amber-400 font-semibold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {s.date}
                  </span>
                  <button
                    onClick={() => alert(`Launching video meeting link for session with ${s.mentor}...`)}
                    className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 shadow"
                  >
                    <Video className="w-3.5 h-3.5 text-white" /> Join Video Call
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ACTIVE MENTORSHIP DASHBOARD */}
      {activeTab === 'active' && (
        <div className="glass-card p-6 rounded-3xl border border-pink-500/30 space-y-4 bg-white/90 dark:bg-[#0B0F19]/90 animate-fadeIn">
          <div className="flex items-center gap-3">
            <UserCheck className="w-6 h-6 text-pink-400" />
            <div>
              <h3 className="text-base font-bold text-heading">Primary Assigned Mentor: Dr. Sarah Vance</h3>
              <p className="text-xs text-subtext">Principal AI Technical Lead @ Google India • 1:1 System Design & Placement Track</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-pink-500/10 border border-pink-500/20 space-y-2 text-xs">
            <p className="font-bold text-pink-300">Recommended Mentorship Roadmap Actions:</p>
            <p className="text-subtext">1. Complete System Design for Engineers bootcamp on Coursera.</p>
            <p className="text-subtext">2. Schedule 30-min mock architecture review on Thursday.</p>
          </div>
        </div>
      )}

      {/* BOOKING MODAL */}
      {selectedMentor && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleBookSession} className="glass-card max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 bg-white dark:bg-[#0E1322] text-heading">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-sm font-bold">Request Mentorship with {selectedMentor.name}</h3>
              <button type="button" onClick={() => setSelectedMentor(null)} className="text-subtext hover:text-heading">✕</button>
            </div>

            {bookingSuccess ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="text-base font-bold">Mentorship Session Requested!</h4>
                <p className="text-xs text-subtext">Calendar invite dispatched to {selectedMentor.name}.</p>
              </div>
            ) : (
              <>
                <div>
                  <label className="text-xs text-subtext font-medium block mb-1">Select Mentorship Type</label>
                  <select
                    value={mentorshipType}
                    onChange={(e) => setMentorshipType(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-bold"
                  >
                    <option value="Technical Mentorship">Technical Mentorship (System Design & Code)</option>
                    <option value="Career Mentorship">Career Mentorship (Placement Strategy & Resume)</option>
                    <option value="Project Mentorship">Project Mentorship (Capstone Guidance)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-subtext font-medium block mb-1">Select Available Time Slot</label>
                  <select className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading">
                    {selectedMentor.availability.map((slot, i) => (
                      <option key={i} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-subtext font-medium block mb-1">Message / Specific Topics</label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Guidance on bridging System Design gap for Google role..."
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setSelectedMentor(null)} className="flex-1 py-2 rounded-xl bg-slate-200 dark:bg-white/5 text-subtext text-xs font-bold">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 py-2 rounded-xl bg-pink-600 text-white text-xs font-bold shadow-md shadow-pink-500/20">
                    Confirm Request ({selectedMentor.price})
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
