import React from 'react';
import Link from 'next/link';
import HireMeLogo from './ui/HireMeLogo';
import { ROUTES } from './landing/ui';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Features', href: '#features' },
      { label: 'For job seekers', href: '#job-seekers' },
      { label: 'For employers', href: '#employers' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
  {
    title: 'Get started',
    links: [
      { label: 'Create a job seeker profile', href: ROUTES.seekerSignup, page: true },
      { label: 'Create an employer account', href: ROUTES.employerSignup, page: true },
      { label: 'Sign in', href: ROUTES.signIn, page: true },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-section-alt dark:border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <a href="#" aria-label="HireMe home" className="inline-block">
              <HireMeLogo />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-subtext">
              HireMe connects job seekers and employers on verified skills, with AI resume review, skill
              assessments, interview practice and transparent job matching.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="font-heading text-sm font-semibold text-heading">{col.title}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map(({ label, href, page }) => {
                  const cls = 'text-sm text-subtext transition-colors hover:text-blue-700 dark:hover:text-blue-300';
                  return (
                    <li key={label}>
                      {page ? <Link href={href} className={cls}>{label}</Link> : <a href={href} className={cls}>{label}</a>}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-slate-200 pt-6 text-sm text-subtext dark:border-white/10">
          © {new Date().getFullYear()} HireMe. Skill-based hiring for job seekers and employers.
        </div>
      </div>
    </footer>
  );
}
