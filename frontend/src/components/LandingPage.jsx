'use client';

import React from 'react';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import WhatIsHireMe from './WhatIsHireMe';
import HowItWorks from './HowItWorks';
import KeyFeatures from './KeyFeatures';
import UserTypesSection from './UserTypesSection';
import AiCapabilities from './AiCapabilities';
import CareerJourney from './CareerJourney';
import BenefitsSection from './BenefitsSection';
import AboutUsSection from './AboutUsSection';
import ContactSection from './ContactSection';
import Footer from './Footer';
import AnimatedSection from './ui/AnimatedSection';
import { useTheme } from '../context/ThemeContext';

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="min-h-screen bg-section-main text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <HeroSection />
        <AnimatedSection><WhatIsHireMe /></AnimatedSection>
        <AnimatedSection delay={0.05}><HowItWorks /></AnimatedSection>
        <AnimatedSection delay={0.05}><KeyFeatures /></AnimatedSection>
        <AnimatedSection delay={0.05}><UserTypesSection /></AnimatedSection>
        <AnimatedSection delay={0.05}><AiCapabilities /></AnimatedSection>
        <AnimatedSection delay={0.05}><CareerJourney /></AnimatedSection>
        <AnimatedSection delay={0.05}><BenefitsSection /></AnimatedSection>
        <AnimatedSection delay={0.05}><AboutUsSection /></AnimatedSection>
        <AnimatedSection delay={0.05}><ContactSection /></AnimatedSection>
      </main>
      <Footer />
    </div>
  );
}
