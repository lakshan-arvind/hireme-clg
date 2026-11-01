import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, Brain, Briefcase, ShieldCheck, Star, Users, Target, CheckCircle2, Sparkles, PlayCircle,
} from 'lucide-react';
import SmartImage from './ui/SmartImage';
import { MEDIA } from '../data/media';

function Counter({ target, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  useEffect(() => {
    if (!inView) return undefined;
    let start = 0;
    const end = parseFloat(target);
    const isFloat = String(target).includes('.');
    const step = (end / 1400) * 16;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { start = end; clearInterval(timer); }
      if (ref.current) ref.current.textContent = (isFloat ? start.toFixed(1) : Math.round(start).toLocaleString()) + suffix;
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

const FADE_UP = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
});

const STATS = [
  { icon: Users,       val: 50000, suffix: '+', label: 'Students skilled',     tile: 'icon-tile-blue' },
  { icon: Briefcase,   val: 1200,  suffix: '+', label: 'Hiring employers',     tile: 'icon-tile-red' },
  { icon: ShieldCheck, val: 94.2,  suffix: '%', label: 'Placement match rate', tile: 'icon-tile-green' },
  { icon: Star,        val: 350,   suffix: '+', label: 'Partner universities', tile: 'icon-tile-amber' },
];

function FloatingCard({ children, className = '', delay = 0, drift = 10 }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={reduced
        ? { opacity: 1, y: 0, scale: 1 }
        : { opacity: 1, y: [0, -drift, 0], scale: 1 }}
      transition={reduced
        ? { duration: 0.4, delay }
        : { opacity: { duration: 0.5, delay }, scale: { duration: 0.5, delay }, y: { duration: 6, repeat: Infinity, ease: 'easeInOut', delay } }}
      className={`absolute rounded-2xl bg-white/95 dark:bg-[#111727]/95 border border-slate-200 dark:border-white/10 shadow-xl backdrop-blur-md p-3.5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default function HeroSection() {
  const router = useRouter();
  const [recruitment, fistBump, highFive, graduation] = MEDIA.hero;

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-section-main bg-grid-faint">
      {/* RGB ambient light */}
      <div className="orb orb-blue    w-[640px] h-[640px] -top-[15%] -left-[10%] opacity-70" />
      <div className="orb orb-red     w-[480px] h-[480px] top-[20%] -right-[8%] opacity-60" />
      <div className="orb orb-emerald w-[420px] h-[420px] -bottom-[15%] left-[35%] opacity-60" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 lg:pt-36">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-14 lg:gap-10 items-center">

          {/* Copy */}
          <div className="text-center lg:text-left space-y-7">
            <motion.div {...FADE_UP(0)} className="flex justify-center lg:justify-start">
              <span className="pill-badge pill-brand">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
                </span>
                AI-powered academia–industry platform
              </span>
            </motion.div>

            <motion.h1
              {...FADE_UP(0.08)}
              className="text-4xl sm:text-6xl lg:text-[4.25rem] font-black leading-[1.05] tracking-tight text-heading"
            >
              Bridge the gap between{' '}
              <span className="text-gradient-vivid">academia &amp; industry</span>
              <span className="block mt-3 text-2xl sm:text-4xl lg:text-[2.6rem] font-bold text-subtext">
                with AI that actually gets you hired.
              </span>
            </motion.h1>

            <motion.p {...FADE_UP(0.16)} className="text-base sm:text-lg text-body leading-relaxed max-w-xl mx-auto lg:mx-0">
              HireMe connects job seekers and employers on verified skills —
              skill assessment, gap analysis, mock interviews, job matching, and verified digital portfolios.
            </motion.p>

            <motion.div {...FADE_UP(0.24)} className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push('/auth')}
                className="btn-neon w-full sm:w-auto text-base px-8 py-4"
              >
                <span>Start for free</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <a href="#features" className="btn-ghost w-full sm:w-auto text-base px-7 py-4">
                <PlayCircle className="w-4 h-4" />
                <span>See how it works</span>
              </a>
            </motion.div>

            <motion.ul {...FADE_UP(0.32)} className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-sm text-subtext">
              {['No credit card required', 'Free skill assessment', 'AI-matched opportunities'].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  {t}
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Photo collage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[560px] aspect-[1/0.95]"
          >
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-brand opacity-20 blur-3xl" aria-hidden="true" />
            <div className="relative grid grid-cols-5 grid-rows-8 gap-3 h-full">
              <SmartImage
                src={recruitment.src} alt={recruitment.alt} priority
                className="col-span-5 row-span-4 rounded-[1.75rem] shadow-2xl ring-1 ring-slate-900/5 dark:ring-white/10"
              />
              <SmartImage
                src={fistBump.src} alt={fistBump.alt} priority
                className="col-span-3 row-span-4 rounded-[1.5rem] shadow-xl ring-1 ring-slate-900/5 dark:ring-white/10"
              />
              <SmartImage
                photo={highFive.key} alt={highFive.alt} w={480} h={300} priority
                className="col-span-2 row-span-2 rounded-[1.25rem] shadow-xl ring-1 ring-slate-900/5 dark:ring-white/10"
              />
              <SmartImage
                photo={graduation.key} alt={graduation.alt} w={480} h={300} priority
                className="col-span-2 row-span-2 rounded-[1.25rem] shadow-xl ring-1 ring-slate-900/5 dark:ring-white/10"
              />
            </div>

            <FloatingCard className="-left-2 sm:-left-10 -bottom-6 sm:bottom-[2%] w-44 sm:w-52" delay={0.6}>
              <div className="flex items-center gap-2 mb-2">
                <span className="icon-tile icon-tile-blue w-7 h-7 rounded-lg"><Target className="w-3.5 h-3.5" /></span>
                <span className="text-xs font-bold text-heading">Skill match</span>
                <span className="ml-auto text-xs font-black text-accent-blue">88%</span>
              </div>
              {[['Python & ML', 92, 'bg-blue-500'], ['REST APIs', 78, 'bg-rose-500'], ['Data analysis', 85, 'bg-emerald-500']].map(([label, pct, bar], i) => (
                <div key={label} className="mb-1.5 last:mb-0">
                  <div className="flex justify-between text-[10px] text-subtext"><span>{label}</span><span>{pct}%</span></div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${bar}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1.1, delay: 0.9 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              ))}
            </FloatingCard>

            {/* Hidden on phones, where it would cover most of the collage. */}
            <FloatingCard className="hidden sm:block -right-8 bottom-[40%] w-48" delay={0.85} drift={8}>
              <div className="flex items-center gap-2.5">
                <span className="icon-tile icon-tile-red w-9 h-9"><Brain className="w-4 h-4" /></span>
                <div>
                  <p className="text-[11px] text-subtext leading-none">AI mock interview</p>
                  <p className="text-lg font-black text-heading leading-tight">92<span className="text-xs text-subtext">/100</span></p>
                </div>
              </div>
            </FloatingCard>

            <FloatingCard className="-right-1 sm:-right-6 -top-6 w-52 sm:w-56" delay={1.05} drift={6}>
              <div className="flex items-center gap-2.5">
                <span className="icon-tile icon-tile-green w-9 h-9"><Sparkles className="w-4 h-4" /></span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-heading truncate">3 new job matches</p>
                  <p className="text-[11px] text-subtext truncate">TechCorp AI Labs · 96% fit</p>
                </div>
              </div>
            </FloatingCard>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          className="mt-20 sm:mt-24 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4"
        >
          {STATS.map(({ icon: Icon, val, suffix, label, tile }) => (
            <motion.div
              key={label}
              variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
              className="stat-box flex items-center gap-4 text-left"
            >
              <span className={`icon-tile ${tile} w-11 h-11 flex-shrink-0`}><Icon className="w-5 h-5" /></span>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-heading">
                  <Counter target={val} suffix={suffix} />
                </div>
                <div className="text-xs sm:text-sm text-subtext font-medium">{label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
