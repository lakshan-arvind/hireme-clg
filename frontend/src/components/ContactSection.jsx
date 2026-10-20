import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Send, MessageSquare, Sparkles, CheckCircle2, Building, Globe, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

const FV = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'student',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.7 }
    });
  };

  return (
    <section id="contact" className="relative py-20 sm:py-28 bg-section-alt overflow-hidden">
      {/* Background orbs */}
      <div className="orb orb-teal   w-[550px] h-[550px] top-[15%] right-[-10%] opacity-22" />
      <div className="orb orb-emerald w-[400px] h-[400px] bottom-[5%] left-[-5%]  opacity-20" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div {...FV()} className="text-center max-w-3xl mx-auto space-y-4 mb-14 sm:mb-20">
          <div className="flex justify-center">
            <div className="pill-badge pill-cyan flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Get In Touch</span>
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-heading tracking-tight leading-tight">
            Connect with the <span className="text-gradient-vivid">HireMe Team</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Have questions about institutional rollout, corporate hiring partnerships, or student AI profiling? We respond within 24 hours.
          </p>
        </motion.div>

        {/* Main 2-column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto">

          {/* Left Column: Direct Channels */}
          <motion.div {...FV(0.1)} className="lg:col-span-5 space-y-4">
            <div className="card-neon !p-6 sm:!p-8 space-y-6 border border-emerald-500/18">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h3 className="text-xl font-bold text-white">Direct Communication</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Connect directly with the specialized desk best equipped to handle your inquiry.
              </p>

              <div className="space-y-3.5">
                {[
                  {
                    icon: Mail,
                    dept: 'Support & Student Inquiries',
                    email: 'support@hireme.ai',
                    sub: '24/7 Response for technical questions',
                    color: '#67E8F9',
                  },
                  {
                    icon: Building,
                    dept: 'Corporate & Hiring Partnerships',
                    email: 'partnerships@hireme.ai',
                    sub: 'Enterprise hiring, live projects & mentorship',
                    color: '#A78BFA',
                  },
                  {
                    icon: Globe,
                    dept: 'University & Institutional Deans',
                    email: 'institutions@hireme.ai',
                    sub: 'Campus licensing, FDPs & accreditation metrics',
                    color: '#6EE7B7',
                  },
                ].map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <div
                      key={ch.dept}
                      className="p-4 rounded-2xl bg-[#060814] border border-white/5 flex items-start gap-3.5 hover:border-white/15 transition-colors"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: `${ch.color}15`,
                          border: `1px solid ${ch.color}35`,
                          color: ch.color,
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">{ch.dept}</div>
                        <div className="text-sm font-bold text-white truncate">{ch.email}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{ch.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Status Indicator */}
              <div className="pt-2 border-t border-white/5 flex items-center gap-2 text-xs text-slate-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>AI Support Gateway Online • Instant Routing</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div {...FV(0.2)} className="lg:col-span-7">
            <div className="card-neon !p-6 sm:!p-10 border border-cyan-500/25 space-y-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />

              <div className="border-b border-white/5 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold text-white">Transmit a Dispatch</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Fill in your parameters below and our coordination team will reach out.
                </p>
              </div>

              {submitted ? (
                <div className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                  <h4 className="text-xl font-bold text-white">Transmission Acknowledged</h4>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-white">{formData.name || 'Partner'}</strong>. A confirmation payload has been logged for <strong className="text-emerald-400">{formData.email}</strong>. Our team will contact you shortly.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', role: 'student', subject: '', message: '' });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white border border-white/10 transition-colors"
                  >
                    Send Another Dispatch
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase text-slate-400">Full Name</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Dr. Sarah Connor"
                        className="input-hireme px-4 py-3 text-xs sm:text-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase text-slate-400">Email Address</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="sarah@university.edu"
                        className="input-hireme px-4 py-3 text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase text-slate-400">Stakeholder Persona</label>
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="select-hireme px-4 py-3 text-xs sm:text-sm"
                      >
                        <option value="student">Student / Aspirant</option>
                        <option value="industry">Corporate Employer / Recruiter</option>
                        <option value="academician">Academician / Faculty Member</option>
                        <option value="institution">University Leadership / Placement Head</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase text-slate-400">Subject</label>
                      <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Campus Drive / Platform Demo"
                        className="input-hireme px-4 py-3 text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase text-slate-400">Message Payload</label>
                    <textarea
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Outline your requirements or inquiry details..."
                      className="input-hireme px-4 py-3 text-xs sm:text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-neon w-full !py-3.5"
                  >
                    <span>Transmit Message</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}

            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
