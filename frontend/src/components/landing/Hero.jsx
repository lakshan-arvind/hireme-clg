import React from 'react';
import { ArrowRight, BadgeCheck, Briefcase, CheckCircle2, ClipboardCheck, FileSearch, Target } from 'lucide-react';
import { HeroScene } from './Scenes';
import { ButtonLink, Container, GlassFrame, IconTile, ROUTES } from './ui';

const TRUST = ['Free for job seekers', 'No credit card required', 'Results you can share'];

const HIGHLIGHTS = [
  { icon: FileSearch, tone: 'blue', title: 'AI resume review', text: 'An ATS score and clear fixes for your resume.' },
  { icon: ClipboardCheck, tone: 'teal', title: 'Real skill assessment', text: 'A quiz, a coding task and a short AI interview.' },
  { icon: Target, tone: 'orange', title: 'Match score for every job', text: 'Know where you stand before you apply.' },
  { icon: BadgeCheck, tone: 'rose', title: 'Verified skill profile', text: 'Show employers proof, not just claims.' },
];

/*
 * The headline, text and buttons render immediately (no JS-driven fade-in), so
 * they appear as soon as the HTML arrives, even on slow phones.
 */
export default function Hero() {
  return (
    <section className="bg-neu relative overflow-hidden pt-28 sm:pt-32">
      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
          <div className="text-center lg:text-left">
            <p className="neu-raised-sm inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-blue-800 dark:text-blue-200 sm:text-sm">
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              Skill-based hiring, powered by AI
            </p>

            <h1 className="mt-7 font-heading text-4xl font-bold leading-[1.15] text-heading sm:text-5xl lg:text-[3.5rem]">
              Get hired for the skills you{' '}
              <span className="text-blue-700 dark:text-blue-300">actually</span>{' '}
              have.
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-subtext sm:text-lg lg:mx-0">
              Upload your resume, prove your skills with a short AI assessment and get matched to jobs and
              internships that fit you, with a clear plan for anything you're missing.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
              <ButtonLink href={ROUTES.seekerSignup} data-testid="hero-cta-seeker">
                Create your free profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href={ROUTES.employerSignup} variant="secondary" data-testid="hero-cta-employer">
                I'm hiring
              </ButtonLink>
            </div>

            <ul className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-subtext lg:justify-start">
              {TRUST.map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <GlassFrame light className="ill-static mx-auto w-full max-w-[600px] motion-safe:animate-fade-up" innerClassName="p-3 sm:p-4">
            <HeroScene />
          </GlassFrame>
        </div>

        <ul className="mt-16 grid gap-5 pb-14 sm:mt-20 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map(({ icon, tone, title, text }) => (
            <li key={title} className="neu-raised flex items-start gap-4 rounded-3xl p-5">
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
