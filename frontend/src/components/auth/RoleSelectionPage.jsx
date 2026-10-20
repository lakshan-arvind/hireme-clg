import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles, ArrowLeft, GraduationCap, Building2, BookOpen,
  Landmark, UserCheck, Sun, Moon, ArrowRight, CheckCircle, Shield
} from 'lucide-react';
import { LOGIN_PORTAL_ROLES } from '../../services/mockAuth';
import { motion, useReducedMotion } from 'framer-motion';
import { fadeUp } from '../ui/motionPresets';
import { StaggerReveal, StaggerItem } from '../ui/StaggerReveal';

const ROLE_ICONS = {
  student: GraduationCap,
  company: Building2,
  academician: BookOpen,
  institution: Landmark,
  admin: Shield,
  mentor: UserCheck,
};

const ROLE_FEATURES = {
  student: ['AI Skill Assessment', 'Job & Internship Matching', 'Mock Interview Simulator', 'Digital Portfolio'],
  company: ['AI Candidate Discovery', 'Job Post Management', 'Recruitment Analytics', 'Campus Connect'],
  'institution-faculty': ['Placement Analytics', 'Department Management', 'Faculty Collaboration', 'Compliance Reports'],
};

export default function RoleSelectionPage({ theme, onToggleTheme }) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const titleMotion = reduced
    ? {}
    : { initial: fadeUp.initial, animate: fadeUp.animate, transition: fadeUp.transition };

  return (
    <div className="min-h-screen bg-section-main flex flex-col relative overflow-hidden">

      {/* Background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-teal-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto w-full">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel border border-slate-300 dark:border-white/10 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="flex items-center gap-3">
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-xl glass-panel border border-slate-300 dark:border-white/10 transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'dark'
                ? <Sun className="w-4 h-4 text-amber-400" />
                : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-heading">
              Hire<span className="text-emerald-500">Me</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 relative z-10">

        {/* Title */}
        <motion.div className="text-center mb-10 max-w-2xl" {...titleMotion}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold uppercase tracking-widest mb-4">
            Step 1 of 2 — Choose Your Role
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-heading leading-tight mb-4">
            Who are you on <span className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent">HireMe?</span>
          </h1>
          <p className="text-subtext text-base sm:text-lg">
            Select your role to access a personalized dashboard built for your goals.
          </p>
        </motion.div>

        {/* Role Cards Grid */}
        <StaggerReveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full max-w-5xl">
          {LOGIN_PORTAL_ROLES.map((role) => {
            const Icon = ROLE_ICONS[role.id === 'institution-faculty' ? 'institution' : role.id] || GraduationCap;
            const features = ROLE_FEATURES[role.id] || [];
            return (
              <StaggerItem key={role.id}>
              <button
                type="button"
                onClick={() => navigate(`/auth/login/${role.id}`)}
                className={`group relative w-full text-left p-6 rounded-2xl border glass-panel glass-panel-hover transition-all duration-300 ${role.border} overflow-hidden`}
              >
                {/* Gradient top bar */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${role.gradient} rounded-t-2xl`} />

                {/* Role badge for functional */}
                {role.functional && (
                  <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-[10px] font-bold uppercase tracking-wider">
                    Live Demo
                  </span>
                )}

                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl ${role.bg} border ${role.border} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-6 h-6 ${role.text}`} />
                </div>

                {/* Title & Description */}
                <h3 className="text-lg font-bold text-heading mb-1.5">{role.label}</h3>
                <p className="text-subtext text-sm leading-relaxed mb-4">{role.description}</p>

                {/* Features list */}
                <ul className="space-y-1.5 mb-5">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-subtext">
                      <CheckCircle className={`w-3.5 h-3.5 flex-shrink-0 ${role.text}`} />
                      {f}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className={`text-sm font-bold ${role.text}`}>Sign In</span>
                  {role.id !== 'institution-faculty' && (
                    <span
                      onClick={(e) => { e.stopPropagation(); navigate(`/auth/register/${role.id}`); }}
                      className="text-[11px] font-semibold text-subtext hover:text-emerald-500 transition-colors"
                    >
                      Register →
                    </span>
                  )}
                  {role.id === 'institution-faculty' && (
                    <span className="text-[11px] font-semibold text-subtext">
                      Institution or faculty
                    </span>
                  )}
                </div>
              </button>
              </StaggerItem>
            );
          })}
        </StaggerReveal>

        {/* Footer note */}
        <p className="mt-10 text-subtext text-sm text-center">
          New to HireMe?{' '}
          <button
            onClick={() => navigate('/auth/register/student')}
            className="text-emerald-500 hover:text-emerald-400 font-semibold transition-colors"
          >
            Create a free account
          </button>
          {' '}or{' '}
          <button
            onClick={() => navigate('/auth/login/student')}
            className="text-emerald-500 hover:text-emerald-400 font-semibold transition-colors"
          >
            try the demo
          </button>
        </p>
      </main>

      <footer className="relative z-10 text-center text-xs text-subtext py-4 border-t border-slate-200 dark:border-white/5">
        © 2026 HireMe Platform • Secured by Enterprise Encryption
      </footer>
    </div>
  );
}
