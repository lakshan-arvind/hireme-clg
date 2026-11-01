import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Menu, X, LogIn } from 'lucide-react';
import BrandLogo from './ui/BrandLogo';
import ThemeToggle from './ui/ThemeToggle';

export default function Navbar({ theme, onToggleTheme }) {
  const [scrolled, setScrolled]         = useState(false);
  const [mobileMenuOpen, setMobileMenu] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    fn();
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const links = [
    { name: 'Home',     href: '#' },
    { name: 'About',    href: '#about-us' },
    { name: 'Features', href: '#features' },
    { name: 'Contact',  href: '#contact' },
  ];

  const goAuth = () => { setMobileMenu(false); router.push('/auth'); };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'py-2.5 bg-white/85 dark:bg-[#080A10]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 shadow-[0_4px_30px_rgba(15,23,42,0.08)]'
          : 'py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">

          <a href="#" className="flex-shrink-0" aria-label="HireMe home">
            <BrandLogo />
          </a>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-white/70 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 backdrop-blur">
            {links.map((l) => (
              <a
                key={l.name}
                href={l.href}
                className="px-3 lg:px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                {l.name}
              </a>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              onClick={goAuth}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:border-blue-400/60 hover:text-blue-700 dark:hover:text-blue-300 transition-colors flex items-center gap-2"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
            <button onClick={goAuth} className="btn-neon !px-5 !py-2.5 !text-sm !rounded-xl">
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile controls */}
          <div className="flex sm:hidden items-center gap-2">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} className="!p-2" />
            <button
              onClick={() => setMobileMenu(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="p-2 text-slate-700 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="md:hidden mt-2 mx-4 rounded-2xl p-4 space-y-1 bg-white/95 dark:bg-[#0E1220]/95 border border-slate-200 dark:border-white/10 backdrop-blur-xl shadow-xl"
          >
            {links.map((l) => (
              <a
                key={l.name}
                href={l.href}
                onClick={() => setMobileMenu(false)}
                className="block px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                {l.name}
              </a>
            ))}
            <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-col gap-2">
              <button onClick={goAuth} className="w-full py-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                <LogIn className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Sign In
              </button>
              <button onClick={goAuth} className="btn-neon w-full !py-3 !text-sm !rounded-xl justify-center">
                <span>Get Started</span> <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
