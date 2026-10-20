import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Github, Twitter, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="relative overflow-hidden border-t transition-colors"
      style={{
        borderColor: 'rgba(16,185,129,0.1)',
        background: 'rgba(6,8,14,1)',
      }}>

      <div className="orb orb-emerald w-[400px] h-[400px] bottom-[-50%] left-[20%] opacity-12" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pb-10 sm:pb-12">

          {/* Brand */}
          <div className="sm:col-span-2 space-y-5">
            <a href="#" className="flex items-center gap-3 group w-fit">
              <div className="relative w-9 h-9 flex-shrink-0">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 opacity-50 blur-sm group-hover:opacity-90 transition-all" />
                <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-[2px]">
                  <div className="w-full h-full bg-[#06080E] rounded-[10px] flex items-center justify-center">
                    <Zap className="w-4 h-4 text-emerald-400" />
                  </div>
                </div>
              </div>
              <span className="font-heading font-black text-2xl tracking-tight text-white">
                Hire<span className="text-gradient-emerald">Me</span>
              </span>
            </a>

            <p className="text-slate-500 text-sm leading-relaxed max-w-sm">
              HireMe is an AI-powered Academia–Industry Collaboration &amp; Employability Platform connecting students, companies, academicians, and educational institutions in a unified digital ecosystem.
            </p>

            {/* Newsletter */}
            <div className="space-y-2 max-w-sm">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Subscribe for Employability Insights</div>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 min-w-0 bg-emerald-500/5 border border-emerald-500/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-emerald-500/35 focus:ring-1 focus:ring-emerald-500/15 transition-all"
                />
                <button
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex-shrink-0 transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #059669, #14B8A6)', boxShadow: '0 4px 15px rgba(16,185,129,0.3)' }}
                >
                  Subscribe
                </button>
              </div>
            </div>

            {/* Social icons */}
            <div className="flex items-center gap-3">
              {[Github, Twitter, Linkedin, Mail].map((Icon, i) => (
                <a key={i} href="#"
                  className="w-8 h-8 rounded-lg border border-emerald-500/15 flex items-center justify-center text-slate-600 hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all duration-200">
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Navigation</div>
            <ul className="space-y-2.5">
              {[
                { label: 'HOME', href: '#' },
                { label: 'ABOUT US', href: '#about-us' },
                { label: 'CONTACT', href: '#contact' },
                { label: 'SIGN IN TO PLATFORM →', onClick: () => navigate('/auth') },
              ].map((item) => (
                <li key={item.label}>
                  {item.onClick ? (
                    <button onClick={item.onClick}
                      className="text-sm text-slate-500 hover:text-emerald-400 transition-colors font-semibold text-left">
                      {item.label}
                    </button>
                  ) : (
                    <a href={item.href}
                      className="text-sm text-slate-500 hover:text-emerald-400 transition-colors">
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Stakeholders */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Stakeholder Access</div>
            <ul className="space-y-2.5">
              {[
                { label: 'Student Portal', role: 'student' },
                { label: 'Industry Employer Portal', role: 'company' },
                { label: 'Institution / Faculty Portal', role: 'institution' },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => navigate(`/auth?role=${item.role}`)}
                    className="text-sm text-slate-500 hover:text-teal-400 transition-colors text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="neon-divider mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div>© 2026 HireMe Platform. Built for Academia–Industry Collaboration.</div>
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
            {['Privacy Policy', 'Terms of Service', 'Security & Compliance'].map((item) => (
              <a key={item} href="#" className="hover:text-slate-400 transition-colors">{item}</a>
            ))}
          </div>
        </div>

      </div>
    </footer>
  );
}
