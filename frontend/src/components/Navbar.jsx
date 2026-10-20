import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, Menu, X, LogIn, Sun, Moon } from 'lucide-react';

export default function Navbar({ theme, onToggleTheme }) {
  const [scrolled, setScrolled]         = useState(false);
  const [mobileMenuOpen, setMobileMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const links = [
    { name: 'Home',     href: '#' },
    { name: 'About',    href: '#about-us' },
    { name: 'Features', href: '#features' },
    { name: 'Contact',  href: '#contact' },
  ];

  const goAuth = () => { setMobileMenu(false); navigate('/auth'); };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={scrolled ? {
        background: 'rgba(8,9,14,0.9)',
        backdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(16,185,129,0.1)',
        boxShadow: '0 4px 32px rgba(0,0,0,0.4)',
        padding: '10px 0',
      } : { padding: '20px 0' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">

          {/* Brand */}
          <a href="#" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="relative w-9 h-9">
              <div className="absolute inset-0 rounded-xl bg-emerald-600 blur-sm opacity-50 group-hover:opacity-80 transition-all duration-300" />
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center">
                <Zap className="w-4.5 h-4.5 text-white" style={{ width: '18px', height: '18px' }} />
              </div>
            </div>
            <span className="font-heading font-black text-xl tracking-tight text-white">
              Hire<span className="text-gradient-emerald">Me</span>
            </span>
          </a>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <a
                key={l.name}
                href={l.href}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200"
              >
                {l.name}
              </a>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-xl border border-white/8 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all text-slate-500 hover:text-emerald-400"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-emerald-600" />}
            </button>
            <button
              onClick={goAuth}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white border border-white/8 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all flex items-center gap-2"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
            <button
              onClick={goAuth}
              className="btn-neon !px-5 !py-2.5 !text-sm !rounded-xl"
            >
              Get Started
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile controls */}
          <div className="flex sm:hidden items-center gap-2">
            <button onClick={onToggleTheme} className="p-2 text-slate-400">
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-emerald-600" />}
            </button>
            <button
              onClick={() => setMobileMenu(!mobileMenuOpen)}
              className="p-2 text-slate-300 rounded-xl border border-white/8 hover:border-emerald-500/30 transition-all"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden mt-2 mx-4 rounded-2xl p-4 space-y-1 animate-fadeIn"
          style={{ background: 'rgba(10,14,22,0.96)', border: '1px solid rgba(16,185,129,0.12)', backdropFilter: 'blur(20px)' }}
        >
          {links.map((l) => (
            <a
              key={l.name}
              href={l.href}
              onClick={() => setMobileMenu(false)}
              className="block px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            >
              {l.name}
            </a>
          ))}
          <div className="pt-3 border-t border-white/5 flex flex-col gap-2">
            <button onClick={goAuth} className="w-full py-3 rounded-xl text-sm font-semibold text-slate-300 border border-white/8 flex items-center justify-center gap-2 hover:bg-white/5 transition-all">
              <LogIn className="w-4 h-4 text-emerald-400" /> Sign In
            </button>
            <button onClick={goAuth} className="btn-neon w-full !py-3 !text-sm !rounded-xl justify-center">
              Get Started <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
