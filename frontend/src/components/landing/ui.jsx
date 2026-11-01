import React from 'react';
import Link from 'next/link';

/** Shared building blocks for the landing page, styled for light and dark themes. */

export const ROUTES = {
  seekerSignup: '/auth/register/student',
  employerSignup: '/auth/register/company',
  signIn: '/auth',
};

export function Container({ className = '', children }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

export function Section({ id, alt = false, className = '', children }) {
  return (
    <section id={id} className={`scroll-mt-20 py-16 sm:py-24 ${alt ? 'bg-section-alt' : 'bg-section-main'} ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, lead, center = true }) {
  return (
    <div className={`max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">{eyebrow}</p>
      )}
      <h2 className="mt-3 font-heading text-3xl font-semibold leading-tight text-heading sm:text-4xl">{title}</h2>
      {lead && <p className="mt-4 text-base leading-relaxed text-subtext sm:text-lg">{lead}</p>}
    </div>
  );
}

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors duration-200 sm:text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

const BUTTON_VARIANTS = {
  primary:
    'bg-blue-600 text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-400',
  secondary:
    'border border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10',
  onBrand: 'bg-white text-blue-700 hover:bg-blue-50',
  onBrandOutline: 'border border-white/40 text-white hover:bg-white/10',
};

export function ButtonLink({ href, variant = 'primary', className = '', children, ...rest }) {
  return (
    <Link href={href} className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`} {...rest}>
      {children}
    </Link>
  );
}

const TILE = {
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  teal: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
  orange: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  rose: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
};

export function IconTile({ icon: Icon, tone = 'blue', className = '' }) {
  return (
    <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TILE[tone]} ${className}`}>
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}
