import React, { useState } from 'react';
import {
  Calendar, Mic, Clock, MapPin, CheckCircle2, Plus, Sparkles, Send, X, Award
} from 'lucide-react';
import { GUEST_LECTURES as INITIAL_LECTURES } from '../../../data/academicianMockData';

export default function GuestLectures() {
  const [lectures, setLectures] = useState([
    ...INITIAL_LECTURES,
    {
      id: 'gl_03',
      inviter: 'VJTI Mumbai AI Club',
      title: 'Workshop: Model Quantization & TensorRT Deployment',
      date: 'Aug 15, 2026',
      time: '3:00 PM IST',
      mode: 'On-site Auditorium',
      stipend: 'Honorarium ₹10,000',
      status: 'Completed'
    }
  ]);

  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'available' | 'completed' | 'profile'

  // Offer Lecture Profile state
  const [speakerProfile, setSpeakerProfile] = useState({
    bio: 'Senior Professor & HOD with 18+ years experience in Deep Learning, NLP and MLOps.',
    keynoteTopics: 'Scaling Transformer Inference, Responsible AI, Edge AI Deployment',
    preferredFormat: 'Keynote, Executive Masterclass, Hands-on Technical Workshop',
    honorarium: 'Standard Academic / Industry Honorarium'
  });
  const [savedProfileSuccess, setSavedProfileSuccess] = useState(false);

  const availableRequests = [
    {
      id: 'req_01',
      host: 'Vellore Institute of Technology (VIT Vellore)',
      event: 'International AI Summit 2026',
      topic: 'Ethics & Governance in Large Language Models',
      proposedDate: 'Oct 28, 2026',
      mode: 'Hybrid',
      honorarium: '₹20,000 + Air travel'
    },
    {
      id: 'req_02',
      host: 'Tech Mahindra Learning Academy',
      event: 'Enterprise GenAI Upskilling Program',
      topic: 'Building Retrieval-Augmented Generation (RAG) Pipelines',
      proposedDate: 'Nov 05, 2026',
      mode: 'Online (MS Teams)',
      honorarium: '₹30,000'
    }
  ];

  const updateLectureStatus = (id, newStatus) => {
    setLectures(prev =>
      prev.map(l => l.id === id ? { ...l, status: newStatus } : l)
    );
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setSavedProfileSuccess(true);
    setTimeout(() => setSavedProfileSuccess(false), 2500);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Mic className="w-7 h-7 text-amber-500" /> Guest Lectures & Keynotes
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Deliver keynotes, executive masterclasses & technical workshops at academic & industry conferences
          </p>
        </div>

        <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2">
          {[
            { id: 'upcoming', label: 'Upcoming Lectures' },
            { id: 'available', label: 'Available Requests' },
            { id: 'completed', label: 'Completed Lectures' },
            { id: 'profile', label: 'Speaker Profile' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* UPCOMING LECTURES TAB */}
      {activeTab === 'upcoming' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {lectures.filter(l => l.status !== 'Completed').map((gl) => (
            <div
              key={gl.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">{gl.inviter}</span>
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                    {gl.status}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">{gl.title}</h3>

                <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{gl.date} at {gl.time}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{gl.mode}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>{gl.stipend}</span>
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                {gl.status === 'Pending Acceptance' && (
                  <button
                    onClick={() => updateLectureStatus(gl.id, 'Confirmed')}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-md shadow-amber-600/20"
                  >
                    Accept Lecture Invitation
                  </button>
                )}
                <button
                  onClick={() => updateLectureStatus(gl.id, 'Completed')}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Mark as Delivered
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AVAILABLE REQUESTS TAB */}
      {activeTab === 'available' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {availableRequests.map((req) => (
            <div
              key={req.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">{req.host}</span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{req.topic}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Event: {req.event}</p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p><strong>Proposed Date:</strong> {req.proposedDate}</p>
                  <p><strong>Mode:</strong> {req.mode}</p>
                  <p><strong>Honorarium:</strong> {req.honorarium}</p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => {
                    const newLec = {
                      id: `gl_${Date.now()}`,
                      inviter: req.host,
                      title: req.topic,
                      date: req.proposedDate,
                      time: '11:00 AM IST',
                      mode: req.mode,
                      stipend: req.honorarium,
                      status: 'Confirmed'
                    };
                    setLectures([newLec, ...lectures]);
                    setActiveTab('upcoming');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-md shadow-amber-600/20"
                >
                  Accept Lecture Request
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* COMPLETED LECTURES TAB */}
      {activeTab === 'completed' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {lectures.filter(l => l.status === 'Completed').map((gl) => (
            <div
              key={gl.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{gl.inviter}</span>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  Delivered
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{gl.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Date: {gl.date} | {gl.stipend}</p>
            </div>
          ))}
        </div>
      )}

      {/* SPEAKER PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm max-w-3xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Mic className="w-5 h-5 text-amber-500" /> Speaker & Keynote Offer Profile
            </h2>
            {savedProfileSuccess && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-3 py-1 rounded-xl">
                <CheckCircle2 className="w-4 h-4" /> Profile Updated!
              </span>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Keynote Speaker Bio
              </label>
              <textarea
                rows={3}
                value={speakerProfile.bio}
                onChange={(e) => setSpeakerProfile({ ...speakerProfile, bio: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Primary Lecture / Keynote Topics
              </label>
              <input
                type="text"
                value={speakerProfile.keynoteTopics}
                onChange={(e) => setSpeakerProfile({ ...speakerProfile, keynoteTopics: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Preferred Format & Honorarium
              </label>
              <input
                type="text"
                value={speakerProfile.honorarium}
                onChange={(e) => setSpeakerProfile({ ...speakerProfile, honorarium: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-lg shadow-amber-600/30"
              >
                Save Speaker Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
