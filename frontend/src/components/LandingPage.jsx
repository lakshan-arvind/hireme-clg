'use client';

import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import Hero from './landing/Hero';
import IntroSplash from './landing/IntroSplash';
import { Audiences, Faq, Features, FinalCta, HowItWorks } from './landing/Sections';
import { useTheme } from '../context/ThemeContext';

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="bg-neu min-h-screen text-slate-900 transition-colors duration-300 dark:text-slate-100">
      <IntroSplash />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <Audiences />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
