import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Briefcase, CheckCircle2, ClipboardCheck, FileSearch, Target } from 'lucide-react';
import { HeroIllustration } from './Illustrations';
import { ButtonLink, Container, IconTile, ROUTES } from './ui';

const TRUST = ['Free for job seekers', 'No credit card required', 'Results you can share'];

const HIGHLIGHTS = [
  { icon: FileSearch, tone: 'blue', title: 'AI resume review', text: 'An ATS score and clear fixes for your resume.' },
  { icon: ClipboardCheck, tone: 'teal', title: 'Real skill assessment', text: 'A quiz, a coding task and a short AI interview.' },
  { icon: Target, tone: 'orange', title: 'Match score for every job', text: 'Know where you stand before you apply.' },
  { icon: BadgeCheck, tone: 'rose', title: 'Verified skill profile', text: 'Show employers proof, not just claims.' },
];

export default function Hero() {
  const reduced = useReducedMotion();
  const rise = (delay) => ({
    initial: reduced ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <section className="relative overflow-hidden bg-section-main pt-28 sm:pt-32">
      {/* soft backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.12),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.18),transparent_65%)]"
      />

      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
          <div className="text-center lg:text-left">
            <motion.p
              {...rise(0)}
              className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-800 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-200 sm:text-sm"
            >
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              Skill-based hiring, powered by AI
            </motion.p>

            <motion.h1
              {...rise(0.08)}
              className="mt-6 font-heading text-4xl font-bold leading-[1.1] tracking-tight text-heading sm:text-5xl lg:text-[3.5rem]"
            >
              Get hired for the skills you{' '}
              <span className="font-serif font-semibold italic text-blue-700 dark:text-blue-300">actually</span>{' '}
              have.
            </motion.h1>

            <motion.p
              {...rise(0.16)}
              className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-subtext sm:text-lg lg:mx-0"
            >
              Upload your resume, prove your skills with a short AI assessment and get matched to jobs and
              internships that fit you, with a clear plan for anything you're missing.
            </motion.p>

            <motion.div {...rise(0.24)} className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <ButtonLink href={ROUTES.seekerSignup} data-testid="hero-cta-seeker">
                Create your free profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href={ROUTES.employerSignup} variant="secondary" data-testid="hero-cta-employer">
                I'm hiring
              </ButtonLink>
            </motion.div>

            <motion.ul
              {...rise(0.32)}
              className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-subtext lg:justify-start"
            >
              {TRUST.map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </motion.ul>
          </div>

          <motion.div
            initial={reduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-[560px]"
          >
            <HeroIllustration />
          </motion.div>
        </div>

        <ul className="mt-16 grid gap-4 border-t border-slate-200 py-10 dark:border-white/10 sm:grid-cols-2 sm:mt-20 lg:grid-cols-4">
          {HIGHLIGHTS.map(({ icon, tone, title, text }) => (
            <li key={title} className="flex items-start gap-3.5">
              <IconTile icon={icon} tone={tone} />
              <div>
                <p className="font-heading text-base font-semibold text-heading">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-subtext">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
