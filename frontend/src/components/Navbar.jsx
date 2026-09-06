import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Menu, X, LogIn, Sun, Moon } from 'lucide-react';

export default function Navbar({ theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'HOME', href: '#' },
    { name: 'ABOUT US', href: '#about-us' },
    { name: 'CONTACT', href: '#contact' },
  ];

  const goToAuth = () => {
    setMobileMenuOpen(false);
    navigate('/auth');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0B0F19]/85 dark:bg-[#0B0F19]/85 light:bg-white/85 backdrop-blur-2xl border-b border-white/10 dark:border-white/10 light:border-slate-200 shadow-2xl py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">

          {/* Brand Logo */}
          <a href="#" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 p-[2px] shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-all">
              <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-blue-400 group-hover:rotate-12 transition-transform duration-300" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">
                Hire<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500">Me</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20 uppercase tracking-widest hidden sm:inline-block">
                3D AI Ecosystem
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-xs font-bold tracking-wider text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 px-3 py-2 rounded-lg transition-all"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              className="p-2 rounded-xl glass-panel hover:scale-105 active:scale-95 transition-all text-slate-700 dark:text-slate-300 hover:text-blue-500 border border-slate-300 dark:border-white/15"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </button>

            {/* Sign In */}
            <button
              onClick={goToAuth}
              className="px-4 py-2 text-xs font-bold tracking-wider text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl transition-all flex items-center gap-2 glass-panel"
            >
              <LogIn className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
              <span>SIGN IN</span>
            </button>

            {/* Get Started */}
            <button
              onClick={goToAuth}
              className="px-4 py-2 text-xs font-bold tracking-wider text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-xl shadow-lg shadow-blue-600/30 hover:shadow-blue-500/50 hover:scale-[1.03] transition-all flex items-center gap-2 group"
            >
              <span>GET STARTED</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Mobile controls */}
          <div className="flex sm:hidden items-center gap-2">
            <button onClick={onToggleTheme} className="p-2 text-slate-700 dark:text-slate-300 rounded-lg">
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 dark:text-slate-300 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-t border-slate-200 dark:border-white/10 mt-3 px-4 py-6 space-y-4 animate-fadeIn bg-white/95 dark:bg-[#0B0F19]/95">
          <div className="grid grid-cols-1 gap-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 text-sm font-bold tracking-wider text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl"
              >
                {link.name}
              </a>
            ))}
          </div>
          <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col gap-2">
            <button
              onClick={goToAuth}
              className="w-full py-3 text-center text-xs font-bold tracking-wider text-slate-800 dark:text-slate-200 bg-black/5 dark:bg-white/5 rounded-xl border border-slate-300 dark:border-white/10 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4 text-blue-500" />
              <span>SIGN IN</span>
            </button>
            <button
              onClick={goToAuth}
              className="w-full py-3 text-center text-xs font-bold tracking-wider text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-600/30"
            >
              GET STARTED
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
