import React from 'react';
import Link from 'next/link';

/**
 * Shared building blocks for the landing page: a Soft UI (neumorphic) look on one
 * uniform surface, glass frames for images. Styles live in index.css (.neu-*, .glass-*).
 */

export const ROUTES = {
  seekerSignup: '/auth/register/student',
  employerSignup: '/auth/register/company',
  signIn: '/auth',
};

export function Container({ className = '', children }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

/** Landing section on the Soft UI surface. Below-the-fold sections skip rendering until near. */
export function Section({ id, className = '', lazy = true, children }) {
  return (
    <section id={id} className={`bg-neu scroll-mt-20 py-16 sm:py-24 ${lazy ? 'cv-auto' : ''} ${className}`}>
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
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold sm:text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

const BUTTON_VARIANTS = {
  primary:
    'neu-primary bg-blue-600 text-white hover:bg-blue-700 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-400',
  secondary: 'neu-btn text-slate-800 focus-visible:outline-blue-600 dark:text-slate-100',
  onBrand: 'bg-white text-blue-700 shadow-lg shadow-blue-900/20 transition-colors hover:bg-blue-50',
  onBrandOutline: 'border border-white/50 text-white transition-colors hover:bg-white/10',
};

export function ButtonLink({ href, variant = 'primary', className = '', children, ...rest }) {
  return (
    <Link href={href} className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`} {...rest}>
      {children}
    </Link>
  );
}

const TONE = {
  blue: 'text-blue-600 dark:text-blue-300',
  teal: 'text-teal-600 dark:text-teal-300',
  orange: 'text-amber-600 dark:text-amber-300',
  rose: 'text-rose-600 dark:text-rose-300',
};

/** Coloured icon sitting in a pressed-in (inset) Soft UI well. */
export function IconTile({ icon: Icon, tone = 'blue', className = '' }) {
  return (
    <span className={`neu-inset inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${TONE[tone]} ${className}`}>
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

/**
 * Frosted-glass frame for an illustration, over soft colour glows.
 * light=true keeps the glass light in both themes (for the light-only scenes).
 */
export function GlassFrame({ light = false, className = '', innerClassName = '', children }) {
  return (
    <div className={`glass-stage ${className}`}>
      <div className={`${light ? 'glass-frame-light' : 'glass-frame'} rounded-3xl ${innerClassName}`}>{children}</div>
    </div>
  );
}
