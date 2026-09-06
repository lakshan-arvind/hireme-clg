import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="bg-slate-100 dark:bg-[#070A12] text-slate-600 dark:text-slate-400 text-xs sm:text-sm border-t border-slate-200 dark:border-white/10 relative overflow-hidden transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-200 dark:border-white/10">
          
          {/* Col 1 */}
          <div className="lg:col-span-2 space-y-4">
            <a href="#" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-[2px]">
                <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                </div>
              </div>
              <span className="font-heading font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">
                Hire<span className="text-blue-500">Me</span>
              </span>
            </a>

            <p className="text-subtext text-xs leading-relaxed max-w-sm">
              HireMe is an AI-powered Academia–Industry Collaboration & Employability Platform connecting students, companies, academicians, and educational institutions in a unified digital ecosystem.
            </p>

            <div className="pt-2 max-w-sm space-y-2">
              <div className="text-xs font-semibold text-heading">Subscribe for Employability Insights</div>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-heading placeholder-slate-400 focus:outline-none focus:border-blue-500 flex-1"
                />
                <button className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all">
                  Subscribe
                </button>
              </div>
            </div>
          </div>

          {/* Col 2 */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-heading uppercase tracking-wider">Navigation</div>
            <ul className="space-y-2.5">
              <li><a href="#" className="hover:text-blue-500 transition-colors">HOME</a></li>
              <li><a href="#about-us" className="hover:text-blue-500 transition-colors">ABOUT US</a></li>
              <li><a href="#contact" className="hover:text-blue-500 transition-colors">CONTACT</a></li>
              <li>
                <button onClick={() => navigate('/auth')} className="hover:text-blue-500 transition-colors text-left font-semibold">
                  SIGN IN TO PLATFORM →
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-heading uppercase tracking-wider">Stakeholder Access</div>
            <ul className="space-y-2.5">
              <li>
                <button onClick={() => navigate('/auth/login/student')} className="hover:text-blue-500 transition-colors text-left">
                  Student Portal
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/auth/login/company')} className="hover:text-blue-500 transition-colors text-left">
                  Industry Employer Portal
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/auth/login/academician')} className="hover:text-blue-500 transition-colors text-left">
                  Academician &amp; Faculty Portal
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/auth/login/institution')} className="hover:text-blue-500 transition-colors text-left">
                  Institution Analytics Portal
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-subtext">
          <div>
            © 2026 HireMe Platform. Built for Academia–Industry Collaboration.
          </div>

          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-heading">Privacy Policy</a>
            <a href="#" className="hover:text-heading">Terms of Service</a>
            <a href="#" className="hover:text-heading">Security & Compliance</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
