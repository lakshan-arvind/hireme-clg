import React from 'react';
import {
  ArrowRight, BadgeCheck, Briefcase, CheckCircle2, ChevronDown, Code2, FileSearch, Mic, Route, Target,
} from 'lucide-react';
import {
  AssessmentIllustration, MatchIllustration, SkillGapIllustration, UploadIllustration,
} from './Illustrations';
import { EmployerScene, JobSeekerScene } from './Scenes';
import { ButtonLink, Container, IconTile, ROUTES, Section, SectionHeading } from './ui';


/* ─────────────────────────── How it works ─────────────────────────── */
const STEPS = [
  {
    Art: UploadIllustration,
    title: 'Upload your resume',
    text: 'We read it, pull out your skills and give you an ATS score with specific fixes.',
  },
  {
    Art: AssessmentIllustration,
    title: 'Prove your skills',
    text: 'Take an assessment built for your target role: a quiz, a coding task and a short AI interview.',
  },
  {
    Art: SkillGapIllustration,
    title: 'Find your skill gaps',
    text: 'Get a skill-gap report and a learning plan for the job you want next.',
  },
  {
    Art: MatchIllustration,
    title: 'Match and apply',
    text: 'See your match score for every opening and apply to the roles you are ready for.',
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" alt>
      <SectionHeading
        eyebrow="How it works"
        title="From resume to offer in four steps"
        lead="No guesswork. HireMe shows you where you stand, what to improve and which jobs you can win."
      />
      <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ Art, title, text }, i) => (
          <li
            key={title}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-shadow duration-200 hover:shadow-lg hover:shadow-slate-900/5 dark:border-white/10 dark:bg-white/[0.03] dark:hover:shadow-black/30"
          >
            <div className="rounded-xl bg-slate-50 px-4 py-5 dark:bg-white/[0.03]">
              <Art className="mx-auto max-w-[200px]" />
            </div>
            <div className="px-1 pb-1 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
                Step {i + 1}
              </p>
              <h3 className="mt-2 font-heading text-lg font-semibold text-heading">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-subtext">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ───────────────────────────── Features ───────────────────────────── */
const FEATURES = [
  { icon: FileSearch, tone: 'blue', title: 'AI resume review', text: 'An ATS score, the skills we found and the edits that will lift your score.' },
  { icon: Code2, tone: 'teal', title: 'Skill assessment studio', text: 'Adaptive quizzes, coding challenges and an AI interviewer, all tailored to the role.' },
  { icon: Target, tone: 'orange', title: 'Skill-gap analysis', text: 'See exactly which skills stand between you and your target job.' },
  { icon: Route, tone: 'rose', title: 'Personal learning plan', text: 'Courses, projects and training picked to close your specific gaps.' },
  { icon: Mic, tone: 'blue', title: 'AI mock interviews', text: 'Practise with an interviewer that asks follow-ups and scores your answers.' },
  { icon: Briefcase, tone: 'teal', title: 'Job and internship matching', text: 'Openings ranked by how well your verified skills fit each one.' },
];

export function Features() {
  return (
    <Section id="features">
      <SectionHeading
        eyebrow="Features"
        title="Everything you need to land the job"
        lead="One place to understand your skills, improve them and turn them into offers."
      />
      <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon, tone, title, text }) => (
          <li
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow duration-200 hover:shadow-lg hover:shadow-slate-900/5 dark:border-white/10 dark:bg-white/[0.03] dark:hover:shadow-black/30"
          >
            <IconTile icon={icon} tone={tone} />
            <h3 className="mt-5 font-heading text-lg font-semibold text-heading">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-subtext">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ───────────────────────────── Audiences ───────────────────────────── */
function Audience({ id, eyebrow, title, lead, points, cta, href, Art, flip, alt }) {
  return (
    <Section id={id} alt={alt}>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={`ill-static rounded-3xl bg-blue-50/70 p-6 dark:bg-blue-50 sm:p-10 ${flip ? 'lg:order-2' : ''}`}>
          <Art className="mx-auto max-w-[440px]" />
        </div>
        <div>
          <SectionHeading eyebrow={eyebrow} title={title} lead={lead} center={false} />
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-base text-body">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <ButtonLink href={href} className="mt-9">
            {cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}

export function Audiences() {
  return (
    <>
      <Audience
        id="job-seekers"
        alt
        eyebrow="For job seekers"
        title="Stand out with proof of what you can do"
        lead="Recruiters skim resumes in seconds. A verified skill profile tells them you can do the job."
        points={[
          'Know your match score for a role before you apply.',
          'Practise interviews until you feel ready for the real one.',
          'Apply with assessment results employers trust.',
          'Track every application and its status in one place.',
        ]}
        cta="Create your free profile"
        href={ROUTES.seekerSignup}
        Art={JobSeekerScene}
      />
      <Audience
        id="employers"
        flip
        eyebrow="For employers"
        title="Hire on skills, not keywords"
        lead="Every applicant arrives with a skill report, so you can shortlist with confidence and save screening time."
        points={[
          'Post jobs and internships with the skills you need.',
          'See candidates ranked by assessed skills, not resume buzzwords.',
          'Read AI-generated candidate reports, ready to download as PDF.',
          'Move candidates through one clear recruitment pipeline.',
        ]}
        cta="Start hiring"
        href={ROUTES.employerSignup}
        Art={EmployerScene}
      />
    </>
  );
}

/* ──────────────────────────────── FAQ ──────────────────────────────── */
const FAQS = [
  {
    q: 'Is HireMe free for job seekers?',
    a: 'Yes. Creating a profile, getting your resume reviewed and taking skill assessments are free, and no credit card is needed.',
  },
  {
    q: 'What does the skill assessment include?',
    a: 'It is built around the role you choose: a short multiple-choice quiz, a coding task and a conversational AI interview. You get a performance report at the end.',
  },
  {
    q: 'How is my match score worked out?',
    a: 'We compare the skills from your resume and your assessment results with the requirements of each job, then show how closely you fit and which skills would raise your score.',
  },
  {
    q: 'Who can see my results?',
    a: 'You can. When you apply to a job, that employer sees your assessment report for the role so they can review your skills.',
  },
  {
    q: 'Which resume formats can I upload?',
    a: 'PDF, DOC and DOCX files up to 10 MB.',
  },
];

export function Faq() {
  return (
    <Section id="faq" alt>
      <SectionHeading eyebrow="FAQ" title="Questions, answered" />
      <div className="mx-auto mt-12 max-w-3xl divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group px-5 sm:px-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-heading text-base font-semibold text-heading [&::-webkit-details-marker]:hidden">
              {q}
              <ChevronDown className="h-5 w-5 shrink-0 text-subtext transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="-mt-1 pb-5 text-sm leading-relaxed text-subtext sm:text-base">{a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/* ───────────────────────────── Final CTA ───────────────────────────── */
export function FinalCta() {
  return (
    <section className="bg-section-main py-16 sm:py-24">
      <Container>
        <div className="keep-dark relative overflow-hidden rounded-3xl bg-blue-600 px-6 py-14 text-center sm:px-12 sm:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-teal-400/20" />
          <BadgeCheck className="relative mx-auto h-10 w-10 text-white" aria-hidden="true" />
          <h2 className="relative mx-auto mt-5 max-w-2xl font-heading text-3xl font-semibold leading-tight text-white sm:text-4xl">
            Ready to show what you can do?
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-base text-blue-100 sm:text-lg">
            Create your free profile and get your first match score today.
          </p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href={ROUTES.seekerSignup} variant="onBrand">
              Create your free profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href={ROUTES.employerSignup} variant="onBrandOutline">
              Post a job
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
